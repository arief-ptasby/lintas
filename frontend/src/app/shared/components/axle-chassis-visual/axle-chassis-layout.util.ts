import { AxleType, TirePosition, TirePositionType, isSparePositionType } from '@core';

export type TireSlot = 'single' | 'LO' | 'LI' | 'RO' | 'RI' | 'spare';

export interface ChassisTireLayout {
  name: string;
  type: TirePositionType;
  slot: TireSlot;
  side: 'L' | 'R' | 'C';
  x: number;
  y: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
  labelX: number;
  labelY: number;
}

export interface ChassisAxleLayout {
  axleIndex: number;
  axleNumber: number;
  type: AxleType;
  y: number;
  tires: ChassisTireLayout[];
}

export interface ChassisCabLayout {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ChassisRailsLayout {
  leftX: number;
  rightX: number;
  width: number;
  topY: number;
  bottomY: number;
  innerLeftX: number;
  innerRightX: number;
}

export interface ChassisCrossMember {
  y: number;
  x1: number;
  x2: number;
  kind: 'axle' | 'mid';
}

export interface ChassisDrivetrainLayout {
  centerX: number;
  engineY: number;
  engineH: number;
  bellTopY: number;
  bellBottomY: number;
  trapTopY: number;
  trapBottomY: number;
  diffY: number;
  diffAxleIndex: number;
}

export interface ChassisSpareMountLayout {
  tires: ChassisTireLayout[];
}

export interface ChassisLayout {
  viewWidth: number;
  viewHeight: number;
  centerX: number;
  cab: ChassisCabLayout;
  rails: ChassisRailsLayout;
  frameTopY: number;
  frameBottomY: number;
  axles: ChassisAxleLayout[];
  crossMembers: ChassisCrossMember[];
  midCrossMembers: ChassisCrossMember[];
  drivetrain: ChassisDrivetrainLayout | null;
  spareMount: ChassisSpareMountLayout | null;
}

export const VIEW_WIDTH = 480;
const CENTER_X = VIEW_WIDTH / 2;
const CAB_Y = 14;
const CAB_HEIGHT = 190;
// Sumbu 1 berada di balik kabin — ban depan hanya menyembul di sisi kiri/kanan (seperti referensi)
const AXLE1_OFFSET = 130;
// Jarak sumbu 1 → awal zona tengah (mesin, bell housing, as kopel, trapesium rangka)
const DRIVETRAIN_ZONE = 200;
const AXLE_GAP = 92;
const TIRE_W = 34;
const TIRE_H = 72;
const RAIL_LEFT_X = 130;
const RAIL_WIDTH = 16;
const RAIL_RIGHT_X = 334;
const SPARE_GAP = 16;
const MAX_SPARE_D = 100;

const TIRE_X = {
  singleL: 52,
  singleR: 394,
  dualLO: 24,
  dualLI: 58,
  dualRI: 388,
  dualRO: 422,
} as const;

function resolvePositionType(
  expected: string,
  tirePositions: TirePosition[],
  fallback: TirePositionType,
): TirePositionType {
  const found = tirePositions.find((pos) => pos.name === expected);
  return found?.type ?? fallback;
}

function buildExpectedNames(
  axleNumber: number,
  type: AxleType,
): Array<{ name: string; slot: TireSlot; side: 'L' | 'R' }> {
  if (type === 'Single') {
    return [
      { name: `${axleNumber}L`, slot: 'single', side: 'L' },
      { name: `${axleNumber}R`, slot: 'single', side: 'R' },
    ];
  }

  return [
    { name: `${axleNumber}LO`, slot: 'LO', side: 'L' },
    { name: `${axleNumber}LI`, slot: 'LI', side: 'L' },
    { name: `${axleNumber}RI`, slot: 'RI', side: 'R' },
    { name: `${axleNumber}RO`, slot: 'RO', side: 'R' },
  ];
}

function tireXForSlot(slot: TireSlot, side: 'L' | 'R'): number {
  switch (slot) {
    case 'single':
      return side === 'L' ? TIRE_X.singleL : TIRE_X.singleR;
    case 'LO':
      return TIRE_X.dualLO;
    case 'LI':
      return TIRE_X.dualLI;
    case 'RO':
      return TIRE_X.dualRO;
    case 'RI':
      return TIRE_X.dualRI;
    default:
      return CENTER_X;
  }
}

function buildTireLayout(
  item: { name: string; slot: TireSlot; side: 'L' | 'R' },
  y: number,
  tirePositions: TirePosition[],
  cab: ChassisCabLayout | null,
): ChassisTireLayout {
  const x = tireXForSlot(item.slot, item.side);
  const tireY = y - TIRE_H / 2;
  const cx = x + TIRE_W / 2;
  const cy = tireY + TIRE_H / 2;

  // Ban depan tertutup sebagian oleh kabin: taruh label di atas strip ban yang terlihat
  // (seperti angka 1/2 pada gambar referensi)
  let labelX = cx;
  let labelY = cy;
  if (cab) {
    const cabRight = cab.x + cab.width;
    if (item.side === 'L' && cab.x > x && cab.x < x + TIRE_W) {
      labelX = (x + cab.x) / 2;
      labelY = tireY - 9;
    } else if (item.side === 'R' && cabRight > x && cabRight < x + TIRE_W) {
      labelX = (cabRight + x + TIRE_W) / 2;
      labelY = tireY - 9;
    }
  }

  return {
    name: item.name,
    type: resolvePositionType(item.name, tirePositions, 'Utama'),
    slot: item.slot,
    side: item.side,
    x,
    y: tireY,
    width: TIRE_W,
    height: TIRE_H,
    cx,
    cy,
    labelX,
    labelY,
  };
}

function findDiffAxleIndex(axleTypes: AxleType[]): number {
  for (let i = axleTypes.length - 1; i >= 0; i--) {
    if (axleTypes[i] === 'Dual') {
      return i;
    }
  }
  return Math.max(0, axleTypes.length - 1);
}

export function buildChassisLayout(
  axleTypes: AxleType[],
  tirePositions: TirePosition[],
): ChassisLayout {
  const spares = tirePositions.filter((pos) => isSparePositionType(pos.type));
  const axleCount = axleTypes.length;

  const cabBottom = CAB_Y + CAB_HEIGHT;
  const axle1Y = CAB_Y + AXLE1_OFFSET;

  // Kabin lebih sempit bila sumbu 1 dual agar ban dual depan tetap terlihat
  const cabX = axleTypes[0] === 'Dual' ? 98 : 72;
  const cab: ChassisCabLayout = {
    x: cabX,
    y: CAB_Y,
    width: VIEW_WIDTH - cabX * 2,
    height: CAB_HEIGHT,
  };

  const innerLeftX = RAIL_LEFT_X + RAIL_WIDTH;
  const innerRightX = RAIL_RIGHT_X;
  const spareAreaW = innerRightX - innerLeftX - 8;

  const spareCount = spares.length;
  const spareD =
    spareCount === 0
      ? 0
      : Math.min(MAX_SPARE_D, (spareAreaW - (spareCount - 1) * SPARE_GAP) / spareCount);
  const spareZoneH = spareCount > 0 ? spareD + 30 : 0;

  const zoneStart = axleCount >= 2 ? axle1Y + DRIVETRAIN_ZONE : cabBottom + 24;

  const axleYs: number[] = [];
  for (let i = 0; i < axleCount; i++) {
    if (i === 0) {
      axleYs.push(axle1Y);
    } else if (i === 1) {
      axleYs.push(zoneStart + spareZoneH + 44);
    } else {
      axleYs.push(axleYs[i - 1] + AXLE_GAP);
    }
  }
  const lastAxleY = axleYs[axleCount - 1] ?? axle1Y;
  const frameBottomY = axleCount >= 2 ? lastAxleY + 56 : zoneStart + spareZoneH + 44;
  const viewHeight = frameBottomY + 42;

  const rails: ChassisRailsLayout = {
    leftX: RAIL_LEFT_X,
    rightX: RAIL_RIGHT_X,
    width: RAIL_WIDTH,
    topY: cabBottom - 24,
    bottomY: frameBottomY,
    innerLeftX,
    innerRightX,
  };

  const axles: ChassisAxleLayout[] = axleTypes.map((type, index) => {
    const axleNumber = index + 1;
    const y = axleYs[index];
    const expected = buildExpectedNames(axleNumber, type);
    const tires = expected.map((item) =>
      buildTireLayout(item, y, tirePositions, index === 0 ? cab : null),
    );

    return { axleIndex: index, axleNumber, type, y, tires };
  });

  const diffAxleIndex = findDiffAxleIndex(axleTypes);
  const engineY = cabBottom + 8;
  const engineH = 40;
  const drivetrain: ChassisDrivetrainLayout | null =
    axleCount >= 2
      ? {
          centerX: CENTER_X,
          engineY,
          engineH,
          bellTopY: engineY + engineH,
          bellBottomY: engineY + engineH + 18,
          trapTopY: zoneStart - 46,
          trapBottomY: zoneStart - 8,
          diffY: axleYs[diffAxleIndex] ?? lastAxleY,
          diffAxleIndex,
        }
      : null;

  const crossMembers: ChassisCrossMember[] = [
    { y: frameBottomY - 14, x1: innerLeftX, x2: innerRightX, kind: 'axle' },
  ];

  const midCrossMembers: ChassisCrossMember[] = [];
  for (let i = 1; i < axleCount - 1; i++) {
    midCrossMembers.push({
      y: (axleYs[i] + axleYs[i + 1]) / 2,
      x1: innerLeftX,
      x2: innerRightX,
      kind: 'mid',
    });
  }

  let spareMount: ChassisSpareMountLayout | null = null;
  if (spareCount > 0) {
    const spareCy = zoneStart + spareD / 2;
    const totalW = spareCount * spareD + (spareCount - 1) * SPARE_GAP;
    const baseX = CENTER_X - totalW / 2;

    const spareTires: ChassisTireLayout[] = spares.map((pos, index) => {
      const x = baseX + index * (spareD + SPARE_GAP);
      const cx = x + spareD / 2;
      return {
        name: pos.name,
        type: pos.type,
        slot: 'spare' as TireSlot,
        side: 'C' as const,
        x,
        y: spareCy - spareD / 2,
        width: spareD,
        height: spareD,
        cx,
        cy: spareCy,
        labelX: cx,
        labelY: spareCy + spareD / 2 + 14,
      };
    });

    spareMount = { tires: spareTires };
  }

  return {
    viewWidth: VIEW_WIDTH,
    viewHeight,
    centerX: CENTER_X,
    cab,
    rails,
    frameTopY: rails.topY,
    frameBottomY,
    axles,
    crossMembers,
    midCrossMembers,
    drivetrain,
    spareMount,
  };
}

export function tireTooltipLabel(tire: ChassisTireLayout): string {
  const typeLabel =
    tire.type === 'Utama' ? 'Utama (Operasional)' : tire.type === 'Cadangan' ? 'Cadangan' : 'Spare';
  return `${tire.name} — ${typeLabel}`;
}

export function allOperationalTires(layout: ChassisLayout): ChassisTireLayout[] {
  return layout.axles.flatMap((axle) => axle.tires);
}

export function allTires(layout: ChassisLayout): ChassisTireLayout[] {
  const spares = layout.spareMount?.tires ?? [];
  return [...allOperationalTires(layout), ...spares];
}
