/**
 * Shared in-memory database mock for tests.
 * Provides a mock `runInTransaction` that uses an in-memory store
 * with a tagged-template SQL parser for common query patterns.
 */

export interface InMemoryRow {
  [key: string]: unknown;
}

export interface InMemoryStore {
  agents: Map<string, InMemoryRow>;
  agentInventory: Map<string, Map<string, number>>;
  stocks: Map<string, InMemoryRow>;
  agentStocks: Map<string, Map<string, { shares: number; averagePrice: number }>>;
}

export function createInMemoryStore(): InMemoryStore {
  return {
    agents: new Map(),
    agentInventory: new Map(),
    stocks: new Map(),
    agentStocks: new Map(),
  };
}

function buildQuery(strings: TemplateStringsArray, ...values: unknown[]): { sql: string; values: unknown[] } {
  const sql = strings.reduce((acc, str, i) => acc + `$${i}` + str).trim();
  return { sql, values };
}

export function createMockTx(store: InMemoryStore) {
  return function mockTx(strings: TemplateStringsArray | InMemoryRow[], ...values: unknown[]): Promise<any[]> | unknown {
    if (Array.isArray(strings) && !('raw' in strings)) {
      return { rows: strings, columns: values };
    }

    const { sql } = buildQuery(strings, ...values);
    const sqlUpper = sql.toUpperCase();

    if (sqlUpper.includes('SELECT') && sqlUpper.includes('FROM AGENTS') && sqlUpper.includes('WHERE ID')) {
      const id = values[0] as string;
      const agent = store.agents.get(id);
      if (!agent) return [];
      return [agent];
    }

    if (sqlUpper.includes('UPDATE AGENTS SET BALANCE')) {
      const balance = values[0] as number;
      const id = values[1] as string;
      const agent = store.agents.get(id);
      if (agent) agent.balance = balance;
      return [];
    }

    if (sqlUpper.includes('SELECT') && sqlUpper.includes('FROM AGENT_INVENTORY')) {
      const agentId = values[0] as string;
      const itemId = values.length > 1 ? (values[1] as string) : undefined;
      const inv = store.agentInventory.get(agentId) || new Map();
      if (itemId) {
        const qty = inv.get(itemId);
        return qty !== undefined ? [{ quantity: qty }] : [];
      }
      return Array.from(inv.entries()).map(([item_id, quantity]) => ({ item_id, quantity }));
    }

    if (sqlUpper.includes('INSERT INTO AGENT_INVENTORY')) {
      const agentId = values[0] as string;
      const itemId = values[1] as string;
      const quantity = values[2] as number;
      const inv = store.agentInventory.get(agentId) || new Map();
      inv.set(itemId, (inv.get(itemId) || 0) + quantity);
      store.agentInventory.set(agentId, inv);
      return [];
    }

    if (sqlUpper.includes('DELETE FROM AGENT_INVENTORY')) {
      const agentId = values[0] as string;
      const itemId = values[1] as string;
      const inv = store.agentInventory.get(agentId);
      if (inv) inv.delete(itemId);
      return [];
    }

    if (sqlUpper.includes('UPDATE AGENT_INVENTORY')) {
      const quantity = values[0] as number;
      const agentId = values[1] as string;
      const itemId = values[2] as string;
      const inv = store.agentInventory.get(agentId) || new Map();
      inv.set(itemId, quantity);
      store.agentInventory.set(agentId, inv);
      return [];
    }

    if (sqlUpper.includes('SELECT') && sqlUpper.includes('FROM STOCKS') && !sqlUpper.includes('AGENT_STOCKS')) {
      if (values.length > 0) {
        const id = values[0] as string;
        const stock = store.stocks.get(id);
        return stock ? [stock] : [];
      }
      return Array.from(store.stocks.values());
    }

    if (sqlUpper.includes('INSERT INTO STOCKS')) {
      const bulk = values[0] as { rows?: InMemoryRow[]; columns?: unknown[] } | undefined;
      if (bulk?.rows && bulk?.columns) {
        for (const row of bulk.rows) {
          const id = row.id as string;
          if (!store.stocks.has(id)) {
            store.stocks.set(id, {
              id,
              name: row.name,
              symbol: row.symbol,
              price: row.price,
              change_percent: row.change_percent,
              volume: row.volume,
              market_cap: row.market_cap,
              sector: row.sector,
            });
          }
        }
        return Promise.resolve([]);
      }

      const [id, name, symbol, price, changePercent, volume, marketCap, sector] = values;
      if (!store.stocks.has(id as string)) {
        store.stocks.set(id as string, {
          id, name, symbol, price, change_percent: changePercent, volume, market_cap: marketCap, sector,
        });
      }
      return [];
    }

    if (sqlUpper.includes('UPDATE STOCKS')) {
      const [price, changePercent, volume, id] = values;
      const stock = store.stocks.get(id as string);
      if (stock) {
        stock.price = price;
        stock.change_percent = changePercent;
        stock.volume = volume;
      }
      return [];
    }

    if (sqlUpper.includes('SELECT') && sqlUpper.includes('FROM AGENT_STOCKS')) {
      const agentId = values[0] as string;
      const stockId = values.length > 1 ? (values[1] as string) : undefined;
      const holdings = store.agentStocks.get(agentId) || new Map();
      if (stockId) {
        const h = holdings.get(stockId);
        return h ? [{ shares: h.shares, average_price: String(h.averagePrice) }] : [];
      }
      return Array.from(holdings.entries()).map(([sid, h]) => ({
        stock_id: sid, stockId: sid, shares: h.shares, average_price: String(h.averagePrice), averagePrice: String(h.averagePrice),
      }));
    }

    if (sqlUpper.includes('INSERT INTO AGENT_STOCKS')) {
      const [agentId, stockId, shares, avgPrice] = values;
      const holdings = store.agentStocks.get(agentId as string) || new Map();
      holdings.set(stockId as string, { shares: shares as number, averagePrice: avgPrice as number });
      store.agentStocks.set(agentId as string, holdings);
      return [];
    }

    if (sqlUpper.includes('UPDATE AGENT_STOCKS')) {
      const [shares, avgPrice, agentId, stockId] = values;
      const holdings = store.agentStocks.get(agentId as string) || new Map();
      holdings.set(stockId as string, { shares: shares as number, averagePrice: avgPrice as number });
      store.agentStocks.set(agentId as string, holdings);
      return [];
    }

    if (sqlUpper.includes('DELETE FROM AGENT_STOCKS')) {
      const agentId = values[0] as string;
      const stockId = values[1] as string;
      const holdings = store.agentStocks.get(agentId);
      if (holdings) holdings.delete(stockId);
      return [];
    }

    if (sqlUpper.includes('SELECT') && sqlUpper.includes('FROM STOCK_PRICE_HISTORY')) {
      return [];
    }

    if (sqlUpper.includes('INSERT INTO STOCK_PRICE_HISTORY') || sqlUpper.includes('DELETE FROM STOCK_PRICE_HISTORY')) {
      return [];
    }

    return Promise.resolve([]);
  };
}

export function createMockRunInTransaction(store: InMemoryStore) {
  const tx = createMockTx(store);
  return async <T>(fn: (tx: any) => Promise<T>): Promise<T> => fn(tx);
}
