export type DashboardAlertSeverity = 'error' | 'warning' | 'default';
export type DashboardPendingSeverity = 'error' | 'warning' | 'processing' | 'default';

export interface DashboardStats {
  total_armada: number;
  ban_terpasang: number;
  stock_gudang: number;
  ban_afkir: number;
}

export interface DashboardBanStatusItem {
  status: string;
  count: number;
}

export interface DashboardInspectionTrendItem {
  date: string;
  tvc_count: number;
}

export interface DashboardRegionalPerformanceItem {
  regional_id: number;
  code: string;
  name: string;
  active_fleet: number;
}

export interface DashboardPendingAction {
  key: string;
  label: string;
  count: number;
  severity: DashboardPendingSeverity;
  icon: string;
}

export interface DashboardAlert {
  severity: DashboardAlertSeverity;
  title: string;
  description: string;
  occurred_at: string;
}

export interface DashboardRecentInspection {
  id: number;
  mt_number: string;
  company: string | null;
  terminal: string | null;
  status: string;
  inspected_at: string;
}

export interface DashboardCriticalFleet {
  rank: number;
  mt_number: string;
  min_tread_mm: number;
  severity: DashboardAlertSeverity;
}

export interface DashboardPipelineItem {
  key: string;
  label: string;
  value: string | number;
  percent: number;
  icon: string;
}

export interface DashboardSummary {
  stats: DashboardStats;
  ban_status: DashboardBanStatusItem[];
  inspection_trend: DashboardInspectionTrendItem[];
  regional_performance: DashboardRegionalPerformanceItem[];
  pending_actions: DashboardPendingAction[];
  alerts: DashboardAlert[];
  recent_inspections: DashboardRecentInspection[];
  critical_fleets: DashboardCriticalFleet[];
  pipeline: DashboardPipelineItem[];
}

export interface FleetStatCard {
  label: string;
  value: string | number;
  icon: string;
  colorKey: 'armada' | 'ban' | 'gudang' | 'afkir';
}
