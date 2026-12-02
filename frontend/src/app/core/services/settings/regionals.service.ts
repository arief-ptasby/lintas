import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import {
  CreateRegional,
  Regional,
  RegionalDetail,
  UpdateRegional,
} from '../../models/regionals/regional.model';
import { PaginatedResult } from '../../models/shared/pagination.model';

@Injectable({ providedIn: 'root' })
export class RegionalsService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'settings/regionals';

  get(id: number) {
    return this.http.get<RegionalDetail>(`${this.base}/${id}`);
  }

  list(params: { page?: number; per_page?: number; q?: string } = {}) {
    return this.http.get<PaginatedResult<Regional>>(this.base, params);
  }

  create(data: CreateRegional) {
    return this.http.post<Regional>(this.base, data);
  }

  update(id: number, data: UpdateRegional) {
    return this.http.patch<Regional>(`${this.base}/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete<{ msg: string }>(`${this.base}/${id}`);
  }
}
