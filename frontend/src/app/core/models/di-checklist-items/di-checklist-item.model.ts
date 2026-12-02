export interface DiChecklistItemCategoryRef {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
}

export interface DiChecklistItem {
  id: number;
  item_code: string;
  category_id: number;
  category: DiChecklistItemCategoryRef;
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
  category_id?: number;
  group_type?: string;
  is_critical?: boolean;
  show_inactive?: boolean;
}

export interface CreateDiChecklistItem {
  category_id: number;
  name: string;
  description?: string;
  group_type?: string;
  is_critical?: boolean;
}

export interface UpdateDiChecklistItem {
  category_id?: number;
  name?: string;
  description?: string;
  group_type?: string;
  is_critical?: boolean;
  sort_order?: number;
}

export interface DiChecklistGroupedItem {
  item_code: string;
  name: string;
  description: string | null;
  group_type: string | null;
  is_critical: boolean;
  sort_order: number;
}

export interface DiChecklistGroupedCategory {
  id: number;
  code: string;
  name: string;
  sort_order: number;
  items: DiChecklistGroupedItem[];
}

export interface DiChecklistGrouped {
  categories: DiChecklistGroupedCategory[];
  /** Legacy map keyed by category display name — for existing DI form consumers. */
  by_category_name: Record<string, DiChecklistGroupedItem[]>;
}