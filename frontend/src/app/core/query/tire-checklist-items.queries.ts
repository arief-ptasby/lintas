import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { TireChecklistItemQuery } from '../models/tire-checklist-items/tire-checklist-item.model';
import { TireChecklistItemsService } from '../services/settings/tire-checklist-items.service';

export function injectTireChecklistItemsListQuery(filters: () => TireChecklistItemQuery) {
  const service = inject(TireChecklistItemsService);

  return injectQuery(() => ({
    queryKey: queryKeys.tireChecklistItems.list(filters() as Record<string, unknown>),
    queryFn: toQueryFn(service.list(filters())),
  }));
}

/** Grouped active items for Tire Visual Check forms (P3). */
export function injectTireChecklistItemsGroupedQuery() {
  const service = inject(TireChecklistItemsService);

  return injectQuery(() => ({
    queryKey: queryKeys.tireChecklistItems.grouped(),
    queryFn: toQueryFn(service.listGrouped()),
  }));
}
