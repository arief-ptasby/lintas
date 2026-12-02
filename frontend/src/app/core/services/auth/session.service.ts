import { Injectable, inject } from '@angular/core';
import { SettingsService } from '@delon/theme';
import { BehaviorSubject, Observable } from 'rxjs';

import { AppUser } from '../../models/user-management/app-user.model';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly settingsService = inject(SettingsService);

  private readonly userSubject = new BehaviorSubject<AppUser | null>(null);
  private permissionSet = new Set<string>();

  readonly user$: Observable<AppUser | null> = this.userSubject.asObservable();

  get user(): AppUser | null {
    return this.userSubject.value;
  }

  setUser(user: AppUser | null): void {
    if (user) {
      const normalized: AppUser = {
        ...user,
        permissions: [...(user.permissions ?? [])],
      };
      this.buildPermissionSet(normalized);
      this.settingsService.setUser(normalized);
      this.userSubject.next(normalized);
      return;
    }

    this.permissionSet.clear();
    this.settingsService.setUser({});
    this.userSubject.next(null);
  }

  isSuperAdmin(): boolean {
    return this.user?.is_superadmin === true;
  }

  hasPermission(permission: string): boolean {
    if (this.isSuperAdmin()) {
      return true;
    }
    return this.permissionSet.has(permission);
  }

  hasAnyPermission(permissions: string[]): boolean {
    if (this.isSuperAdmin()) {
      return true;
    }
    return permissions.some((p) => this.permissionSet.has(p));
  }

  private buildPermissionSet(user: AppUser): void {
    this.permissionSet.clear();
    user.permissions.forEach((p) => this.permissionSet.add(p));
  }
}
