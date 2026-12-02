export interface TireChecklistItem {
  id: number;
  item_code: string;
  axle_position: number;
  tire_position: string;
  component: string;
  description: string | null;
  is_critical: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TireChecklistItemQuery {
  q?: string;
  tire_position?: string;
  component?: string;
  is_critical?: boolean;
  show_inactive?: boolean;
}

export interface CreateTireChecklistItem {
  tire_position: string;
  component: string;
  description?: string;
  is_critical?: boolean;
}

export interface UpdateTireChecklistItem {
  tire_position?: string;
  component?: string;
  description?: string;
  is_critical?: boolean;
}

/** Item shape returned by GET /grouped — for Tire Visual Check forms. */
export interface TireChecklistGroupedItem {
  item_code: string;
  component: string;
  description: string | null;
  is_critical: boolean;
  axle_position: number;
}

export type TireChecklistGrouped = Record<string, TireChecklistGroupedItem[]>;
