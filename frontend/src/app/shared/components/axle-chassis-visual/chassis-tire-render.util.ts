import { ChassisTireLayout } from './axle-chassis-layout.util';

export interface SpareRing {
  r: number;
  strokeWidth: number;
}

/** Cincin konsentris ban cadangan tampak atas (seperti target pada referensi). */
export function buildSpareRings(tire: ChassisTireLayout): SpareRing[] {
  const maxR = tire.width / 2;
  return [
    { r: maxR, strokeWidth: 1.8 },
    { r: maxR * 0.78, strokeWidth: 1.1 },
    { r: maxR * 0.56, strokeWidth: 1.1 },
    { r: maxR * 0.34, strokeWidth: 1 },
  ];
}

export interface SpareHub {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Dudukan tengah ban cadangan (persegi gelap pada referensi). */
export function buildSpareHub(tire: ChassisTireLayout): SpareHub {
  const w = tire.width * 0.22;
  const h = tire.width * 0.5;
  return {
    x: tire.cx - w / 2,
    y: tire.cy - h / 2,
    width: w,
    height: h,
  };
}

export interface TireInnerLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** Dua garis dinding dalam ban (kesan tapak) untuk ban operasional. */
export function buildTireInnerLines(tire: ChassisTireLayout): TireInnerLine[] {
  const inset = 5.5;
  return [
    { x1: tire.x + inset, y1: tire.y + 6, x2: tire.x + inset, y2: tire.y + tire.height - 6 },
    {
      x1: tire.x + tire.width - inset,
      y1: tire.y + 6,
      x2: tire.x + tire.width - inset,
      y2: tire.y + tire.height - 6,
    },
  ];
}

export function badgeFill(isSpare: boolean, highlighted: boolean): string {
  if (highlighted) {
    return '#dbeafe';
  }
  return isSpare ? '#fef3c7' : '#ffffff';
}

export function badgeStroke(isSpare: boolean, highlighted: boolean): string {
  if (highlighted) {
    return '#2563eb';
  }
  return isSpare ? '#b45309' : '#1a1a1a';
}
