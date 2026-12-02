import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import {
  CreateInventoryBan,
  InventoryBan,
  InventoryBanDetail,
  InventoryBanQuery,
  UpdateInventoryBan,
} from '../../models/inventory-bans/inventory-ban.model';
import { PaginatedResult } from '../../models/shared/pagination.model';

@Injectable({ providedIn: 'root' })
export class InventoryBansService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'inventory-bans';

  get(id: number) {
    return this.http.get<InventoryBanDetail>(`${this.base}/${id}`);
  }

  list(query: InventoryBanQuery = {}) {
    return this.http.get<PaginatedResult<InventoryBan>>(this.base, query);
  }

  create(data: CreateInventoryBan) {
    return this.http.post<InventoryBan>(this.base, data);
  }

  update(id: number, data: UpdateInventoryBan) {
    return this.http.patch<InventoryBan>(`${this.base}/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete<{ msg: string }>(`${this.base}/${id}`);
  }
}
