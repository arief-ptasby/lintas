import { Injectable, inject } from '@angular/core';
import { Menu, MenuService } from '@delon/theme';

import { MAIN_NAV } from './main-nav.config';
import { NavItem, SettingsNavItem } from './nav-item.model';
import { SessionService } from '../services/auth/session.service';

@Injectable({ providedIn: 'root' })
export class NavService {
  private readonly menuService = inject(MenuService);
  private readonly session = inject(SessionService);

  constructor() {
    this.session.user$.subscribe(() => {
      this.refreshMainMenu();
    });
  }

  refreshMainMenu(): void {
    const filtered = this.filterNavItems(MAIN_NAV);
    const menu: Menu[] = filtered.map((item) => this.toAlainMenu(item));

    this.menuService.add(menu);
  }

  getSettingsNav(): SettingsNavItem[] {
    return [];
  }

  private filterNavItems(items: NavItem[]): NavItem[] {
    return items
      .map((item) => ({
        ...item,
        children: item.children ? this.filterNavItems(item.children) : undefined,
      }))
      .filter((item) => this.isNavItemVisible(item));
  }

  private isNavItemVisible(item: NavItem): boolean {
    if (!this.checkPermission(item.permission)) {
      return false;
    }

    if (item.children?.length === 0) {
      return false;
    }

    return true;
  }

  private checkPermission(permission?: string | string[]): boolean {
    if (!permission) {
      return true;
    }

    const permissions = Array.isArray(permission) ? permission : [permission];
    return this.session.hasAnyPermission(permissions);
  }

  private toAlainMenu(item: NavItem): Menu {
    return {
      text: item.text,
      link: item.link,
      icon: item.icon,
      group: item.group ?? false,
      children: item.children?.map((child) => this.toAlainMenu(child)),
    };
  }
}
