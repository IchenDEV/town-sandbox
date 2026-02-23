import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useWorldStore } from '../src/store';
import * as api from '../src/services/api';

// Mock the API module
vi.mock('../src/services/api', () => ({
  fetchAllData: vi.fn(),
  fetchAgents: vi.fn(),
  fetchAllAgents: vi.fn(),
  fetchActivity: vi.fn(),
  fetchMessages: vi.fn(),
  fetchTimeWeather: vi.fn(),
}));

const mockFetchAllData = api.fetchAllData as ReturnType<typeof vi.fn>;
const mockFetchAgents = api.fetchAgents as ReturnType<typeof vi.fn>;
const mockFetchAllAgents = api.fetchAllAgents as ReturnType<typeof vi.fn>;
const mockFetchActivity = api.fetchActivity as ReturnType<typeof vi.fn>;
const mockFetchMessages = (api as any).fetchMessages as ReturnType<typeof vi.fn>;
const mockFetchTimeWeather = api.fetchTimeWeather as ReturnType<typeof vi.fn>;

describe('useWorldStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    useWorldStore.setState({
      locations: [],
      stocks: [],
      agents: [],
      allAgents: [],
      activityLogs: [],
      messages: [],
      worldTime: null,
      weather: null,
      loading: true,
      error: null,
    });

    vi.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have empty arrays for collections', () => {
      const state = useWorldStore.getState();
      expect(state.locations).toEqual([]);
      expect(state.stocks).toEqual([]);
      expect(state.agents).toEqual([]);
      expect(state.allAgents).toEqual([]);
      expect(state.activityLogs).toEqual([]);
    });

    it('should have null for worldTime and weather', () => {
      const state = useWorldStore.getState();
      expect(state.worldTime).toBeNull();
      expect(state.weather).toBeNull();
    });

    it('should have loading as true initially', () => {
      const state = useWorldStore.getState();
      expect(state.loading).toBe(true);
    });

    it('should have null error initially', () => {
      const state = useWorldStore.getState();
      expect(state.error).toBeNull();
    });
  });

  describe('loadAllData', () => {
    it('should load all data successfully', async () => {
      const mockData = {
        locations: [{ id: '1', name: 'Location 1', type: 'shop' }],
        worldTime: { hour: 10, minute: 30, day: 1 },
        weather: { type: 'sunny', temperature: 25 },
      };

      const mockAgents = [{ id: '1', name: 'Agent 1', location: 'loc1', balance: 1000 }];
      const mockAllAgents = [{ id: '2', name: 'Agent 2', location: 'loc2', balance: 2000 }];

      mockFetchAllData.mockResolvedValueOnce(mockData);
      mockFetchAgents.mockResolvedValueOnce(mockAgents);
      mockFetchAllAgents.mockResolvedValueOnce(mockAllAgents);

      await useWorldStore.getState().loadAllData();

      const state = useWorldStore.getState();
      expect(state.locations).toEqual(mockData.locations);
      expect(state.worldTime).toEqual(mockData.worldTime);
      expect(state.weather).toEqual(mockData.weather);
      expect(state.agents).toEqual(mockAgents);
      expect(state.allAgents).toEqual(mockAllAgents);
      expect(state.error).toBeNull();
    });

    it('should handle loadAllData error', async () => {
      mockFetchAllData.mockRejectedValueOnce(new Error('Network error'));
      mockFetchAgents.mockRejectedValueOnce(new Error('Network error'));
      mockFetchAllAgents.mockRejectedValueOnce(new Error('Network error'));

      await useWorldStore.getState().loadAllData();

      const state = useWorldStore.getState();
      expect(state.error).toBe('Network error');
    });

    it('should handle non-Error exceptions', async () => {
      mockFetchAllData.mockRejectedValueOnce('Some error string');
      mockFetchAgents.mockRejectedValueOnce('Some error string');
      mockFetchAllAgents.mockRejectedValueOnce('Some error string');

      await useWorldStore.getState().loadAllData();

      const state = useWorldStore.getState();
      expect(state.error).toBe('Failed to load data');
    });
  });

  describe('loadActivity', () => {
    it('should load activity logs successfully', async () => {
      const mockLogs = [
        {
          id: '1',
          agentId: 'a1',
          agentName: 'Agent 1',
          action: 'move',
          timestamp: Date.now(),
        },
      ];

      mockFetchActivity.mockResolvedValueOnce(mockLogs);

      await useWorldStore.getState().loadActivity();

      const state = useWorldStore.getState();
      expect(state.activityLogs).toEqual(mockLogs);
    });

    it('should handle loadActivity error gracefully', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      mockFetchActivity.mockRejectedValueOnce(new Error('Failed to load'));

      await useWorldStore.getState().loadActivity();

      const state = useWorldStore.getState();
      expect(state.activityLogs).toEqual([]);
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('loadTimeWeather', () => {
    it('should load time and weather successfully', async () => {
      const mockTime = { hour: 12, minute: 0, day: 1 };
      const mockWeather = { type: 'cloudy', temperature: 20 };

      mockFetchTimeWeather.mockResolvedValueOnce({ time: mockTime, weather: mockWeather });

      await useWorldStore.getState().loadTimeWeather();

      const state = useWorldStore.getState();
      expect(state.worldTime).toEqual(mockTime);
      expect(state.weather).toEqual(mockWeather);
    });

    it('should handle loadTimeWeather error gracefully', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      mockFetchTimeWeather.mockRejectedValueOnce(new Error('Failed to load'));

      await useWorldStore.getState().loadTimeWeather();

      const state = useWorldStore.getState();
      expect(state.worldTime).toBeNull();
      expect(state.weather).toBeNull();
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('refreshData', () => {
    it('should refresh agents data', async () => {
      const mockAgents = [{ id: '1', name: 'Agent 1', location: 'loc1', balance: 1000 }];

      mockFetchAgents.mockResolvedValueOnce(mockAgents);

      await useWorldStore.getState().refreshData();

      const state = useWorldStore.getState();
      expect(state.agents).toEqual(mockAgents);
    });

    it('should handle refreshData error gracefully', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      mockFetchAgents.mockRejectedValueOnce(new Error('Failed to refresh'));

      await useWorldStore.getState().refreshData();

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('initialize', () => {
    it('should set loading to true initially and then false after initialization', async () => {
      const mockData = {
        locations: [],
        stocks: [],
        worldTime: null,
        weather: null,
      };
      const mockAgents = [];
      const mockAllAgents = [];
      const mockLogs: typeof import('../../src/types').ActivityLog[] = [];

      mockFetchAllData.mockResolvedValueOnce(mockData);
      mockFetchAgents.mockResolvedValueOnce(mockAgents);
      mockFetchAllAgents.mockResolvedValueOnce(mockAllAgents);
      mockFetchActivity.mockResolvedValueOnce(mockLogs);
      mockFetchMessages.mockResolvedValueOnce([]);
      mockFetchTimeWeather.mockResolvedValueOnce({ time: null, weather: null });

      const cleanup = useWorldStore.getState().initialize();

      // Wait for async operations
      await new Promise((resolve) => setTimeout(resolve, 100));

      const state = useWorldStore.getState();
      expect(state.loading).toBe(false);

      cleanup?.();
    });

    it('should return a cleanup function', () => {
      const cleanup = useWorldStore.getState().initialize();
      expect(typeof cleanup).toBe('function');
      cleanup?.();
    });
  });
});
