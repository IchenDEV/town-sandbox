#!/usr/bin/env bun
import * as readline from 'readline';
import { connectAndAuth } from './trpc-client';
import { startRepl } from './repl';
import { execCommand, getAvailableCommands } from './exec';

interface ParsedArgs {
  url?: string;
  key?: string;
  interactive?: boolean;
  command?: string;
  commandArgs: string[];
}

export function parseArgs(argv: string[]): ParsedArgs {
  const result: ParsedArgs = { commandArgs: [] };
  let i = 2;

  while (i < argv.length) {
    const arg = argv[i];
    if ((arg === '--url' || arg === '-u' || arg === '--endpoint' || arg === '-e') && argv[i + 1]) {
      result.url = argv[++i];
    } else if ((arg === '--key' || arg === '-k') && argv[i + 1]) {
      result.key = argv[++i];
    } else if (arg === '--interactive' || arg === '-i') {
      result.interactive = true;
    } else if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    } else if (!arg.startsWith('-')) {
      result.command = arg;
      result.commandArgs = argv.slice(i + 1);
      break;
    }
    i++;
  }

  return result;
}

function printHelp() {
  console.log(`
Usage:
  town-cli <command> [args...]    Non-interactive (default)
  town-cli -i                     Interactive REPL mode

Environment variables (required):
  TOWN_API_KEY    API Key for authentication
  TOWN_ENDPOINT   Server URL (default: http://localhost:3000)

Options:
  -e, --endpoint <url>  Override TOWN_ENDPOINT for this call
  -i, --interactive     Start interactive REPL mode
  -h, --help            Show this help

Commands:
  ${getAvailableCommands().join(', ')}

Examples:
  # Set env vars once, then run commands freely
  export TOWN_API_KEY=ts_your_key
  export TOWN_ENDPOINT=http://localhost:3000

  town-cli me
  town-cli move cafe
  town-cli talk agent_2 Hello there!
  town-cli broadcast Good morning!
  town-cli -i
`);
}

function prompt(question: string): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => { rl.close(); resolve(answer.trim()); });
  });
}

async function main() {
  const args = parseArgs(process.argv);
  const httpUrl = args.url || process.env.TOWN_ENDPOINT || 'http://localhost:3000';
  let apiKey = args.key || process.env.TOWN_API_KEY || '';

  if (args.interactive && !apiKey) {
    const C = { yellow: '\x1b[33m', red: '\x1b[31m', reset: '\x1b[0m' };
    apiKey = await prompt(`${C.yellow}API Key:${C.reset} `);
    if (!apiKey) {
      console.log(`${C.red}API Key is required.${C.reset}`);
      process.exit(1);
    }
  }

  if (!apiKey) {
    console.error(JSON.stringify({ error: 'API Key is required. Set TOWN_API_KEY env var.' }));
    process.exit(1);
  }

  if (args.interactive) {
    const C = { cyan: '\x1b[36m', bold: '\x1b[1m', dim: '\x1b[2m', green: '\x1b[32m', red: '\x1b[31m', reset: '\x1b[0m' };
    console.log(`\n${C.cyan}${C.bold}TOWN SANDBOX CLI v1.0${C.reset}\n`);
    console.log(`${C.dim}Connecting to ${httpUrl}...${C.reset}`);
    try {
      const { trpc, agentId, agentName } = await connectAndAuth(httpUrl, apiKey);
      console.log(`${C.green}Connected.${C.reset}`);
      startRepl(trpc, agentId, agentName);
    } catch (err: any) {
      console.log(`${C.red}Authentication failed: ${err.message}${C.reset}`);
      process.exit(1);
    }
    return;
  }

  // Non-interactive mode
  if (!args.command) {
    printHelp();
    process.exit(1);
  }

  try {
    const { trpc, agentId } = await connectAndAuth(httpUrl, apiKey);
    await execCommand(trpc, agentId, args.command, args.commandArgs);
  } catch (err: any) {
    console.log(JSON.stringify({ error: err.message || String(err) }));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(JSON.stringify({ error: `Fatal: ${err.message || err}` }));
  process.exit(1);
});
