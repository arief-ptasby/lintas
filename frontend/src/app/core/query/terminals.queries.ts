import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { TerminalsService } from '../services/settings/terminals.service';
import { parseRouteId } from '../utils/id.util';

const REFERENCE_LIST_PARAMS = { page: 1, per_page: 100 } as const;

export function injectAllTerminalsListQuery() {
  const terminalsService = inject(TerminalsService);

  return injectQuery(() => ({
    queryKey: [...queryKeys.terminals.all, 'list', 'all'] as const,
    queryFn: toQueryFn(terminalsService.list({ ...REFERENCE_LIST_PARAMS })),
  }));
}

export function injectTerminalsListQuery(regionalId: () => number | undefined) {
  const terminalsService = inject(TerminalsService);

  return injectQuery(() => {
    const id = regionalId();
    return {
      queryKey: queryKeys.terminals.list(id),
      queryFn: toQueryFn(
        terminalsService.list({
          regional_id: id,
          ...REFERENCE_LIST_PARAMS,
        }),
      ),
      enabled: id !== undefined,
    };
  });
}

export function injectTerminalDetailQuery(id: () => number | string | undefined) {
  const terminalsService = inject(TerminalsService);

  return injectQuery(() => {
    const terminalId = parseRouteId(id());
    return {
      queryKey: queryKeys.terminals.detail(terminalId ?? 0),
      queryFn: toQueryFn(terminalsService.get(terminalId!)),
      enabled: terminalId !== undefined,
    };
  });
}
