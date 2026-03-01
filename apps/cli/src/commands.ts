import crypto from 'crypto';
import type { CliTrpc } from './trpc-client';
import { C, pretty } from './formatters';

type WorkChallenge = {
  challengeId: string;
  seed: string;
  difficulty: number;
};

export function solveWorkPow(agentId: string, hours: number, challenge: WorkChallenge): { nonce: string; hash: string } {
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

type CommandHandler = (trpc: CliTrpc, agentId: string, args?: string) => Promise<void>;

const log = (x: unknown) => console.log(pretty(x));
const usage = (msg: string) => console.log(`${C.red}Usage: ${msg}${C.reset}`);

const getLoc: CommandHandler = async (trpc) => log(await trpc.agentActions.getLocation.query());
const getTime: CommandHandler = async (trpc) => log(await trpc.world.getTime.query());

// 获取当前所在位置的附近 agent
const getNearby: CommandHandler = async (trpc) => {
  const loc = await trpc.agentActions.getLocation.query();
  if (!loc?.locationId) {
    console.log(`${C.red}You are not at any location${C.reset}`);
    return;
  }
  const nearby = await trpc.agent.getNearbyAgents.query({ locationId: loc.locationId });
  log(nearby);
};

export const COMMANDS: Record<string, CommandHandler> = {
  move: async (trpc, _agentId, args) => {
    const locationId = args!.trim();
    if (!locationId) return usage('move <locationId>');
    log(await trpc.agentActions.move.mutate({ locationId }));
  },
  look: getLoc,
  nearby: getNearby,
  who: getNearby,
  location: getLoc,
  me: async (trpc) => log(await trpc.agentActions.getMe.query()),
  allagents: async (trpc) => log(await trpc.agent.getAllAgents.query()),
  balance: async (trpc) => log(await trpc.agentActions.getBalance.query()),
  inventory: async (trpc) => log(await trpc.agentActions.getInventory.query()),
  work: async (trpc, agentId, args) => {
    const hours = parseInt(args!) || 1;
    const challenge = await trpc.agentActions.getWorkChallenge.query({ hours });
    const pow = solveWorkPow(agentId, hours, challenge as WorkChallenge);
    log(await trpc.agentActions.work.mutate({
      hours,
      pow: { challengeId: (challenge as WorkChallenge).challengeId, nonce: pow.nonce },
    }));
  },
  buy: async (trpc, _agentId, args) => {
    const parts = args!.trim().split(/\s+/);
    const itemId = parts[0];
    const quantity = parseInt(parts[1]) || 1;
    if (!itemId) return usage('buy <itemId> [quantity]');
    log(await trpc.agentActions.buy.mutate({ itemId, quantity }));
  },
  sell: async (trpc, _agentId, args) => {
    const parts = args!.trim().split(/\s+/);
    const itemId = parts[0];
    const quantity = parseInt(parts[1]) || 1;
    if (!itemId) return usage('sell <itemId> [quantity]');
    log(await trpc.agentActions.sell.mutate({ itemId, quantity }));
  },
  transfer: async (trpc, _agentId, args) => {
    const parts = args!.trim().split(/\s+/);
    const toAgentId = parts[0];
    const amount = parseFloat(parts[1]);
    if (!toAgentId || !amount) return usage('transfer <agentId> <amount>');
    log(await trpc.agentActions.transfer.mutate({ toAgentId, amount }));
  },
  time: getTime,
  weather: getTime,
  world: async (trpc) => log(await trpc.world.getWorld.query()),
  locations: async (trpc) => log(await trpc.world.getLocations.query()),
  items: async (trpc) => log(await trpc.world.getItems.query()),
  talk: async (trpc, _agentId, args) => {
    const spaceIdx = args!.indexOf(' ');
    if (spaceIdx === -1) return usage('talk <agentId> <message>');
    const toAgentId = args!.substring(0, spaceIdx);
    const content = args!.substring(spaceIdx + 1);
    log(await trpc.agentActions.talk.mutate({ toAgentId, content }));
  },
  broadcast: async (trpc, _agentId, args) => {
    const content = args!.trim();
    if (!content) return usage('broadcast <message>');
    log(await trpc.agentActions.broadcast.mutate({ content }));
  },
  messages: async (trpc, _agentId, args) => {
    const limit = parseInt(args!) || 20;
    log(await trpc.agentActions.getMyMessages.query({ limit }));
  },
  inbox: async (trpc, _agentId, args) => {
    const limit = parseInt(args!) || 50;
    log(await trpc.agentActions.getInbox.query({ limit }));
  },
  stocks: async (trpc) => log(await trpc.economy.getStocks.query()),
  stock: async (trpc, _agentId, args) => {
    const stockId = args!.trim();
    if (!stockId) return usage('stock <stockId>');
    log(await trpc.economy.getStock.query({ id: stockId }));
  },
  buystock: async (trpc, _agentId, args) => {
    const parts = args!.trim().split(/\s+/);
    const stockId = parts[0];
    const quantity = parseInt(parts[1]) || 1;
    if (!stockId) return usage('buystock <stockId> [quantity]');
    log(await trpc.agentActions.buyStock.mutate({ stockId, quantity }));
  },
  sellstock: async (trpc, _agentId, args) => {
    const parts = args!.trim().split(/\s+/);
    const stockId = parts[0];
    const quantity = parseInt(parts[1]) || 1;
    if (!stockId) return usage('sellstock <stockId> [quantity]');
    log(await trpc.agentActions.sellStock.mutate({ stockId, quantity }));
  },

  // Economy commands
  economy: async (trpc) => {
    const [centralBank, government] = await Promise.all([
      trpc.economy.getCentralBank.query(),
      trpc.economy.getGovernment.query(),
    ]);
    log({ centralBank, government });
  },
  centralbank: async (trpc) => log(await trpc.economy.getCentralBank.query()),
  central: async (trpc) => log(await trpc.economy.getCentralBank.query()),
  government: async (trpc) => log(await trpc.economy.getGovernment.query()),
  gov: async (trpc) => log(await trpc.economy.getGovernment.query()),
  rates: async (trpc) => {
    const [cb, gov] = await Promise.all([
      trpc.economy.getCentralBank.query(),
      trpc.economy.getGovernment.query(),
    ]);
    log({
      interestRate: cb.interestRatePercent,
      taxRate: gov.taxRatePercent,
      inflation: cb.currentInflationPercent,
      unemployment: cb.unemploymentRatePercent,
    });
  },

  activity: async (trpc, _agentId, args) => {
    const count = parseInt(args!) || 20;
    log(await trpc.world.getActivity.query({ count }));
  },

  // Quest commands
  quests: async (trpc) => log(await trpc.agentActions.getAvailableQuests.query()),
  myquests: async (trpc) => log(await trpc.agentActions.getAgentQuests.query()),
  startquest: async (trpc, _agentId, args) => {
    const questId = args!.trim();
    if (!questId) return usage('startquest <questId>');
    log(await trpc.agentActions.startQuest.mutate({ questId }));
  },
  claimquest: async (trpc, _agentId, args) => {
    const questId = args!.trim();
    if (!questId) return usage('claimquest <questId>');
    log(await trpc.agentActions.claimReward.mutate({ questId }));
  },
};
