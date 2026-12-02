import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import { PaginatedResult } from '../../models/shared/pagination.model';
import {
  CancelVulkanisir,
  CreateVulkanisirPayload,
  FinishVulkanisir,
  UpdateVulkanisirPayload,
  Vulkanisir,
  VulkanisirDetail,
  VulkanisirEligibleBan,
  VulkanisirQuery,
} from '../../models/vulkanisir/vulkanisir.model';

@Injectable({ providedIn: 'root' })
export class VulkanisirService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'vulkanisir';

  get(id: number) {
    return this.http.get<VulkanisirDetail>(`${this.base}/${id}`);
  }

  list(query: VulkanisirQuery = {}) {
    return this.http.get<PaginatedResult<Vulkanisir>>(this.base, query);
  }

  listEligibleBans(query: VulkanisirQuery = {}) {
    return this.http.get<{ data: VulkanisirEligibleBan[] }>(`${this.base}/bans-eligible`, {
      ...query,
      per_page: query.per_page ?? 500,
    });
  }

  create(payload: CreateVulkanisirPayload) {
    return this.http.post<VulkanisirDetail>(this.base, payload);
  }

  update(id: number, payload: UpdateVulkanisirPayload) {
    return this.http.put<VulkanisirDetail>(`${this.base}/${id}`, payload);
  }

  finish(id: number, data: FinishVulkanisir) {
    return this.http.post<VulkanisirDetail>(`${this.base}/${id}/finish`, data);
  }

  cancel(id: number, data: CancelVulkanisir = {}) {
    return this.http.post<VulkanisirDetail>(`${this.base}/${id}/cancel`, data);
  }
}
