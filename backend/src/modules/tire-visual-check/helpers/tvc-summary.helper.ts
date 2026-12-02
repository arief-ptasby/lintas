import { TVC_COMPONENTS } from '../dto/tire-visual-check.dto';

export type ComponentInput = {
  status: string;
  catatan?: string | null;
  is_kritis?: boolean;
  jumlah_baut?: number | null;
  nilai_mm?: number | null;
  nilai_psi?: number | null;
};

export type PositionSummary = {
  ok: number;
  kurang_kritis: number;
  kurang_non_kritis: number;
};

export type PersistedComponent = ComponentInput & {
  status: string;
  catatan: string | null;
  is_kritis: boolean;
  jumlah_baut?: number | null;
  nilai_mm?: number | null;
  nilai_psi?: number | null;
};

export function computeSummary(
  komponen: Record<string, ComponentInput>,
  kritisMap: Record<string, boolean>,
): PositionSummary {
  const summary: PositionSummary = { ok: 0, kurang_kritis: 0, kurang_non_kritis: 0 };

  for (const [name, item] of Object.entries(komponen)) {
    if (!item?.status || item.status === 'Tidak Tercatat') continue;
    if (item.status === 'Baik') {
      summary.ok += 1;
      continue;
    }
    if (item.status === 'Kurang') {
      const isCritical = kritisMap[name] === true;
      if (isCritical) summary.kurang_kritis += 1;
      else summary.kurang_non_kritis += 1;
    }
  }

  return summary;
}

export function computeStatusAkhir(
  details: Record<string, { summary: PositionSummary }>,
): 'GO' | 'NO GO' {
  for (const detail of Object.values(details)) {
    if (detail.summary.kurang_kritis > 0) return 'NO GO';
  }
  return 'GO';
}

export function worstVisualCondition(summary: PositionSummary): 'Baik' | 'Kurang' | 'Kurang Kritis' {
  if (summary.kurang_kritis > 0) return 'Kurang Kritis';
  if (summary.kurang_non_kritis > 0) return 'Kurang';
  return 'Baik';
}

export function enrichKomponen(
  komponen: Record<string, ComponentInput>,
  kritisMap: Record<string, boolean>,
  rtd: number | null | undefined,
  psi: number | null | undefined,
): Record<string, PersistedComponent> {
  const result: Record<string, PersistedComponent> = {};

  for (const name of TVC_COMPONENTS) {
    const raw = komponen[name];
    if (!raw) continue;

    const entry: PersistedComponent = {
      status: raw.status,
      catatan: raw.catatan ?? null,
      is_kritis: kritisMap[name] === true,
    };

    if (name === 'Lug Nut') {
      entry.jumlah_baut = raw.jumlah_baut ?? null;
    }
    if (name === 'Shoulder' || name === 'Sidewall') {
      entry.nilai_mm = raw.nilai_mm ?? null;
    }
    if (name === 'Tread') {
      entry.nilai_mm = rtd ?? raw.nilai_mm ?? null;
    }
    if (name === 'Tire Pressure') {
      entry.nilai_psi = psi ?? raw.nilai_psi ?? null;
    }

    result[name] = entry;
  }

  return result;
}

export function generateLogId(now = new Date()): string {
  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  const stamp =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const suffix = randomHex(4).toUpperCase();
  return `TVC-${stamp}-${suffix}`;
}

function randomHex(bytes: number): string {
  let out = '';
  for (let i = 0; i < bytes; i++) {
    out += Math.floor(Math.random() * 256)
      .toString(16)
      .padStart(2, '0');
  }
  return out;
}

export function assertAllComponentsPresent(komponen: Record<string, ComponentInput>): string[] {
  const missing: string[] = [];
  for (const name of TVC_COMPONENTS) {
    const status = komponen[name]?.status;
    if (status !== 'Baik' && status !== 'Kurang') {
      missing.push(name);
    }
  }
  return missing;
}
