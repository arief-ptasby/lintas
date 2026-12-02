import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { DiChecklistItemQuery } from '../models/di-checklist-items/di-checklist-item.model';
import { DiChecklistItemsService } from '../services/settings/di-checklist-items.service';

export function injectDiChecklistItemsListQuery(filters: () => DiChecklistItemQuery) {
  const service = inject(DiChecklistItemsService);

  return injectQuery(() => ({
    queryKey: queryKeys.diChecklistItems.list(filters() as Record<string, unknown>),
    queryFn: toQueryFn(service.list(filters())),
  }));
}

/** Grouped active items for Daily Inspection forms (P3). */
export function injectDiChecklistItemsGroupedQuery() {
  const service = inject(DiChecklistItemsService);

  return injectQuery(() => ({
    queryKey: queryKeys.diChecklistItems.grouped(),
    queryFn: toQueryFn(service.listGrouped()),
  }));
}

/** Critical item codes for GO/NO GO logic in Daily Inspection (P3). */
export function injectDiChecklistCriticalIdsQuery() {
  const service = inject(DiChecklistItemsService);

  return injectQuery(() => ({
    queryKey: queryKeys.diChecklistItems.criticalIds(),
    queryFn: toQueryFn(service.listCriticalIds()),
  }));
}
