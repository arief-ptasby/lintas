import { MAX_RETREAD } from '../../vulkanisir/helpers/vulkanisir-log-id.helper';

/** Align with dashboard WARNING_TREAD_MM */
export const FOLLOW_UP_MIN_RTD_MM = 4;

export const FOLLOW_UP_ACTIONS = [
  'LEPAS_GUDANG',
  'LEPAS_AFKIR',
  'VULKANISIR',
  'PERBAIKAN_DI_TEMPAT',
  'MONITOR',
] as const;

export type FollowUpAction = (typeof FOLLOW_UP_ACTIONS)[number];

export type FollowUpSeverity = 'critical' | 'non_critical';

export type TriggeringComponent = {
  component: string;
  is_critical: boolean;
  catatan: string | null;
};

export type ComponentKurang = {
  component: string;
  is_critical: boolean;
  catatan?: string | null;
};

export type BanEligibility = {
  actual_rtd_mm: number | null;
  retread_count: number;
  condition: string;
};

/** Priority: lower number = higher priority for recommended_action */
const ACTION_PRIORITY: Record<FollowUpAction, number> = {
  LEPAS_AFKIR: 1,
  VULKANISIR: 2,
  LEPAS_GUDANG: 3,
  PERBAIKAN_DI_TEMPAT: 4,
  MONITOR: 5,
};

const COMPONENT_RULES: Record<
  string,
  { allowed: FollowUpAction[]; recommend: FollowUpAction }
> = {
  Sidewall: { allowed: ['LEPAS_AFKIR', 'LEPAS_GUDANG'], recommend: 'LEPAS_AFKIR' },
  Shoulder: { allowed: ['LEPAS_AFKIR', 'LEPAS_GUDANG'], recommend: 'LEPAS_AFKIR' },
  Tread: {
    allowed: ['VULKANISIR', 'LEPAS_GUDANG', 'LEPAS_AFKIR'],
    recommend: 'VULKANISIR',
  },
  'Velg/Rims': {
    allowed: ['PERBAIKAN_DI_TEMPAT', 'LEPAS_GUDANG', 'LEPAS_AFKIR'],
    recommend: 'PERBAIKAN_DI_TEMPAT',
  },
  'Lug Nut': {
    allowed: ['PERBAIKAN_DI_TEMPAT', 'LEPAS_GUDANG'],
    recommend: 'PERBAIKAN_DI_TEMPAT',
  },
  'Valve Core': {
    allowed: ['PERBAIKAN_DI_TEMPAT', 'MONITOR'],
    recommend: 'PERBAIKAN_DI_TEMPAT',
  },
  'Valve Cap': {
    allowed: ['PERBAIKAN_DI_TEMPAT', 'MONITOR'],
    recommend: 'MONITOR',
  },
  'Tire Pressure': {
    allowed: ['PERBAIKAN_DI_TEMPAT', 'MONITOR'],
    recommend: 'PERBAIKAN_DI_TEMPAT',
  },
};

export type FollowUpRuleResult = {
  severity: FollowUpSeverity;
  triggering_components: TriggeringComponent[];
  allowed_actions: FollowUpAction[];
  recommended_action: FollowUpAction;
  vulcanisir_eligible: boolean;
};

export function isVulkanisirEligible(
  kurangComponents: ComponentKurang[],
  ban: BanEligibility,
): boolean {
  const names = kurangComponents.map((c) => c.component);
  if (!names.includes('Tread')) return false;
  if (names.includes('Sidewall') || names.includes('Shoulder')) return false;
  if (ban.actual_rtd_mm == null || ban.actual_rtd_mm < FOLLOW_UP_MIN_RTD_MM) return false;
  if (ban.retread_count >= MAX_RETREAD) return false;
  if (ban.condition !== 'Baru' && ban.condition !== 'Vulkanisir') return false;
  return true;
}

export function computeFollowUpRules(
  kurangComponents: ComponentKurang[],
  ban: BanEligibility,
): FollowUpRuleResult | null {
  if (kurangComponents.length === 0) return null;

  const triggering_components: TriggeringComponent[] = kurangComponents.map((c) => ({
    component: c.component,
    is_critical: c.is_critical,
    catatan: c.catatan ?? null,
  }));

  const severity: FollowUpSeverity = kurangComponents.some((c) => c.is_critical)
    ? 'critical'
    : 'non_critical';

  const vulcanisir_eligible = isVulkanisirEligible(kurangComponents, ban);

  const allowedSet = new Set<FollowUpAction>();
  const recommendCandidates: FollowUpAction[] = [];

  for (const c of kurangComponents) {
    const rule = COMPONENT_RULES[c.component];
    if (!rule) continue;
    for (const a of rule.allowed) {
      if (a === 'VULKANISIR' && !vulcanisir_eligible) continue;
      allowedSet.add(a);
    }
    let rec = rule.recommend;
    if (rec === 'VULKANISIR' && !vulcanisir_eligible) {
      rec = 'LEPAS_AFKIR';
    }
    if (allowedSet.has(rec) || rule.allowed.includes(rec)) {
      if (rec === 'VULKANISIR' && !vulcanisir_eligible) {
        recommendCandidates.push('LEPAS_AFKIR');
      } else if (rec !== 'VULKANISIR' || vulcanisir_eligible) {
        recommendCandidates.push(rec);
      }
    }
  }

  // Ensure recommended candidates are in allowed set
  const allowed_actions = Array.from(allowedSet).sort(
    (a, b) => ACTION_PRIORITY[a] - ACTION_PRIORITY[b],
  );

  if (allowed_actions.length === 0) {
    // Fallback safety
    allowed_actions.push('LEPAS_GUDANG');
  }

  const validRecs = recommendCandidates.filter((a) => allowed_actions.includes(a));
  const recommended_action =
    validRecs.sort((a, b) => ACTION_PRIORITY[a] - ACTION_PRIORITY[b])[0] ??
    allowed_actions[0];

  return {
    severity,
    triggering_components,
    allowed_actions,
    recommended_action,
    vulcanisir_eligible,
  };
}

export function extractKurangComponents(
  komponen: Record<string, { status?: string; is_kritis?: boolean; catatan?: string | null }>,
): ComponentKurang[] {
  const result: ComponentKurang[] = [];
  for (const [component, item] of Object.entries(komponen ?? {})) {
    if (item?.status === 'Kurang') {
      result.push({
        component,
        is_critical: item.is_kritis === true,
        catatan: item.catatan ?? null,
      });
    }
  }
  return result;
}

export function computeTvcFollowUpAggregate(
  items: Array<{ severity: string; status: string }>,
): { follow_up_status: string | null; follow_up_open_count: number } {
  if (items.length === 0) {
    return { follow_up_status: null, follow_up_open_count: 0 };
  }

  const critical = items.filter((i) => i.severity === 'critical');
  const openCritical = critical.filter((i) => i.status === 'OPEN');
  const doneCritical = critical.filter((i) => i.status === 'DONE');
  const openAll = items.filter((i) => i.status === 'OPEN');

  const follow_up_open_count = openAll.length;

  if (critical.length === 0) {
    // Only non-critical: CLOSED if all done, else OPEN
    return {
      follow_up_status: openAll.length === 0 ? 'CLOSED' : 'OPEN',
      follow_up_open_count,
    };
  }

  if (openCritical.length === 0) {
    return { follow_up_status: 'CLOSED', follow_up_open_count };
  }
  if (doneCritical.length > 0 && openCritical.length > 0) {
    return { follow_up_status: 'PARTIAL', follow_up_open_count };
  }
  return { follow_up_status: 'OPEN', follow_up_open_count };
}
