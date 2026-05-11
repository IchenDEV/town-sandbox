import { create } from 'zustand';
import type { Agent, ActivityLog, WorldTime, Weather, Location, Message, WorldEvent } from '../types';
import type { CentralBankInfo, GovernmentInfo } from '../services/api';
import { fetchAllData, fetchAgents, fetchAllAgents, fetchActivity, fetchMessages, fetchTimeWeather, fetchCentralBank, fetchGovernment } from '../services/api';

const INITIAL_LOAD_TIMEOUT_MS = 15_000;

async function withTimeout<T>(operation: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(`${label} timed out`));
    }, timeoutMs);
  });

  try {
    return await Promise.race([operation, timeout]);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

interface WorldState {
  // State
  locations: Location[];
  agents: Agent[];
  allAgents: Agent[];
  activityLogs: ActivityLog[];
  messages: Message[];
  worldTime: WorldTime | null;
  weather: Weather | null;
  events: WorldEvent[];
  centralBank: CentralBankInfo | null;
  government: GovernmentInfo | null;
  loading: boolean;
  error: string | null;

  // Actions
  loadAllData: () => Promise<void>;
  loadActivity: () => Promise<void>;
  loadMessages: () => Promise<void>;
  loadTimeWeather: () => Promise<void>;
  loadEconomy: () => Promise<void>;
  refreshData: () => Promise<void>;
  initialize: () => () => void;
}

export const useWorldStore = create<WorldState>((set, get) => ({
  // Initial state
  locations: [],
  agents: [],
  allAgents: [],
  activityLogs: [],
  messages: [],
  worldTime: null,
  weather: null,
  events: [],
  centralBank: null,
  government: null,
  loading: true,
  error: null,

  // Actions
  loadAllData: async () => {
    try {
      const allData = await withTimeout(fetchAllData(), INITIAL_LOAD_TIMEOUT_MS, 'Initial world load');

      set({
        locations: allData.locations,
        worldTime: allData.worldTime,
        weather: allData.weather,
        events: allData.events || [],
        error: null
      });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Failed to load data' });
    }
  },

  loadActivity: async () => {
    try {
      const logs = await fetchActivity(50);
      set({ activityLogs: logs });
    } catch (e) {
      console.error('Failed to load activity:', e);
    }
  },

  loadMessages: async () => {
    try {
      const msgs = await fetchMessages(50);
      set({ messages: msgs });
    } catch (e) {
      console.error('Failed to load messages:', e);
    }
  },

  loadTimeWeather: async () => {
    try {
      const { time, weather: w } = await fetchTimeWeather();
      set({ worldTime: time, weather: w });
    } catch (e) {
      console.error('Failed to load time/weather:', e);
    }
  },

  loadEconomy: async () => {
    try {
      const [cb, gov] = await Promise.all([
        fetchCentralBank(),
        fetchGovernment()
      ]);
      set({ centralBank: cb, government: gov });
    } catch (e) {
      console.error('Failed to load economy:', e);
    }
  },

  refreshData: async () => {
    try {
      const agentsData = await fetchAgents();
      set({ agents: agentsData });

      const allAgentsData = await fetchAllAgents();
      set({ allAgents: allAgentsData });
    } catch (e) {
      console.error('Failed to refresh agents:', e);
    }
  },

  initialize: () => {
    const { loadAllData, loadActivity, loadMessages, loadTimeWeather, loadEconomy, refreshData } = get();

    const init = async () => {
      set({ loading: true });
      try {
        await loadAllData();
      } finally {
        set({ loading: false });
      }

      await refreshData();
      await loadEconomy();
      await loadActivity();
      await loadMessages();
    };

    init();

    // Refresh agents and time every 5 seconds, pause when tab hidden
    let polling = true;
    let pollStep = 0;
    const interval = setInterval(() => {
      if (!polling) return;

      const step = pollStep++ % 5;
      if (step === 0) void refreshData();
      if (step === 1) void loadTimeWeather();
      if (step === 2) void loadEconomy();
      if (step === 3) void loadActivity();
      if (step === 4) void loadMessages();
    }, 5000);

    const onVisibility = () => {
      polling = document.visibilityState === 'visible';
      if (polling) {
        // Refresh immediately when tab becomes visible again
        void (async () => {
          await refreshData();
          await loadEconomy();
          await loadActivity();
          await loadMessages();
        })();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }
}));
