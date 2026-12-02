import { ChassisLayout } from './axle-chassis-layout.util';
import {
  buildBellHousingPath,
  buildCabMirrorRects,
  buildCrossMarkPath,
  buildDiffPumpkinPath,
  buildFrameTrapezoidPath,
  buildMirrorArmPath,
} from './chassis-svg-paths.util';

export type FrameArtElementType = 'path' | 'rect' | 'ellipse' | 'line' | 'circle';

export interface FrameArtElement {
  id: string;
  type: FrameArtElementType;
  d?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  r?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  strokeDasharray?: string;
  cornerRadius?: number;
}

export interface FrameArtLayer {
  id: string;
  parts: FrameArtElement[];
}

export interface AxleNumberLabel {
  x: number;
  y: number;
  number: number;
}

export interface FrameArt {
  /** Digambar di bawah ban (rangka, mesin, gardan). */
  baseLayers: FrameArtLayer[];
  /** Digambar di atas ban (kabin menutupi ban depan seperti referensi). */
  overlayLayers: FrameArtLayer[];
  axleNumbers: AxleNumberLabel[];
}

const INK = '#1a1a1a';
const WHITE = '#ffffff';

function path(id: string, d: string, opts: Partial<FrameArtElement> = {}): FrameArtElement {
  return {
    id,
    type: 'path',
    d,
    fill: opts.fill ?? 'none',
    stroke: opts.stroke ?? INK,
    strokeWidth: opts.strokeWidth ?? 1.4,
    ...opts,
  };
}

function rect(
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  opts: Partial<FrameArtElement> = {},
): FrameArtElement {
  return {
    id,
    type: 'rect',
    x,
    y,
    width,
    height,
    fill: opts.fill ?? WHITE,
    stroke: opts.stroke ?? INK,
    strokeWidth: opts.strokeWidth ?? 1.4,
    ...opts,
  };
}

function line(
  id: string,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  opts: Partial<FrameArtElement> = {},
): FrameArtElement {
  return {
    id,
    type: 'line',
    x1,
    y1,
    x2,
    y2,
    fill: 'none',
    stroke: opts.stroke ?? INK,
    strokeWidth: opts.strokeWidth ?? 1.2,
    ...opts,
  };
}

function circle(
  id: string,
  cx: number,
  cy: number,
  r: number,
  opts: Partial<FrameArtElement> = {},
): FrameArtElement {
  return {
    id,
    type: 'circle',
    cx,
    cy,
    r,
    fill: opts.fill ?? WHITE,
    stroke: opts.stroke ?? INK,
    strokeWidth: opts.strokeWidth ?? 1.4,
    ...opts,
  };
}

/** Batang sumbu + tromol rem (lingkaran arsir) untuk tiap sumbu. */
function buildAxleParts(layout: ChassisLayout): FrameArtElement[] {
  const parts: FrameArtElement[] = [];
  const drumLeftCx = layout.rails.leftX - 19;
  const drumRightCx = layout.rails.rightX + layout.rails.width + 19;

  layout.axles.forEach((axle, i) => {
    parts.push(
      rect(`axle-bar-${i}`, 38, axle.y - 5, layout.viewWidth - 76, 10, {
        strokeWidth: 1.6,
        cornerRadius: 4,
      }),
    );
    parts.push(
      circle(`drum-l-${i}`, drumLeftCx, axle.y, 13, { fill: 'url(#drumHatch)', strokeWidth: 1.6 }),
    );
    parts.push(
      circle(`drum-r-${i}`, drumRightCx, axle.y, 13, { fill: 'url(#drumHatch)', strokeWidth: 1.6 }),
    );
  });

  return parts;
}

/** Rangka utama: dua rail memanjang, garis luar tipis, cross member, dan bumper belakang. */
function buildFrameParts(layout: ChassisLayout): FrameArtElement[] {
  const { rails, frameBottomY, viewWidth } = layout;
  const railH = rails.bottomY - rails.topY;

  const parts: FrameArtElement[] = [
    line('frame-outer-l', rails.leftX - 5, rails.topY + 30, rails.leftX - 5, frameBottomY, {
      strokeWidth: 0.9,
      opacity: 0.9,
    }),
    line(
      'frame-outer-r',
      rails.rightX + rails.width + 5,
      rails.topY + 30,
      rails.rightX + rails.width + 5,
      frameBottomY,
      { strokeWidth: 0.9, opacity: 0.9 },
    ),
    rect('rail-l', rails.leftX, rails.topY, rails.width, railH, { strokeWidth: 1.8 }),
    rect('rail-r', rails.rightX, rails.topY, rails.width, railH, { strokeWidth: 1.8 }),
    line('rail-l-flange', rails.leftX + 5, rails.topY + 10, rails.leftX + 5, rails.bottomY - 6, {
      strokeWidth: 0.8,
      opacity: 0.7,
    }),
    line(
      'rail-r-flange',
      rails.rightX + rails.width - 5,
      rails.topY + 10,
      rails.rightX + rails.width - 5,
      rails.bottomY - 6,
      { strokeWidth: 0.8, opacity: 0.7 },
    ),
  ];

  [...layout.crossMembers, ...layout.midCrossMembers].forEach((member, i) => {
    parts.push(
      rect(`cross-${member.kind}-${i}`, member.x1, member.y - 5, member.x2 - member.x1, 10, {
        strokeWidth: 1.4,
      }),
    );
    parts.push(
      line(`cross-line-${member.kind}-${i}`, member.x1 + 6, member.y, member.x2 - 6, member.y, {
        strokeWidth: 0.7,
        opacity: 0.6,
      }),
    );
  });

  // Bumper belakang: pelat lebar + kaki penyangga, seperti referensi
  const bumperY = frameBottomY + 6;
  parts.push(
    rect('bumper-plate', 36, bumperY, viewWidth - 72, 11, { strokeWidth: 1.8, cornerRadius: 2 }),
  );
  parts.push(
    line('bumper-line', 42, bumperY + 5.5, viewWidth - 42, bumperY + 5.5, {
      strokeWidth: 0.7,
      opacity: 0.6,
    }),
  );
  parts.push(rect('bumper-foot-l', 74, bumperY + 11, 30, 6, { strokeWidth: 1.2 }));
  parts.push(rect('bumper-foot-r', viewWidth - 104, bumperY + 11, 30, 6, { strokeWidth: 1.2 }));

  return parts;
}

