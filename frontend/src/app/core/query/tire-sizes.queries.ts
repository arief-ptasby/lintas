import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { TireSizeQuery } from '../models/tire-sizes/tire-size.model';
import { TireSizesService } from '../services/settings/tire-sizes.service';

export function injectTireSizesListQuery(filters: () => TireSizeQuery) {
  const service = inject(TireSizesService);

  return injectQuery(() => ({
    queryKey: queryKeys.tireSizes.list(filters() as Record<string, unknown>),
    queryFn: toQueryFn(service.list(filters())),
  }));
}
