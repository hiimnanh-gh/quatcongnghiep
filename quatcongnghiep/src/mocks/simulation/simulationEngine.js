import { envConfig } from '@/config/envConfig';
import { getMockRepository, resetMockRepository } from '@/mocks/mockRepository';
import { stepAlertSimulation } from '@/mocks/simulation/alertSimulator';
import { stepEnergySimulation } from '@/mocks/simulation/energySimulator';
import { stepFanSimulation } from '@/mocks/simulation/fanSimulator';
import { stepGatewaySimulation } from '@/mocks/simulation/gatewaySimulator';
import { createSimulationClock } from '@/mocks/simulation/simulationClock';
import { stepSensorSimulation } from '@/mocks/simulation/sensorSimulator';
import { useRealtimeStore } from '@/stores/realtimeStore';

function createSimulationEngine() {
  const clock = createSimulationClock();
  const listeners = new Set();
  let timerId = null;
  let status = 'idle'; // 'idle' | 'running' | 'paused'
  let intervalMs = 4000;

  const syncStore = () => {
    const repo = getMockRepository();
    useRealtimeStore.getState().setSimulationState({
      status,
      intervalMs,
      tickCount: clock.getTickCount(),
      activeScenarios: [...(repo.simulationScenarios || [])],
      lastTickAt: status === 'idle' ? null : new Date().toISOString(),
    });
  };

  const emitEvents = (events) => {
    events.forEach((event) => {
      listeners.forEach((listener) => {
        try {
          listener(event);
        } catch {
          // Keep simulation loop resilient to subscriber errors
        }
      });
    });
  };

  const step = () => {
    if (!envConfig.VITE_USE_MOCK_DATA) return [];

    const repo = getMockRepository();
    const timestamp = new Date().toISOString();
    clock.nextTick();

    const events = [
      ...stepGatewaySimulation(repo, clock, timestamp),
      ...stepSensorSimulation(repo, clock, timestamp),
      ...stepFanSimulation(repo, clock, timestamp),
      ...stepEnergySimulation(repo, clock, timestamp, intervalMs),
      ...stepAlertSimulation(repo, clock, timestamp),
    ];

    emitEvents(events);
    syncStore();
    return events;
  };

  const clearTimer = () => {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  };

  const startTimer = () => {
    clearTimer();
    timerId = window.setInterval(step, intervalMs);
  };

  return {
    start() {
      if (!envConfig.VITE_USE_MOCK_DATA) return false;
      if (status === 'running' && timerId !== null) return true;
      status = 'running';
      startTimer();
      syncStore();
      return true;
    },

    pause() {
      clearTimer();
      status = 'paused';
      syncStore();
    },

    resume() {
      if (!envConfig.VITE_USE_MOCK_DATA) return false;
      status = 'running';
      startTimer();
      syncStore();
      return true;
    },

    stop() {
      clearTimer();
      status = 'idle';
      syncStore();
    },

    reset() {
      const wasRunning = status === 'running';
      clearTimer();
      clock.reset();
      resetMockRepository();
      if (wasRunning && envConfig.VITE_USE_MOCK_DATA) {
        status = 'running';
        startTimer();
      } else {
        status = 'idle';
      }
      syncStore();
    },

    setIntervalMs(nextMs) {
      const clamped = Math.min(60_000, Math.max(1000, Number(nextMs) || 4000));
      intervalMs = clamped;
      if (status === 'running') {
        startTimer();
      }
      syncStore();
    },

    triggerScenario(scenarioId) {
      if (!envConfig.VITE_USE_MOCK_DATA) return;
      const repo = getMockRepository();
      if (!Array.isArray(repo.simulationScenarios)) {
        repo.simulationScenarios = [];
      }
      if (!repo.simulationScenarios.includes(scenarioId)) {
        repo.simulationScenarios.push(scenarioId);
      }
      step();
    },

    clearScenario(scenarioId) {
      if (!envConfig.VITE_USE_MOCK_DATA) return;
      const repo = getMockRepository();
      repo.simulationScenarios = (repo.simulationScenarios || []).filter(
        (id) => id !== scenarioId
      );
      step();
    },

    clearAllScenarios() {
      if (!envConfig.VITE_USE_MOCK_DATA) return;
      const repo = getMockRepository();
      repo.simulationScenarios = [];
      step();
    },

    step,

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    emitExternalEvent(event) {
      emitEvents([event]);
    },

    getState() {
      const repo = getMockRepository();
      return {
        status,
        intervalMs,
        tickCount: clock.getTickCount(),
        sequence: clock.getSequence(),
        activeScenarios: [...(repo.simulationScenarios || [])],
      };
    },
  };
}

let singletonEngine = null;

/**
 * Return the single shared simulation engine instance for the application.
 */
export function getSimulationEngine() {
  if (!singletonEngine) {
    singletonEngine = createSimulationEngine();
  }
  return singletonEngine;
}
