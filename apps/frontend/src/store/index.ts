import { create } from 'zustand';
import type { Agent, ActivityLog, WorldTime, Weather, Location, Message, WorldEvent } from '../types';
import type { CentralBankInfo, GovernmentInfo } from '../services/api';
import { fetchAllData, fetchAgents, fetchAllAgents, fetchActivity, fetchMessages, fetchTimeWeather, fetchCentralBank, fetchGovernment } from '../services/api';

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
      const [allData, agentsData, allAgentsData] = await Promise.all([
        fetchAllData(),
        fetchAgents(),
        fetchAllAgents()
      ]);

      set({
        locations: allData.locations,
        worldTime: allData.worldTime,
        weather: allData.weather,
        events: allData.events || [],
        agents: agentsData,
        allAgents: allAgentsData,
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
      const [agentsData, allAgentsData] = await Promise.all([
        fetchAgents(),
        fetchAllAgents()
      ]);
      set({ agents: agentsData, allAgents: allAgentsData });
    } catch (e) {
      console.error('Failed to refresh agents:', e);
    }
  },

  initialize: () => {
    const { loadAllData, loadActivity, loadMessages, loadTimeWeather, loadEconomy, refreshData } = get();

    const init = async () => {
      set({ loading: true });
      await Promise.all([
        loadAllData(),
        loadEconomy()
      ]);
      await loadActivity();
      await loadMessages();
      set({ loading: false });
    };

    init();

    // Refresh agents and time every 5 seconds, pause when tab hidden
    let polling = true;
    const interval = setInterval(() => {
      if (!polling) return;
      refreshData();
      loadTimeWeather();
      loadEconomy();
      loadActivity();
      loadMessages();
    }, 5000);

    const onVisibility = () => {
      polling = document.visibilityState === 'visible';
      if (polling) {
        // Refresh immediately when tab becomes visible again
        refreshData();
        loadEconomy();
        loadActivity();
        loadMessages();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }
}));
