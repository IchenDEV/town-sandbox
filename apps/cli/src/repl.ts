#!/usr/bin/env bun
import * as readline from 'readline';
import type { CliTrpc } from './trpc-client';
import { C, HELP_TEXT } from './formatters';
import { COMMANDS } from './commands';

export { solveWorkPow, COMMANDS } from './commands';

export type HandleLineResult =
  | { action: 'empty' }
  | { action: 'quit' }
  | { action: 'help' }
  | { action: 'status'; agentName: string; agentId: string }
  | { action: 'executed' }
  | { action: 'unknown'; cmd: string };

export async function handleLine(
  input: string,
  trpc: CliTrpc,
  agentId: string,
  agentName: string,
): Promise<HandleLineResult> {
  const trimmed = input.trim();
  if (!trimmed) return { action: 'empty' };

  if (trimmed === 'quit' || trimmed === 'exit') {
    console.log(`${C.yellow}Disconnecting...${C.reset}`);
    return { action: 'quit' };
  }

  if (trimmed === 'help') {
    console.log(HELP_TEXT);
    return { action: 'help' };
  }

  if (trimmed === 'status') {
    console.log(`${C.bold}Agent:${C.reset}     ${agentName} (${agentId})`);
    console.log(`${C.bold}Connected:${C.reset} ${C.green}yes${C.reset}`);
    return { action: 'status', agentName, agentId };
  }

  const spaceIdx = trimmed.indexOf(' ');
  const cmd = spaceIdx === -1 ? trimmed.toLowerCase() : trimmed.substring(0, spaceIdx).toLowerCase();
  const rest = spaceIdx === -1 ? '' : trimmed.substring(spaceIdx + 1);

  const handler = COMMANDS[cmd];
  if (handler) {
    try {
      await handler(trpc, agentId, rest);
    } catch (e: any) {
      console.log(`${C.red}${e.message}${C.reset}`);
    }
    return { action: 'executed' };
  }

  console.log(`${C.red}Unknown command: ${cmd}. Type "help" for available commands.${C.reset}`);
  return { action: 'unknown', cmd };
}

export function startRepl(trpc: CliTrpc, agentId: string, agentName: string) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: `${C.cyan}${agentName || 'agent'}${C.reset}> `,
  });

  console.log(`\n${C.green}${C.bold}Connected as ${agentName} (${agentId})${C.reset}`);
  console.log(`${C.dim}Type "help" for commands, "quit" to exit.${C.reset}\n`);
  rl.prompt();

  rl.on('line', async (line) => {
    const result = await handleLine(line, trpc, agentId, agentName);
    if (result.action === 'quit') {
      rl.close();
      process.exit(0);
    }
    rl.prompt();
  });

  rl.on('close', () => {
    process.exit(0);
  });
}
