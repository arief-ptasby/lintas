export interface TireSize {
  id: number;
  size_code: string;
  dimension: string;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TireSizeQuery {
  page?: number;
  per_page?: number;
  q?: string;
  show_inactive?: boolean;
}

export interface CreateTireSize {
  dimension: string;
  notes?: string;
  is_active?: boolean;
}

export type UpdateTireSize = Partial<CreateTireSize>;
