import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { PermissionsService } from '../services/user-management/permissions.service';

export function injectPermissionTreeQuery() {
  const permissionsService = inject(PermissionsService);

  return injectQuery(() => ({
    queryKey: queryKeys.permissions.tree(),
    queryFn: toQueryFn(permissionsService.getTree()),
  }));
}
