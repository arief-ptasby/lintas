import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { VulkanisirQuery } from '../models/vulkanisir/vulkanisir.model';
import { VulkanisirService } from '../services/vulkanisir/vulkanisir.service';
import { parseRouteId } from '../utils/id.util';

export function injectVulkanisirDetailQuery(id: () => number | string | undefined) {
  const service = inject(VulkanisirService);

  return injectQuery(() => {
    const vulkanisirId = parseRouteId(id());
    return {
      queryKey: queryKeys.vulkanisirs.detail(vulkanisirId ?? 0),
      queryFn: toQueryFn(service.get(vulkanisirId!)),
      enabled: vulkanisirId !== undefined,
    };
  });
}

export function injectVulkanisirEligibleBansQuery(filters: () => VulkanisirQuery = () => ({})) {
  const service = inject(VulkanisirService);

  return injectQuery(() => ({
    queryKey: queryKeys.vulkanisirs.eligibleBans(filters() as Record<string, unknown>),
    queryFn: toQueryFn(service.listEligibleBans(filters())),
  }));
}
