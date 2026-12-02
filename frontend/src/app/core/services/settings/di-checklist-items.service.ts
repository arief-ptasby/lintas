import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import {
  CreateDiChecklistItem,
  DiChecklistGrouped,
  DiChecklistItem,
  DiChecklistItemQuery,
  UpdateDiChecklistItem,
} from '../../models/di-checklist-items/di-checklist-item.model';

@Injectable({ providedIn: 'root' })
export class DiChecklistItemsService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'settings/di-checklist-items';

  get(id: number) {
    return this.http.get<DiChecklistItem>(`${this.base}/${id}`);
  }

  list(query: DiChecklistItemQuery = {}) {
    return this.http.get<DiChecklistItem[]>(this.base, query);
  }

  listGrouped() {
    return this.http.get<DiChecklistGrouped>(`${this.base}/grouped`);
  }

  listCriticalIds() {
    return this.http.get<string[]>(`${this.base}/critical-ids`);
  }

  create(data: CreateDiChecklistItem) {
    return this.http.post<DiChecklistItem>(this.base, data);
  }

  update(id: number, data: UpdateDiChecklistItem) {
    return this.http.patch<DiChecklistItem>(`${this.base}/${id}`, data);
  }

  restore(id: number) {
    return this.http.patch<DiChecklistItem>(`${this.base}/${id}/restore`, {});
  }

  delete(id: number) {
    return this.http.delete<{ msg: string }>(`${this.base}/${id}`);
  }
}
