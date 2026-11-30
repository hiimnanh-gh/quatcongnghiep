/**
 * Supported device and group control command types.
 */
export const COMMAND_TYPE = Object.freeze({
  START: 'START',
  STOP: 'STOP',
  SET_SPEED: 'SET_SPEED',
  SET_MODE: 'SET_MODE',
  GROUP_START: 'GROUP_START',
  GROUP_STOP: 'GROUP_STOP',
});

export const COMMAND_TYPE_VALUES = Object.freeze(Object.values(COMMAND_TYPE));
