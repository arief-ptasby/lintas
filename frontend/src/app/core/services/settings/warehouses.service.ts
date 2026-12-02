import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import { PaginatedResult } from '../../models/shared/pagination.model';
import {
  CreateWarehouse,
  UpdateWarehouse,
  Warehouse,
  WarehouseDetail,
} from '../../models/warehouses/warehouse.model';

export interface WarehouseQuery {
  page?: number;
  per_page?: number;
  q?: string;
  regional_id?: number;
  terminal_id?: number;
}

@Injectable({ providedIn: 'root' })
export class WarehousesService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'settings/warehouses';

  get(id: number) {
    return this.http.get<WarehouseDetail>(`${this.base}/${id}`);
  }

  list(query: WarehouseQuery = {}) {
    return this.http.get<PaginatedResult<Warehouse>>(this.base, query);
  }

  create(data: CreateWarehouse) {
    return this.http.post<Warehouse>(this.base, data);
  }

  update(id: number, data: UpdateWarehouse) {
    return this.http.patch<Warehouse>(`${this.base}/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete<{ msg: string }>(`${this.base}/${id}`);
  }
}
