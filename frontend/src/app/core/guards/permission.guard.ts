import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn } from '@angular/router';
import { ACLGuardService } from '@delon/acl';

function normalizeAbility(ability: string | string[]): string[] {
  return Array.isArray(ability) ? ability : [ability];
}

/**
 * Route guard using permission slug(s). Wraps ng-alain ACL — ability must be an array internally.
 */
export function permissionGuard(ability: string | string[]): CanActivateFn {
  return (route: ActivatedRouteSnapshot) => {
    const normalized = normalizeAbility(ability);
    const guard = { ability: normalized };

    return inject(ACLGuardService).process({ ...route.data, guard });
  };
}