/** Mesin, bell housing, roda gila, trapesium rangka, as kopel, dan gardan. */
function buildDrivetrainParts(layout: ChassisLayout): FrameArtElement[] {
  const drive = layout.drivetrain;
  if (!drive) {
    return [];
  }

  const { centerX, engineY, engineH, bellTopY, bellBottomY, trapTopY, trapBottomY, diffY } = drive;
  const { innerLeftX, innerRightX } = layout.rails;
  const engineX = innerLeftX + 14;
  const engineW = innerRightX - innerLeftX - 28;

  const parts: FrameArtElement[] = [
    // Blok mesin dengan detail dalam
    rect('engine-block', engineX, engineY, engineW, engineH, {
      strokeWidth: 1.8,
      cornerRadius: 10,
    }),
    rect('engine-inner', engineX + 8, engineY + 6, engineW - 16, engineH - 12, {
      fill: 'none',
      strokeWidth: 0.9,
      cornerRadius: 6,
      opacity: 0.85,
    }),
    circle('engine-cap-l', engineX + 20, engineY + engineH / 2, 5, { strokeWidth: 1.1 }),
    circle('engine-cap-r', engineX + engineW - 20, engineY + engineH / 2, 5, { strokeWidth: 1.1 }),
    rect('engine-center', centerX - 10, engineY + 10, 20, engineH - 20, {
      fill: 'none',
      strokeWidth: 0.9,
      cornerRadius: 3,
      opacity: 0.85,
    }),

    // Bell housing transmisi (trapesium)
    path('bell-housing', buildBellHousingPath(centerX, bellTopY, bellBottomY - bellTopY), {
      fill: WHITE,
      strokeWidth: 1.6,
    }),
  ];

  // Poros pendek + u-joint + roda gila di antara bell housing dan trapesium rangka
  const midGapTop = bellBottomY;
  const flywheelCy = (midGapTop + trapTopY) / 2 + 4;
  parts.push(
    line('shaft-top-l', centerX - 3.5, midGapTop, centerX - 3.5, trapTopY, { strokeWidth: 1.4 }),
  );
  parts.push(
    line('shaft-top-r', centerX + 3.5, midGapTop, centerX + 3.5, trapTopY, { strokeWidth: 1.4 }),
  );
  parts.push(circle('ujoint-top', centerX, midGapTop + 5, 5, { strokeWidth: 1.3 }));
  parts.push(
    path('ujoint-top-cross', buildCrossMarkPath(centerX, midGapTop + 5, 3), { strokeWidth: 0.9 }),
  );
  parts.push(circle('flywheel', centerX, flywheelCy, 11, { strokeWidth: 1.6 }));
  parts.push(circle('flywheel-hub', centerX, flywheelCy, 3, { fill: INK, strokeWidth: 0.8 }));
  for (let s = 0; s < 3; s++) {
    const angle = (Math.PI * 2 * s) / 3 - Math.PI / 2;
    parts.push(
      line(
        `flywheel-spoke-${s}`,
        centerX + 3 * Math.cos(angle),
        flywheelCy + 3 * Math.sin(angle),
        centerX + 10.5 * Math.cos(angle),
        flywheelCy + 10.5 * Math.sin(angle),
        { strokeWidth: 1.1 },
      ),
    );
  }

  // Trapesium penyempitan rangka (dengan garis dalam) seperti referensi
  parts.push(
    path(
      'frame-trap',
      buildFrameTrapezoidPath(innerLeftX, innerRightX, trapTopY, trapBottomY, 2, 52),
      { fill: WHITE, strokeWidth: 1.6 },
    ),
  );
  parts.push(
    path(
      'frame-trap-inner',
      buildFrameTrapezoidPath(
        innerLeftX + 8,
        innerRightX - 8,
        trapTopY + 6,
        trapBottomY - 5,
        2,
        44,
      ),
      { fill: 'none', strokeWidth: 0.8, opacity: 0.8 },
    ),
  );

  // As kopel utama menuju gardan (lewat di belakang tabel & ban cadangan)
  if (diffY > trapBottomY + 30) {
    parts.push(
      line('driveshaft-l', centerX - 3.5, trapBottomY, centerX - 3.5, diffY - 15, {
        strokeWidth: 1.5,
      }),
    );
    parts.push(
      line('driveshaft-r', centerX + 3.5, trapBottomY, centerX + 3.5, diffY - 15, {
        strokeWidth: 1.5,
      }),
    );
    parts.push(circle('ujoint-bottom', centerX, trapBottomY + 6, 5, { strokeWidth: 1.3 }));
    parts.push(
      path('ujoint-bottom-cross', buildCrossMarkPath(centerX, trapBottomY + 6, 3), {
        strokeWidth: 0.9,
      }),
    );

    // Rumah gardan pada sumbu penggerak
    parts.push(
      path(
        'diff-neck',
        [
          `M ${centerX - 6} ${diffY - 22}`,
          `L ${centerX + 6} ${diffY - 22}`,
          `L ${centerX + 10} ${diffY - 12}`,
          `L ${centerX - 10} ${diffY - 12}`,
          'Z',
        ].join(' '),
        { fill: WHITE, strokeWidth: 1.4 },
      ),
    );
    parts.push(
      path('diff-pumpkin', buildDiffPumpkinPath(centerX, diffY), { fill: WHITE, strokeWidth: 1.8 }),
    );
    parts.push(circle('diff-cover', centerX, diffY, 8, { fill: 'none', strokeWidth: 1 }));
    parts.push(path('diff-cross', buildCrossMarkPath(centerX, diffY, 4), { strokeWidth: 0.9 }));
  }

  return parts;
}

