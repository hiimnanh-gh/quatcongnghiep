import { useCallback, useRef, useState } from 'react';

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2.4;
const ZOOM_STEP = 0.2;

/**
 * Manage SCADA SVG viewport zoom, pan, fullscreen, and visual layer toggles.
 */
export function useScadaViewport() {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showAirflow, setShowAirflow] = useState(true);
  const [showSensorLabels, setShowSensorLabels] = useState(true);
  const [showDeviceIds, setShowDeviceIds] = useState(true);

  const dragOriginRef = useRef(null);

  const zoomIn = useCallback(() => {
    setZoom((prev) => Math.min(MAX_ZOOM, Number((prev + ZOOM_STEP).toFixed(2))));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((prev) => Math.max(MIN_ZOOM, Number((prev - ZOOM_STEP).toFixed(2))));
  }, []);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const fitToContainer = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => !prev);
  }, []);

  const toggleAirflow = useCallback(() => {
    setShowAirflow((prev) => !prev);
  }, []);

  const toggleSensorLabels = useCallback(() => {
    setShowSensorLabels((prev) => !prev);
  }, []);

  const toggleDeviceIds = useCallback(() => {
    setShowDeviceIds((prev) => !prev);
  }, []);

  const handlePointerDown = useCallback(
    (event) => {
      if (event.target.closest('[data-scada-interactive="true"]')) return;
      if (event.button !== undefined && event.button !== 0) return;
      setIsPanning(true);
      dragOriginRef.current = {
        clientX: event.clientX,
        clientY: event.clientY,
        startX: pan.x,
        startY: pan.y,
      };
    },
    [pan.x, pan.y]
  );

  const handlePointerMove = useCallback((event) => {
    if (!dragOriginRef.current) return;
    const dx = event.clientX - dragOriginRef.current.clientX;
    const dy = event.clientY - dragOriginRef.current.clientY;
    setPan({
      x: dragOriginRef.current.startX + dx,
      y: dragOriginRef.current.startY + dy,
    });
  }, []);

  const handlePointerUp = useCallback(() => {
    dragOriginRef.current = null;
    setIsPanning(false);
  }, []);

  return {
    zoom,
    minZoom: MIN_ZOOM,
    maxZoom: MAX_ZOOM,
    pan,
    isPanning,
    isFullscreen,
    showAirflow,
    showSensorLabels,
    showDeviceIds,
    zoomIn,
    zoomOut,
    resetView,
    fitToContainer,
    toggleFullscreen,
    toggleAirflow,
    toggleSensorLabels,
    toggleDeviceIds,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  };
}
