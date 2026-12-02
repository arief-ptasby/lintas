export interface DiChecklistItem {
  id: number;
  item_code: string;
  category: string;
  name: string;
  description: string | null;
  group_type: string | null;
  is_critical: boolean;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DiChecklistItemQuery {
  q?: string;
  group_type?: string;
  is_critical?: boolean;
  show_inactive?: boolean;
}

export interface CreateDiChecklistItem {
  category: string;
  name: string;
  description?: string;
  group_type?: string;
  is_critical?: boolean;
}

export interface UpdateDiChecklistItem {
  category?: string;
  name?: string;
  description?: string;
  group_type?: string;
  is_critical?: boolean;
  sort_order?: number;
}

/** Item shape returned by GET /grouped — for Daily Inspection forms. */
export interface DiChecklistGroupedItem {
  item_code: string;
  name: string;
  description: string | null;
  group_type: string | null;
  is_critical: boolean;
  sort_order: number;
}

export type DiChecklistGrouped = Record<string, DiChecklistGroupedItem[]>;