/** Kabin tampak atas: digambar di atas ban depan sehingga ban terlihat menyembul. */
function buildCabParts(layout: ChassisLayout): FrameArtElement[] {
  const cab = layout.cab;
  const { x, y, width, height } = cab;

  const parts: FrameArtElement[] = [
    // Lubang palka atap (menonjol di garis depan)
    rect('cab-hatch', x + width / 2 - 34, y, 68, 15, { strokeWidth: 1.7, cornerRadius: 6 }),
    line('cab-hatch-line', x + width / 2 - 26, y + 7.5, x + width / 2 + 26, y + 7.5, {
      strokeWidth: 0.8,
      opacity: 0.7,
    }),

    // Bodi kabin utama
    rect('cab-body', x, y + 7, width, height - 7, { strokeWidth: 2.4, cornerRadius: 26 }),
    rect('cab-body-inner', x + 10, y + 17, width - 20, height - 27, {
      fill: 'none',
      strokeWidth: 1,
      cornerRadius: 20,
      opacity: 0.9,
    }),
    line('cab-front-line', x + 30, y + 36, x + width - 30, y + 36, {
      strokeWidth: 1,
      opacity: 0.85,
    }),

    // Panel besar (area logo/NOPOL pada referensi — sengaja dikosongkan)
    rect('cab-panel', x + 24, y + 50, width - 48, height - 82, {
      strokeWidth: 1.7,
      cornerRadius: 10,
    }),

    // Kait kecil di sudut depan
    path('cab-hook-l', `M ${x + 26} ${y + 9} L ${x + 16} ${y + 3} L ${x + 30} ${y + 3}`, {
      strokeWidth: 1.3,
    }),
    path(
      'cab-hook-r',
      `M ${x + width - 26} ${y + 9} L ${x + width - 16} ${y + 3} L ${x + width - 30} ${y + 3}`,
      { strokeWidth: 1.3 },
    ),

    // Spion kiri/kanan
    path('mirror-arm-l', buildMirrorArmPath(cab, 'left'), { strokeWidth: 1.5 }),
    path('mirror-arm-r', buildMirrorArmPath(cab, 'right'), { strokeWidth: 1.5 }),
  ];

  buildCabMirrorRects(cab).forEach((m, i) => {
    parts.push(rect(`mirror-${i}`, m.x, m.y, m.w, m.h, { strokeWidth: 1.4, cornerRadius: 2 }));
  });

  // Pegangan samping bawah kabin
  parts.push(
    rect('handle-l', x - 5, y + height - 62, 6, 26, { strokeWidth: 1.3, cornerRadius: 3 }),
  );
  parts.push(
    rect('handle-r', x + width - 1, y + height - 62, 6, 26, { strokeWidth: 1.3, cornerRadius: 3 }),
  );

  return parts;
}

export function buildFrameArt(layout: ChassisLayout): FrameArt {
  const baseLayers: FrameArtLayer[] = [
    { id: 'axles', parts: buildAxleParts(layout) },
    { id: 'frame', parts: buildFrameParts(layout) },
    { id: 'drivetrain', parts: buildDrivetrainParts(layout) },
  ];

  const overlayLayers: FrameArtLayer[] = [{ id: 'cab', parts: buildCabParts(layout) }];

  return { baseLayers, overlayLayers, axleNumbers: [] };
}
