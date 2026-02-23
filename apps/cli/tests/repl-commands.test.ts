import { describe, it, expect, mock, beforeEach, spyOn } from 'bun:test';
import { COMMANDS } from '../src/repl';

function createMockTrpc() {
  return {
    agentActions: {
      move: { mutate: mock(() => Promise.resolve({ success: true, location: 'park' })) },
      getLocation: { query: mock(() => Promise.resolve({ id: 'park', name: 'Park' })) },
      getMe: { query: mock(() => Promise.resolve({ id: 'a1', name: 'Bot', balance: 500 })) },
      getBalance: { query: mock(() => Promise.resolve({ balance: 500 })) },
      getInventory: { query: mock(() => Promise.resolve({ items: [{ itemId: 'apple', quantity: 3 }] })) },
      getWorkChallenge: {
        query: mock(() =>
          Promise.resolve({ challengeId: 'ch1', seed: 'seed1', difficulty: 1 }),
        ),
      },
      work: { mutate: mock(() => Promise.resolve({ earned: 10, newBalance: 510 })) },
      buy: { mutate: mock(() => Promise.resolve({ success: true })) },
      sell: { mutate: mock(() => Promise.resolve({ success: true })) },
      transfer: { mutate: mock(() => Promise.resolve({ success: true })) },
      talk: { mutate: mock(() => Promise.resolve({ success: true })) },
      broadcast: { mutate: mock(() => Promise.resolve({ success: true })) },
      getMyMessages: { query: mock(() => Promise.resolve([])) },
      buyStock: { mutate: mock(() => Promise.resolve({ success: true })) },
      sellStock: { mutate: mock(() => Promise.resolve({ success: true })) },
    },
    world: {
      getTime: { query: mock(() => Promise.resolve({ day: 1, hour: 12, weather: 'sunny' })) },
      getWorld: { query: mock(() => Promise.resolve({ name: 'TestWorld' })) },
      getLocations: { query: mock(() => Promise.resolve([{ id: 'park', name: 'Park' }])) },
      getItems: { query: mock(() => Promise.resolve([{ id: 'apple', name: 'Apple' }])) },
      getActivity: { query: mock(() => Promise.resolve([])) },
    },
    economy: {
      getStocks: { query: mock(() => Promise.resolve([{ id: 'TECH', price: 100 }])) },
    },
  } as any;
}

