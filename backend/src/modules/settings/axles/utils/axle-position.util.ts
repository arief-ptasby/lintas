export type AxleType = 'Single' | 'Dual';
export type TirePositionType = 'Utama' | 'Cadangan' | 'Spare';

export interface TirePosition {
  name: string;
  type: TirePositionType;
}

const SPARE_TYPES = new Set<TirePositionType>(['Cadangan', 'Spare']);

export function isSparePositionType(type: string): boolean {
  return SPARE_TYPES.has(type as TirePositionType);
}

export function generateTirePositions(axleTypes: AxleType[], spareCount: number): TirePosition[] {
  const positions: TirePosition[] = [];

  axleTypes.forEach((type, index) => {
    const axleNo = index + 1;
    if (type === 'Single') {
      positions.push({ name: `${axleNo}L`, type: 'Utama' });
      positions.push({ name: `${axleNo}R`, type: 'Utama' });
    } else {
      positions.push({ name: `${axleNo}LO`, type: 'Utama' });
      positions.push({ name: `${axleNo}LI`, type: 'Utama' });
      positions.push({ name: `${axleNo}RO`, type: 'Utama' });
      positions.push({ name: `${axleNo}RI`, type: 'Utama' });
    }
  });

  for (let n = 1; n <= spareCount; n++) {
    positions.push({ name: `CAD${n}`, type: 'Cadangan' });
  }

  return positions;
}

export function computeAxleFormat(axleTypes: AxleType[]): string {
  return axleTypes.map((type) => (type === 'Single' ? '1' : '2')).join('-');
}

export function computeTireCount(axleTypes: AxleType[]): number {
  return axleTypes.reduce((sum, type) => sum + (type === 'Single' ? 2 : 4), 0);
}

export function isAxleStructureChanged(current: AxleType[], next: AxleType[]): boolean {
  if (current.length !== next.length) {
    return true;
  }
  return current.some((type, index) => type !== next[index]);
}

export function mergeTirePositions(
  existing: TirePosition[],
  axleTypes: AxleType[],
  spareCount: number,
  regenerate: boolean,
): TirePosition[] {
  if (regenerate) {
    return generateTirePositions(axleTypes, spareCount);
  }

  const preserved = existing.filter((pos) => !isSparePositionType(pos.type));
  const spares = generateTirePositions(axleTypes, spareCount).filter((pos) =>
    isSparePositionType(pos.type),
  );
  return [...preserved, ...spares];
}
