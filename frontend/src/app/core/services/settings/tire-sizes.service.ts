import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import { PaginatedResult } from '../../models/shared/pagination.model';
import {
  CreateTireSize,
  TireSize,
  TireSizeQuery,
  UpdateTireSize,
} from '../../models/tire-sizes/tire-size.model';

@Injectable({ providedIn: 'root' })
export class TireSizesService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'settings/tire-sizes';

  get(id: number) {
    return this.http.get<TireSize>(`${this.base}/${id}`);
  }

  list(query: TireSizeQuery = {}) {
    // #region agent log
    fetch('http://127.0.0.1:7852/ingest/0691cd5c-c3b6-4c14-b1a4-7990a6e3fee3', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '70fe27' },
      body: JSON.stringify({
        sessionId: '70fe27',
        location: 'tire-sizes.service.ts:list',
        message: 'TireSizesService.list called',
        data: { query, perPage: query.per_page },
        timestamp: Date.now(),
        hypothesisId: 'A',
      }),
    }).catch(() => {});
    // #endregion
    return this.http.get<PaginatedResult<TireSize>>(this.base, query);
  }

  create(data: CreateTireSize) {
    return this.http.post<TireSize>(this.base, data);
  }

  update(id: number, data: UpdateTireSize) {
    return this.http.patch<TireSize>(`${this.base}/${id}`, data);
  }

  restore(id: number) {
    return this.http.patch<TireSize>(`${this.base}/${id}/restore`, {});
  }

  delete(id: number) {
    return this.http.delete<{ msg: string }>(`${this.base}/${id}`);
  }
}
