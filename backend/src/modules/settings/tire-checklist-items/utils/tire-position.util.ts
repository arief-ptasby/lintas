export const TIRE_POSITIONS = [
  '1R',
  '1L',
  '2LO',
  '2LI',
  '2RI',
  '2RO',
  '3LO',
  '3LI',
  '3RI',
  '3RO',
  '4L',
  '4R',
  '5L',
  '5R',
  '6L',
  '6R',
  'CAD1',
  'CAD2',
  'CAD3',
  'CAD4',
] as const;

export const TIRE_COMPONENTS = [
  'Sidewall',
  'Shoulder',
  'Tread',
  'Valve Core',
  'Valve Cap',
  'Velg/Rims',
  'Lug Nut',
  'Tire Pressure',
] as const;

const TIRE_POSITION_AXLE_MAP: Record<string, number> = {
  '1R': 1,
  '1L': 2,
  '2LO': 3,
  '2LI': 4,
  '2RI': 5,
  '2RO': 6,
  '3LO': 7,
  '3LI': 8,
  '3RI': 9,
  '3RO': 10,
  '4L': 11,
  '4R': 12,
  '5L': 13,
  '5R': 14,
  '6L': 15,
  '6R': 16,
  CAD1: 17,
  CAD2: 18,
  CAD3: 19,
  CAD4: 20,
};

export function mapTirePositionToAxle(tirePosition: string): number {
  return TIRE_POSITION_AXLE_MAP[tirePosition.trim().toUpperCase()] ?? 99;
}
