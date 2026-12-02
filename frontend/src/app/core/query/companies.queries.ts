import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { CompaniesService } from '../services/settings/companies.service';
import { parseRouteId } from '../utils/id.util';

const REFERENCE_LIST_PARAMS = { page: 1, per_page: 100 } as const;

export function injectCompaniesListQuery() {
  const companiesService = inject(CompaniesService);

  return injectQuery(() => ({
    queryKey: [...queryKeys.companies.all, 'list'] as const,
    queryFn: toQueryFn(companiesService.list(REFERENCE_LIST_PARAMS)),
  }));
}

export function injectCompanyDetailQuery(id: () => number | string | undefined) {
  const companiesService = inject(CompaniesService);

  return injectQuery(() => {
    const companyId = parseRouteId(id());
    return {
      queryKey: queryKeys.companies.detail(companyId ?? 0),
      queryFn: toQueryFn(companiesService.get(companyId!)),
      enabled: companyId !== undefined,
    };
  });
}
