export interface PaginatedResult<T> {
  data: T[];
  total: number;
  total_all: number;
  total_filtered: number;
  current_page: number;
  per_page: number;
  last_page: number;
}

export interface PaginationQuery {
  page?: number;
  per_page?: number;
  q?: string;
  sort?: string;
}
