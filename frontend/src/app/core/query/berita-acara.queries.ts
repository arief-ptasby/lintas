import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { BeritaAcaraService } from '../services/berita-acara/berita-acara.service';
import { parseRouteId } from '../utils/id.util';

export function injectBeritaAcaraDetailQuery(id: () => number | string | undefined) {
  const service = inject(BeritaAcaraService);

  return injectQuery(() => {
    const baId = parseRouteId(id());
    return {
      queryKey: queryKeys.beritaAcaras.detail(baId ?? 0),
      queryFn: toQueryFn(service.get(baId!)),
      enabled: baId !== undefined,
    };
  });
}
