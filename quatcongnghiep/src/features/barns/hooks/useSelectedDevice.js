import { useCallback, useState } from 'react';

/**
 * Track currently selected fan or sensor in the Barn SCADA schematic.
 */
export function useSelectedDevice() {
  const [selectedDevice, setSelectedDevice] = useState(null);

  const selectFan = useCallback((deviceId) => {
    setSelectedDevice({ type: 'fan', id: deviceId });
  }, []);

  const selectSensor = useCallback((deviceId) => {
    setSelectedDevice({ type: 'sensor', id: deviceId });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedDevice(null);
  }, []);

  return {
    selectedDevice,
    selectFan,
    selectSensor,
    clearSelection,
  };
}
