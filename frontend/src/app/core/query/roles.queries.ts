import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { RolesService } from '../services/user-management/roles.service';
import { parseRouteId } from '../utils/id.util';

const REFERENCE_LIST_PARAMS = { page: 1, per_page: 100 } as const;

export function injectRolesListQuery() {
  const rolesService = inject(RolesService);

  return injectQuery(() => ({
    queryKey: queryKeys.roles.list(),
    queryFn: toQueryFn(rolesService.list(REFERENCE_LIST_PARAMS)),
  }));
}

export function injectRoleDetailQuery(id: () => number | string | null | undefined) {
  const rolesService = inject(RolesService);

  return injectQuery(() => {
    const roleId = parseRouteId(id() ?? undefined);
    return {
      queryKey: queryKeys.roles.detail(roleId ?? 0),
      queryFn: toQueryFn(rolesService.getById(roleId!)),
      enabled: roleId !== undefined,
    };
  });
}
