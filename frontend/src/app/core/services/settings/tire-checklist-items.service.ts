import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import {
  CreateTireChecklistItem,
  TireChecklistGrouped,
  TireChecklistItem,
  TireChecklistItemQuery,
  UpdateTireChecklistItem,
} from '../../models/tire-checklist-items/tire-checklist-item.model';

@Injectable({ providedIn: 'root' })
export class TireChecklistItemsService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'settings/tire-checklist-items';

  get(id: number) {
    return this.http.get<TireChecklistItem>(`${this.base}/${id}`);
  }

  list(query: TireChecklistItemQuery = {}) {
    return this.http.get<TireChecklistItem[]>(this.base, query);
  }

  listGrouped() {
    return this.http.get<TireChecklistGrouped>(`${this.base}/grouped`);
  }

  create(data: CreateTireChecklistItem) {
    return this.http.post<TireChecklistItem>(this.base, data);
  }

  update(id: number, data: UpdateTireChecklistItem) {
    return this.http.patch<TireChecklistItem>(`${this.base}/${id}`, data);
  }

  restore(id: number) {
    return this.http.patch<TireChecklistItem>(`${this.base}/${id}/restore`, {});
  }

  delete(id: number) {
    return this.http.delete<{ msg: string }>(`${this.base}/${id}`);
  }
}
