export interface RegionalSummary {
  id: number;
  code: string;
  name: string;
}

export interface TerminalSummary {
  id: number;
  code: string;
  name: string;
  is_active?: boolean;
}

export interface Terminal {
  id: number;
  code: string;
  name: string;
  regional_id: number;
  is_active: boolean;
  regional: RegionalSummary;
  created_at: string;
  updated_at: string;
}

export interface TerminalDetail extends Terminal {
  user_count: number;
  vehicle_count: number;
}

export interface CreateTerminal {
  code: string;
  name: string;
  regional_id: number;
  is_active?: boolean;
}

export type UpdateTerminal = Partial<CreateTerminal>;
