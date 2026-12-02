import { describe, expect, it } from 'vitest';
import {
  assertAllComponentsPresent,
  computeStatusAkhir,
  computeSummary,
  generateLogId,
  worstVisualCondition,
} from './tvc-summary.helper';

describe('tvc-summary.helper', () => {
  const kritisMap = {
    Sidewall: true,
    Shoulder: true,
    Tread: true,
    'Valve Core': false,
    'Valve Cap': false,
    'Velg/Rims': true,
    'Lug Nut': true,
    'Tire Pressure': true,
  };

  it('computes GO when no critical Kurang', () => {
    const summary = computeSummary(
      {
        Sidewall: { status: 'Baik' },
        'Valve Core': { status: 'Kurang' },
      },
      kritisMap,
    );
    expect(summary).toEqual({ ok: 1, kurang_kritis: 0, kurang_non_kritis: 1 });
    expect(computeStatusAkhir({ '1R': { summary } })).toBe('GO');
    expect(worstVisualCondition(summary)).toBe('Kurang');
  });

  it('computes NO GO when critical Kurang exists', () => {
    const summary = computeSummary(
      {
        Tread: { status: 'Kurang' },
        Sidewall: { status: 'Baik' },
      },
      kritisMap,
    );
    expect(summary.kurang_kritis).toBe(1);
    expect(computeStatusAkhir({ '1R': { summary } })).toBe('NO GO');
    expect(worstVisualCondition(summary)).toBe('Kurang Kritis');
  });

  it('detects missing components', () => {
    const missing = assertAllComponentsPresent({
      Sidewall: { status: 'Baik' },
    });
    expect(missing.length).toBe(7);
  });

  it('generates TVC log id', () => {
    expect(generateLogId(new Date('2026-07-10T14:30:22'))).toMatch(
      /^TVC-20260710143022-[0-9A-F]{8}$/,
    );
  });
});
