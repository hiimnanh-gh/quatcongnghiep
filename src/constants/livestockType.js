/**
 * Livestock categories and sample growth stages for barn configuration.
 */
export const LIVESTOCK_TYPE = Object.freeze({
  SWINE: 'swine',
  POULTRY: 'poultry',
  DAIRY_CATTLE: 'dairy_cattle',
});

export const LIVESTOCK_TYPE_VALUES = Object.freeze(Object.values(LIVESTOCK_TYPE));

export const GROWTH_STAGE = Object.freeze({
  NURSERY: 'nursery',
  GROWER: 'grower',
  FINISHER: 'finisher',
  BREEDER: 'breeder',
  BROILER: 'broiler',
  LAYER: 'layer',
  LACTATING: 'lactating',
});

export const GROWTH_STAGE_VALUES = Object.freeze(Object.values(GROWTH_STAGE));
