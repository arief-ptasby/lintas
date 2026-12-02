export interface DiChecklistCategory {
  id: number;
  code: string;
  name: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  active_item_count?: number;
  created_at: string;
  updated_at: string;
}

export interface DiChecklistCategoryQuery {
  q?: string;
  show_inactive?: boolean;
}

export interface CreateDiChecklistCategory {
  name: string;
  description?: string;
  sort_order?: number;
}

export interface UpdateDiChecklistCategory {
  name?: string;
  description?: string;
  sort_order?: number;
}