describe('COMMANDS', () => {
  let trpc: ReturnType<typeof createMockTrpc>;
  let consoleSpy: ReturnType<typeof spyOn>;

  beforeEach(() => {
    trpc = createMockTrpc();
    consoleSpy = spyOn(console, 'log').mockImplementation(() => {});
  });

  describe('move / goto', () => {
    it('calls move mutation with locationId', async () => {
      await COMMANDS.move(trpc, 'a1', 'park');
      expect(trpc.agentActions.move.mutate).toHaveBeenCalledWith({ locationId: 'park' });
      expect(consoleSpy).toHaveBeenCalled();
    });
    it('shows usage when no locationId', async () => {
      await COMMANDS.move(trpc, 'a1', '');
      expect(trpc.agentActions.move.mutate).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Usage: move'));
    });
  });

  describe('look / location', () => {
    it('calls getLocation query', async () => {
      await COMMANDS.look(trpc, 'a1');
      expect(trpc.agentActions.getLocation.query).toHaveBeenCalledTimes(1);
    });
    it('location delegates to getLocation', async () => {
      await COMMANDS.location(trpc, 'a1');
      expect(trpc.agentActions.getLocation.query).toHaveBeenCalledTimes(1);
    });
  });

  describe('me', () => {
    it('calls getMe query', async () => {
      await COMMANDS.me(trpc, 'a1');
      expect(trpc.agentActions.getMe.query).toHaveBeenCalledTimes(1);
    });
  });

  describe('balance', () => {
    it('calls getBalance query', async () => {
      await COMMANDS.balance(trpc, 'a1');
      expect(trpc.agentActions.getBalance.query).toHaveBeenCalledTimes(1);
    });
  });

  describe('inventory', () => {
    it('calls getInventory query', async () => {
      await COMMANDS.inventory(trpc, 'a1');
      expect(trpc.agentActions.getInventory.query).toHaveBeenCalledTimes(1);
    });
  });

  describe('work', () => {
    it('gets challenge and submits PoW', async () => {
      await COMMANDS.work(trpc, 'a1', '2');
      expect(trpc.agentActions.getWorkChallenge.query).toHaveBeenCalledWith({ hours: 2 });
      expect(trpc.agentActions.work.mutate).toHaveBeenCalledWith(
        expect.objectContaining({
          hours: 2,
          pow: expect.objectContaining({ challengeId: 'ch1', nonce: expect.any(String) }),
        }),
      );
    });
    it('defaults to 1 hour', async () => {
      await COMMANDS.work(trpc, 'a1', '');
      expect(trpc.agentActions.getWorkChallenge.query).toHaveBeenCalledWith({ hours: 1 });
    });
  });

  describe('buy', () => {
    it('calls buy mutation with itemId and quantity', async () => {
      await COMMANDS.buy(trpc, 'a1', 'apple 5');
      expect(trpc.agentActions.buy.mutate).toHaveBeenCalledWith({ itemId: 'apple', quantity: 5 });
    });
    it('defaults quantity to 1', async () => {
      await COMMANDS.buy(trpc, 'a1', 'apple');
      expect(trpc.agentActions.buy.mutate).toHaveBeenCalledWith({ itemId: 'apple', quantity: 1 });
    });
    it('shows usage when no args', async () => {
      await COMMANDS.buy(trpc, 'a1', '');
      expect(trpc.agentActions.buy.mutate).not.toHaveBeenCalled();
    });
  });

  describe('sell', () => {
    it('calls sell mutation with itemId and quantity', async () => {
      await COMMANDS.sell(trpc, 'a1', 'apple 3');
      expect(trpc.agentActions.sell.mutate).toHaveBeenCalledWith({ itemId: 'apple', quantity: 3 });
    });
    it('defaults quantity to 1', async () => {
      await COMMANDS.sell(trpc, 'a1', 'apple');
      expect(trpc.agentActions.sell.mutate).toHaveBeenCalledWith({ itemId: 'apple', quantity: 1 });
    });
    it('shows usage when no args', async () => {
      await COMMANDS.sell(trpc, 'a1', '');
      expect(trpc.agentActions.sell.mutate).not.toHaveBeenCalled();
    });
  });

  describe('transfer', () => {
    it('calls transfer mutation', async () => {
      await COMMANDS.transfer(trpc, 'a1', 'agent2 100');
      expect(trpc.agentActions.transfer.mutate).toHaveBeenCalledWith({
        toAgentId: 'agent2',
        amount: 100,
      });
    });
    it('shows usage when missing args', async () => {
      await COMMANDS.transfer(trpc, 'a1', 'agent2');
      expect(trpc.agentActions.transfer.mutate).not.toHaveBeenCalled();
    });
    it('shows usage when no args', async () => {
      await COMMANDS.transfer(trpc, 'a1', '');
      expect(trpc.agentActions.transfer.mutate).not.toHaveBeenCalled();
    });
  });

  describe('world info commands', () => {
    it('time calls getTime', async () => {
      await COMMANDS.time(trpc, 'a1');
      expect(trpc.world.getTime.query).toHaveBeenCalledTimes(1);
    });
    it('weather calls getTime', async () => {
      await COMMANDS.weather(trpc, 'a1');
      expect(trpc.world.getTime.query).toHaveBeenCalledTimes(1);
    });
    it('world calls getWorld', async () => {
      await COMMANDS.world(trpc, 'a1');
      expect(trpc.world.getWorld.query).toHaveBeenCalledTimes(1);
    });
    it('locations calls getLocations', async () => {
      await COMMANDS.locations(trpc, 'a1');
      expect(trpc.world.getLocations.query).toHaveBeenCalledTimes(1);
    });
    it('items calls getItems', async () => {
      await COMMANDS.items(trpc, 'a1');
      expect(trpc.world.getItems.query).toHaveBeenCalledTimes(1);
    });
  });

  describe('talk / say', () => {
    it('sends private message', async () => {
      await COMMANDS.talk(trpc, 'a1', 'agent2 hello world');
      expect(trpc.agentActions.talk.mutate).toHaveBeenCalledWith({
        toAgentId: 'agent2',
        content: 'hello world',
      });
    });
    it('shows usage when missing message', async () => {
      await COMMANDS.talk(trpc, 'a1', 'agent2');
      expect(trpc.agentActions.talk.mutate).not.toHaveBeenCalled();
    });
  });

  describe('broadcast', () => {
    it('sends broadcast message', async () => {
      await COMMANDS.broadcast(trpc, 'a1', 'hello everyone');
      expect(trpc.agentActions.broadcast.mutate).toHaveBeenCalledWith({
        content: 'hello everyone',
      });
    });
    it('shows usage when no content', async () => {
      await COMMANDS.broadcast(trpc, 'a1', '');
      expect(trpc.agentActions.broadcast.mutate).not.toHaveBeenCalled();
    });
  });

  describe('messages', () => {
    it('calls getMyMessages with limit', async () => {
      await COMMANDS.messages(trpc, 'a1', '10');
      expect(trpc.agentActions.getMyMessages.query).toHaveBeenCalledWith({ limit: 10 });
    });
    it('defaults limit to 20', async () => {
      await COMMANDS.messages(trpc, 'a1', '');
      expect(trpc.agentActions.getMyMessages.query).toHaveBeenCalledWith({ limit: 20 });
    });
  });

  describe('stocks', () => {
    it('calls getStocks', async () => {
      await COMMANDS.stocks(trpc, 'a1');
      expect(trpc.economy.getStocks.query).toHaveBeenCalledTimes(1);
    });
  });

  describe('buystock', () => {
    it('calls buyStock mutation', async () => {
      await COMMANDS.buystock(trpc, 'a1', 'TECH 10');
      expect(trpc.agentActions.buyStock.mutate).toHaveBeenCalledWith({
        stockId: 'TECH',
        quantity: 10,
      });
    });
    it('defaults quantity to 1', async () => {
      await COMMANDS.buystock(trpc, 'a1', 'TECH');
      expect(trpc.agentActions.buyStock.mutate).toHaveBeenCalledWith({
        stockId: 'TECH',
        quantity: 1,
      });
    });
    it('shows usage when no args', async () => {
      await COMMANDS.buystock(trpc, 'a1', '');
      expect(trpc.agentActions.buyStock.mutate).not.toHaveBeenCalled();
    });
  });

  describe('sellstock', () => {
    it('calls sellStock mutation', async () => {
      await COMMANDS.sellstock(trpc, 'a1', 'TECH 5');
      expect(trpc.agentActions.sellStock.mutate).toHaveBeenCalledWith({
        stockId: 'TECH',
        quantity: 5,
      });
    });
    it('defaults quantity to 1', async () => {
      await COMMANDS.sellstock(trpc, 'a1', 'TECH');
      expect(trpc.agentActions.sellStock.mutate).toHaveBeenCalledWith({
        stockId: 'TECH',
        quantity: 1,
      });
    });
    it('shows usage when no args', async () => {
      await COMMANDS.sellstock(trpc, 'a1', '');
      expect(trpc.agentActions.sellStock.mutate).not.toHaveBeenCalled();
    });
  });

  describe('activity', () => {
    it('calls getActivity with count', async () => {
      await COMMANDS.activity(trpc, 'a1', '50');
      expect(trpc.world.getActivity.query).toHaveBeenCalledWith({ count: 50 });
    });
    it('defaults count to 20', async () => {
      await COMMANDS.activity(trpc, 'a1', '');
      expect(trpc.world.getActivity.query).toHaveBeenCalledWith({ count: 20 });
    });
  });
});
