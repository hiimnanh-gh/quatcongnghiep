import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { isScenarioActive, SIMULATION_SCENARIO } from '@/mocks/simulation/simulationScenarios';
import { REALTIME_EVENT_TYPE } from '@/schemas/realtimeEvent.schema';

export function stepGatewaySimulation(repo, clock, timestamp) {
  const events = [];
  const gatewayDisconnected = isScenarioActive(repo, SIMULATION_SCENARIO.GATEWAY_DISCONNECTED);

  repo.gateways.forEach((gw, idx) => {
    const prevStatus = gw.connectionStatus;
    let nextStatus = prevStatus;
    let nextHeartbeat = gw.lastHeartbeat;

    if (gw.id === 'GW-01') {
      nextStatus = gatewayDisconnected ? CONNECTION_STATUS.OFFLINE : CONNECTION_STATUS.ONLINE;
      if (!gatewayDisconnected) {
        nextHeartbeat = timestamp;
      }
    } else if (prevStatus === CONNECTION_STATUS.ONLINE) {
      nextHeartbeat = timestamp;
    }

    const updated = {
      ...gw,
      connectionStatus: nextStatus,
      lastHeartbeat: nextHeartbeat,
    };
    repo.gateways[idx] = updated;

    if (prevStatus !== nextStatus || nextStatus === CONNECTION_STATUS.ONLINE) {
      events.push({
        eventId: `EVT-GW-${clock.nextSequence()}`,
        eventType: REALTIME_EVENT_TYPE.GATEWAY_STATUS_CHANGED,
        entityId: gw.id,
        timestamp,
        source: 'mock-simulation',
        sequence: clock.getSequence(),
        payload: updated,
      });
    }
  });

  return events;
}
