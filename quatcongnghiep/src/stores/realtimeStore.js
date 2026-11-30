import { create } from 'zustand';

const INITIAL_SIMULATION_STATE = {
  status: 'idle',
  intervalMs: 4000,
  tickCount: 0,
  activeScenarios: [],
  lastTickAt: null,
};

/**
 * Client-side realtime connection & simulation status metadata store.
 * Does NOT duplicate full telemetry datasets (TanStack Query is the single cache).
 */
export const useRealtimeStore = create((set) => ({
  connectionStatus: 'unknown',
  transportMode: 'idle',
  browserOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  lastEventAt: null,
  lastHeartbeatAt: null,
  reconnectAttempt: 0,
  lastError: null,
  isStale: false,
  simulation: { ...INITIAL_SIMULATION_STATE },

  setConnectionState: (partial) =>
    set((state) => ({
      ...state,
      ...partial,
    })),

  setBrowserOnline: (online) => set({ browserOnline: Boolean(online) }),

  recordEventReceived: (timestamp) =>
    set({
      lastEventAt: timestamp || new Date().toISOString(),
      isStale: false,
      lastError: null,
    }),

  setStale: (isStale) => set({ isStale: Boolean(isStale) }),

  setSimulationState: (partial) =>
    set((state) => ({
      simulation: {
        ...state.simulation,
        ...partial,
      },
    })),

  resetRealtimeState: () =>
    set({
      connectionStatus: 'unknown',
      transportMode: 'idle',
      lastEventAt: null,
      lastHeartbeatAt: null,
      reconnectAttempt: 0,
      lastError: null,
      isStale: false,
      simulation: { ...INITIAL_SIMULATION_STATE },
    }),
}));
