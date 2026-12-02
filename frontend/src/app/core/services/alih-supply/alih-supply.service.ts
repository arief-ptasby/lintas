import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import {
  ApproveAlihSupply,
  AlihSupply,
  AlihSupplyDetail,
  AlihSupplyEligibleVehicle,
  AlihSupplyQuery,
  CancelAlihSupply,
  CreateAlihSupplyPayload,
  FinishAlihSupply,
  RejectAlihSupply,
} from '../../models/alih-supply/alih-supply.model';
import { PaginatedResult } from '../../models/shared/pagination.model';

@Injectable({ providedIn: 'root' })
export class AlihSupplyService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'alih-supply';

  get(id: number) {
    return this.http.get<AlihSupplyDetail>(`${this.base}/${id}`);
  }

  list(query: AlihSupplyQuery = {}) {
    return this.http.get<PaginatedResult<AlihSupply>>(this.base, query);
  }

  listEligibleVehicles(query: AlihSupplyQuery = {}) {
    return this.http.get<{ data: AlihSupplyEligibleVehicle[] }>(`${this.base}/vehicles-eligible`, {
      ...query,
      per_page: query.per_page ?? 500,
    });
  }

  create(payload: CreateAlihSupplyPayload) {
    return this.http.post<AlihSupplyDetail>(this.base, payload);
  }

  approve(id: number, data: ApproveAlihSupply = {}) {
    return this.http.post<AlihSupplyDetail>(`${this.base}/${id}/approve`, data);
  }

  reject(id: number, data: RejectAlihSupply) {
    return this.http.post<AlihSupplyDetail>(`${this.base}/${id}/reject`, data);
  }

  cancel(id: number, data: CancelAlihSupply = {}) {
    return this.http.post<AlihSupplyDetail>(`${this.base}/${id}/cancel`, data);
  }

  finish(id: number, data: FinishAlihSupply = {}) {
    return this.http.post<AlihSupplyDetail>(`${this.base}/${id}/finish`, data);
  }
}
