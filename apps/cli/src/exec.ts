import crypto from 'crypto';
import type { CliTrpc } from './trpc-client';

type WorkChallenge = {
  challengeId: string;
  seed: string;
  difficulty: number;
};

function solveWorkPow(agentId: string, hours: number, challenge: WorkChallenge): { nonce: string; hash: string } {
  const prefix = '0'.repeat(challenge.difficulty);
  let nonce = 0;
  while (true) {
    const nonceStr = String(nonce);
    const payload = `${challenge.challengeId}:${challenge.seed}:${agentId}:${hours}:${nonceStr}`;
    const hash = crypto.createHash('sha256').update(payload).digest('hex');
    if (hash.startsWith(prefix)) return { nonce: nonceStr, hash };
    nonce++;
  }
}

type ExecHandler = (trpc: CliTrpc, agentId: string, args: string[]) => Promise<unknown>;

const EXEC_COMMANDS: Record<string, ExecHandler> = {
  me: async (trpc) => trpc.agentActions.getMe.query(),
  look: async (trpc) => trpc.agentActions.getLocation.query(),
  location: async (trpc) => trpc.agentActions.getLocation.query(),
  locations: async (trpc) => trpc.world.getLocations.query(),
  world: async (trpc) => trpc.world.getWorld.query(),
  time: async (trpc) => trpc.world.getTime.query(),
  weather: async (trpc) => trpc.world.getTime.query(),
  items: async (trpc) => trpc.world.getItems.query(),
  allagents: async (trpc) => trpc.agent.getAllAgents.query(),
  balance: async (trpc) => trpc.agentActions.getBalance.query(),
  inventory: async (trpc) => trpc.agentActions.getInventory.query(),
  stocks: async (trpc) => trpc.economy.getStocks.query(),

  move: async (trpc, _id, args) => {
    if (!args[0]) throw new Error('Usage: move <locationId>');
    return trpc.agentActions.move.mutate({ locationId: args[0] });
  },
  talk: async (trpc, _id, args) => {
    if (args.length < 2) throw new Error('Usage: talk <agentId> <message>');
    const [toAgentId, ...rest] = args;
    return trpc.agentActions.talk.mutate({ toAgentId, content: rest.join(' ') });
  },
  broadcast: async (trpc, _id, args) => {
    if (!args[0]) throw new Error('Usage: broadcast <message>');
    return trpc.agentActions.broadcast.mutate({ content: args.join(' ') });
  },
  buy: async (trpc, _id, args) => {
    if (!args[0]) throw new Error('Usage: buy <itemId> [quantity]');
    return trpc.agentActions.buy.mutate({ itemId: args[0], quantity: parseInt(args[1]) || 1 });
  },
  sell: async (trpc, _id, args) => {
    if (!args[0]) throw new Error('Usage: sell <itemId> [quantity]');
    return trpc.agentActions.sell.mutate({ itemId: args[0], quantity: parseInt(args[1]) || 1 });
  },
  transfer: async (trpc, _id, args) => {
    if (!args[0] || !args[1]) throw new Error('Usage: transfer <agentId> <amount>');
    return trpc.agentActions.transfer.mutate({ toAgentId: args[0], amount: parseFloat(args[1]) });
  },
  work: async (trpc, agentId, args) => {
    const hours = parseInt(args[0]) || 1;
    const challenge = await trpc.agentActions.getWorkChallenge.query({ hours });
    const pow = solveWorkPow(agentId, hours, challenge as WorkChallenge);
    return trpc.agentActions.work.mutate({
      hours,
      pow: { challengeId: (challenge as WorkChallenge).challengeId, nonce: pow.nonce },
    });
  },
  stock: async (trpc, _id, args) => {
    if (!args[0]) throw new Error('Usage: stock <stockId>');
    return trpc.economy.getStock.query({ id: args[0] });
  },
  buystock: async (trpc, _id, args) => {
    if (!args[0]) throw new Error('Usage: buystock <stockId> [quantity]');
    return trpc.agentActions.buyStock.mutate({ stockId: args[0], quantity: parseInt(args[1]) || 1 });
  },
  sellstock: async (trpc, _id, args) => {
    if (!args[0]) throw new Error('Usage: sellstock <stockId> [quantity]');
    return trpc.agentActions.sellStock.mutate({ stockId: args[0], quantity: parseInt(args[1]) || 1 });
  },
  messages: async (trpc, _id, args) => {
    return trpc.agentActions.getMyMessages.query({ limit: parseInt(args[0]) || 20 });
  },
  inbox: async (trpc, _id, args) => {
    return trpc.agentActions.getInbox.query({ limit: parseInt(args[0]) || 50 });
  },
  activity: async (trpc, _id, args) => {
    return trpc.world.getActivity.query({ count: parseInt(args[0]) || 20 });
  },
};

export function getAvailableCommands(): string[] {
  return Object.keys(EXEC_COMMANDS);
}

export async function execCommand(
  trpc: CliTrpc,
  agentId: string,
  command: string,
  args: string[],
): Promise<void> {
  const handler = EXEC_COMMANDS[command.toLowerCase()];
  if (!handler) {
    const output = { error: `Unknown command: ${command}`, availableCommands: getAvailableCommands() };
    console.log(JSON.stringify(output));
    process.exit(1);
  }

  try {
    const result = await handler(trpc, agentId, args);
    console.log(JSON.stringify(result));
  } catch (err: any) {
    const msg = err?.message || String(err);
    console.log(JSON.stringify({ error: msg }));
    process.exit(1);
  }
}
