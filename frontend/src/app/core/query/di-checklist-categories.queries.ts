import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { DiChecklistCategoryQuery } from '../models/di-checklist-categories/di-checklist-category.model';
import { DiChecklistCategoriesService } from '../services/settings/di-checklist-categories.service';
import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';

export function injectDiChecklistCategoriesListQuery(filters: () => DiChecklistCategoryQuery) {
  const service = inject(DiChecklistCategoriesService);

  return injectQuery(() => ({
    queryKey: queryKeys.diChecklistCategories.list(filters() as Record<string, unknown>),
    queryFn: toQueryFn(service.list(filters())),
  }));
}