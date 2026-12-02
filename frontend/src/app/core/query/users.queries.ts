import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { UsersService } from '../services/user-management/users.service';
import { parseRouteId } from '../utils/id.util';

export function injectUserDetailQuery(id: () => number | string | undefined) {
  const usersService = inject(UsersService);

  return injectQuery(() => {
    const userId = parseRouteId(id());
    return {
      queryKey: queryKeys.users.detail(userId ?? 0),
      queryFn: toQueryFn(usersService.get(userId!)),
      enabled: userId !== undefined,
    };
  });
}
