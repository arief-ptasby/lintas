import { ChassisCabLayout } from './axle-chassis-layout.util';

export interface MirrorRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Lengan spion: garis miring dari pojok atas kabin keluar ke bawah. */
export function buildMirrorArmPath(cab: ChassisCabLayout, side: 'left' | 'right'): string {
  const { x, y, width } = cab;
  const startX = side === 'left' ? x + 14 : x + width - 14;
  const dir = side === 'left' ? -1 : 1;
  const armY = y + 46;

  return [
    `M ${startX} ${armY}`,
    `L ${startX + dir * 22} ${armY + 10}`,
    `L ${startX + dir * 22} ${armY + 22}`,
  ].join(' ');
}

export function buildCabMirrorRects(cab: ChassisCabLayout): MirrorRect[] {
  const { x, y, width } = cab;
  const my = y + 64;
  return [
    { x: x - 26, y: my, w: 7, h: 16 },
    { x: x + width + 19, y: my, w: 7, h: 16 },
  ];
}

/** Bell housing transmisi: trapesium menyempit dari blok mesin ke as kopel. */
export function buildBellHousingPath(centerX: number, topY: number, height: number): string {
  return [
    `M ${centerX - 30} ${topY}`,
    `L ${centerX + 30} ${topY}`,
    `L ${centerX + 13} ${topY + height}`,
    `L ${centerX - 13} ${topY + height}`,
    'Z',
  ].join(' ');
}

/** Trapesium rangka (penyempitan sasis) seperti pada gambar referensi. */
export function buildFrameTrapezoidPath(
  x1: number,
  x2: number,
  topY: number,
  bottomY: number,
  insetTop: number,
  insetBottom: number,
): string {
  return [
    `M ${x1 + insetTop} ${topY}`,
    `L ${x2 - insetTop} ${topY}`,
    `L ${x2 - insetBottom} ${bottomY}`,
    `L ${x1 + insetBottom} ${bottomY}`,
    'Z',
  ].join(' ');
}

/** Rumah gardan (differential) di sumbu penggerak. */
export function buildDiffPumpkinPath(centerX: number, diffY: number): string {
  const r = 16;
  return [
    `M ${centerX - r} ${diffY}`,
    `A ${r} ${r} 0 1 1 ${centerX + r} ${diffY}`,
    `A ${r} ${r} 0 1 1 ${centerX - r} ${diffY}`,
    'Z',
  ].join(' ');
}

/** Tanda silang pada u-joint / kopling. */
export function buildCrossMarkPath(cx: number, cy: number, r: number): string {
  return [`M ${cx - r} ${cy}`, `L ${cx + r} ${cy}`, `M ${cx} ${cy - r}`, `L ${cx} ${cy + r}`].join(
    ' ',
  );
}
