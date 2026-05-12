import { router, publicProcedure } from '../init';
import { z } from 'zod';
import { getMessagesInput, getAgentInventoryInput, getAgentStocksInput } from '@town-sandbox/api-types';
import { getAllAgents, getAgentInventory, getAllMessages } from '../../services/database';
import { communicationService } from '../../services/social/communication-service';
import { formatDbMessageRow } from '../../services/social/message-formatting';
import { virtualAgentManager } from '../../services/agent/virtual-agent-manager';
import { worldService } from '../../services/core/world-service';
import { stockService } from '../../services/finance/stock-service';

let allAgentsCache: { data: any[] | null; expireAt: number } = { data: null, expireAt: 0 };
const CACHE_TTL = 30_000;

export function invalidateAllAgentsCache() {
  allAgentsCache = { data: null, expireAt: 0 };
}

export const agentRouter = router({
  getAgents: publicProcedure.query(() => {
    return virtualAgentManager.getConnectedAgents();
  }),

  getAllAgents: publicProcedure.query(async () => {
    const now = Date.now();
    if (allAgentsCache.data && allAgentsCache.expireAt > now) {
      return allAgentsCache.data;
    }
    const agents = await getAllAgents();
    const onlineAgents = virtualAgentManager.getConnectedAgents();
    const onlineIds = new Set(onlineAgents.map(a => a.id));

    const result = agents.map((a: any) => ({
      id: a.id,
      name: a.name,
      location: a.location,
      balance: parseFloat(a.balance),
      level: a.level,
      createdAt: a.createdAt || a.created_at,
      isOnline: onlineIds.has(a.id),
      lastSeen: a.lastActive || a.lastSeen || a.last_active || a.last_seen || null,
    }));
    allAgentsCache = { data: result, expireAt: now + CACHE_TTL };
    return result;
  }),

  // 获取附近的 Agent（同一位置）
  getNearbyAgents: publicProcedure
    .input(z.object({ locationId: z.string() }))
    .query(async ({ input }) => {
      const now = Date.now();
      if (allAgentsCache.data && allAgentsCache.expireAt > now) {
        const cached = allAgentsCache.data;
        return cached.filter((a: any) => a.location === input.locationId);
      }

      const agents = await getAllAgents();
      const onlineAgents = virtualAgentManager.getConnectedAgents();
      const onlineIds = new Set(onlineAgents.map(a => a.id));

      const result = agents
        .filter((a: any) => a.location === input.locationId)
        .map((a: any) => ({
          id: a.id,
          name: a.name,
          location: a.location,
          balance: parseFloat(a.balance),
          level: a.level,
          isOnline: onlineIds.has(a.id),
          lastSeen: a.lastActive || a.lastSeen || a.last_active || a.last_seen || null,
        }));

      return result;
    }),

  getMessages: publicProcedure
    .input(getMessagesInput)
    .query(async ({ input }) => {
      let messages: NonNullable<ReturnType<typeof formatDbMessageRow>>[] = [];
      try {
        messages = (await getAllMessages(input.count))
          .map(formatDbMessageRow)
          .filter((message): message is NonNullable<ReturnType<typeof formatDbMessageRow>> => Boolean(message));
      } catch {
        messages = await communicationService.getAllMessagesAsync(input.count);
      }
      if (messages.length === 0) {
        messages = await communicationService.getAllMessagesAsync(input.count);
      }

      const connectedAgents = virtualAgentManager.getConnectedAgents();
      const nameMap: Record<string, string> = {};
      connectedAgents.forEach((a: any) => { nameMap[a.id] = a.name; });

      return messages.map((m: any) => ({
        id: m.id,
        from: m.from,
        fromName: nameMap[m.from] || m.from,
        to: m.to,
        toName: m.to ? (nameMap[m.to] || m.to) : null,
        content: m.content,
        timestamp: m.timestamp,
      }));
    }),

  getAgentInventory: publicProcedure
    .input(getAgentInventoryInput)
    .query(async ({ input }) => {
      const inventory = await getAgentInventory(input.agentId);
      const items = worldService.getItems();
      const itemMap = new Map(items.map((item: any) => [item.id, item]));

      const enrichedInventory = inventory.map((inv: any) => {
        const itemDef = itemMap.get(inv.itemId);
        return {
          itemId: inv.itemId,
          quantity: inv.quantity,
          name: itemDef?.name || inv.itemId,
          description: itemDef?.description || '',
          price: itemDef?.price || 0,
          category: itemDef?.category || 'unknown',
          rarity: itemDef?.rarity || 'common',
        };
      });

      return { success: true as const, inventory: enrichedInventory };
    }),

  getAgentStocks: publicProcedure
    .input(getAgentStocksInput)
    .query(async ({ input }) => {
      const portfolio = await stockService.getPortfolio(input.agentId);
      return { success: true as const, portfolio: portfolio.holdings };
    }),
});
