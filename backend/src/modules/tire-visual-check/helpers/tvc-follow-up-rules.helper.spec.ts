import {
  computeFollowUpRules,
  computeTvcFollowUpAggregate,
  extractKurangComponents,
  isVulkanisirEligible,
} from './tvc-follow-up-rules.helper';

describe('tvc-follow-up-rules.helper', () => {
  const eligibleBan = {
    actual_rtd_mm: 8,
    retread_count: 0,
    condition: 'Baru',
  };

  describe('extractKurangComponents', () => {
    it('extracts only Kurang components', () => {
      const result = extractKurangComponents({
        Sidewall: { status: 'Baik', is_kritis: true },
        Tread: { status: 'Kurang', is_kritis: true, catatan: 'aus' },
        'Valve Cap': { status: 'Kurang', is_kritis: false },
      });
      expect(result).toHaveLength(2);
      expect(result.map((c) => c.component).sort()).toEqual(['Tread', 'Valve Cap']);
    });
  });

  describe('isVulkanisirEligible', () => {
    it('returns true for Tread-only with good RTD', () => {
      expect(
        isVulkanisirEligible([{ component: 'Tread', is_critical: true }], eligibleBan),
      ).toBe(true);
    });

    it('returns false when Sidewall also Kurang', () => {
      expect(
        isVulkanisirEligible(
          [
            { component: 'Tread', is_critical: true },
            { component: 'Sidewall', is_critical: true },
          ],
          eligibleBan,
        ),
      ).toBe(false);
    });

    it('returns false when RTD below threshold', () => {
      expect(
        isVulkanisirEligible([{ component: 'Tread', is_critical: true }], {
          ...eligibleBan,
          actual_rtd_mm: 3,
        }),
      ).toBe(false);
    });

    it('returns false when max retread reached', () => {
      expect(
        isVulkanisirEligible([{ component: 'Tread', is_critical: true }], {
          ...eligibleBan,
          retread_count: 2,
        }),
      ).toBe(false);
    });
  });

  describe('computeFollowUpRules', () => {
    it('recommends LEPAS_AFKIR for Sidewall', () => {
      const result = computeFollowUpRules(
        [{ component: 'Sidewall', is_critical: true, catatan: 'sobek' }],
        eligibleBan,
      );
      expect(result?.recommended_action).toBe('LEPAS_AFKIR');
      expect(result?.allowed_actions).not.toContain('VULKANISIR');
      expect(result?.severity).toBe('critical');
    });

    it('recommends VULKANISIR for eligible Tread', () => {
      const result = computeFollowUpRules(
        [{ component: 'Tread', is_critical: true }],
        eligibleBan,
      );
      expect(result?.recommended_action).toBe('VULKANISIR');
      expect(result?.allowed_actions).toContain('VULKANISIR');
      expect(result?.vulcanisir_eligible).toBe(true);
    });

    it('falls back to LEPAS_AFKIR for Tread when not vulk-eligible', () => {
      const result = computeFollowUpRules(
        [{ component: 'Tread', is_critical: true }],
        { actual_rtd_mm: 2, retread_count: 0, condition: 'Baru' },
      );
      expect(result?.vulcanisir_eligible).toBe(false);
      expect(result?.allowed_actions).not.toContain('VULKANISIR');
      expect(result?.recommended_action).toBe('LEPAS_AFKIR');
    });

    it('blocks VULKANISIR when Sidewall + Tread both Kurang', () => {
      const result = computeFollowUpRules(
        [
          { component: 'Tread', is_critical: true },
          { component: 'Sidewall', is_critical: true },
        ],
        eligibleBan,
      );
      expect(result?.allowed_actions).not.toContain('VULKANISIR');
      expect(result?.recommended_action).toBe('LEPAS_AFKIR');
    });

    it('recommends MONITOR for Valve Cap non-critical', () => {
      const result = computeFollowUpRules(
        [{ component: 'Valve Cap', is_critical: false }],
        eligibleBan,
      );
      expect(result?.severity).toBe('non_critical');
      expect(result?.recommended_action).toBe('MONITOR');
      expect(result?.allowed_actions).toEqual(
        expect.arrayContaining(['PERBAIKAN_DI_TEMPAT', 'MONITOR']),
      );
    });

    it('recommends PERBAIKAN_DI_TEMPAT for Tire Pressure', () => {
      const result = computeFollowUpRules(
        [{ component: 'Tire Pressure', is_critical: true }],
        eligibleBan,
      );
      expect(result?.recommended_action).toBe('PERBAIKAN_DI_TEMPAT');
    });

    it('unions actions for multiple components', () => {
      const result = computeFollowUpRules(
        [
          { component: 'Lug Nut', is_critical: true },
          { component: 'Valve Cap', is_critical: false },
        ],
        eligibleBan,
      );
      expect(result?.allowed_actions).toEqual(
        expect.arrayContaining(['PERBAIKAN_DI_TEMPAT', 'LEPAS_GUDANG', 'MONITOR']),
      );
      expect(result?.severity).toBe('critical');
    });

    it('returns null for empty kurang list', () => {
      expect(computeFollowUpRules([], eligibleBan)).toBeNull();
    });
  });

  describe('computeTvcFollowUpAggregate', () => {
    it('returns null status when no items', () => {
      expect(computeTvcFollowUpAggregate([])).toEqual({
        follow_up_status: null,
        follow_up_open_count: 0,
      });
    });

    it('returns CLOSED when all critical DONE', () => {
      expect(
        computeTvcFollowUpAggregate([
          { severity: 'critical', status: 'DONE' },
          { severity: 'non_critical', status: 'OPEN' },
        ]),
      ).toEqual({ follow_up_status: 'CLOSED', follow_up_open_count: 1 });
    });

    it('returns PARTIAL when some critical done', () => {
      expect(
        computeTvcFollowUpAggregate([
          { severity: 'critical', status: 'DONE' },
          { severity: 'critical', status: 'OPEN' },
        ]),
      ).toEqual({ follow_up_status: 'PARTIAL', follow_up_open_count: 1 });
    });

    it('returns OPEN when all critical open', () => {
      expect(
        computeTvcFollowUpAggregate([{ severity: 'critical', status: 'OPEN' }]),
      ).toEqual({ follow_up_status: 'OPEN', follow_up_open_count: 1 });
    });
  });
});
