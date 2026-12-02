import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import {
  AddAxlePosition,
  Axle,
  AxleDetail,
  CreateAxle,
  UpdateAxle,
} from '../../models/axles/axle.model';
import { PaginatedResult } from '../../models/shared/pagination.model';

export interface AxleQuery {
  page?: number;
  per_page?: number;
  q?: string;
}

@Injectable({ providedIn: 'root' })
export class AxlesService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'settings/axles';

  get(id: number) {
    return this.http.get<AxleDetail>(`${this.base}/${id}`);
  }

  list(query: AxleQuery = {}) {
    return this.http.get<PaginatedResult<Axle>>(this.base, query);
  }

  create(data: CreateAxle) {
    return this.http.post<Axle>(this.base, data);
  }

  update(id: number, data: UpdateAxle) {
    return this.http.patch<Axle>(`${this.base}/${id}`, data);
  }

  addPosition(id: number, data: AddAxlePosition) {
    return this.http.post<Axle>(`${this.base}/${id}/positions`, data);
  }

  removePosition(id: number, name: string) {
    return this.http.delete<Axle>(`${this.base}/${id}/positions/${encodeURIComponent(name)}`);
  }

  delete(id: number) {
    return this.http.delete<{ msg: string }>(`${this.base}/${id}`);
  }
}
