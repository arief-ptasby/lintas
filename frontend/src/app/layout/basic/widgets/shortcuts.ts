import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { I18nPipe } from '@delon/theme';
import { NzDropdownModule } from 'ng-zorro-antd/dropdown';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';

interface ShortcutMenuItem {
  text: string;
  link: string;
  icon: string;
}

@Component({
  selector: 'header-shortcuts',
  template: `
    <button
      type="button"
      class="lintas-header-control"
      nz-tooltip
      nz-dropdown
      nzTrigger="click"
      nzPlacement="bottomRight"
      [nzDropdownMenu]="shortcutMenu"
      [nzTooltipTitle]="'menu.shortcuts' | i18n"
    >
      <nz-icon class="lintas-header-control__icon" nzType="appstore" />
    </button>

    <nz-dropdown-menu #shortcutMenu="nzDropdownMenu">
      <ul nz-menu class="lintas-header-shortcut-menu">
        <li nz-menu-item class="lintas-header-shortcut-menu__title" disabled>
          {{ 'menu.shortcuts.pinned' | i18n }}
        </li>
        @for (item of pinnedMenus; track item.link) {
          <li nz-menu-item (click)="navigate(item.link)">
            <nz-icon class="mr-sm" [nzType]="item.icon" />
            {{ item.text }}
          </li>
        }
      </ul>
    </nz-dropdown-menu>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NzDropdownModule, NzIconModule, NzMenuModule, NzTooltipModule, I18nPipe],
  styles: `
    .lintas-header-control {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      padding: 0;
      color: var(--foreground, currentcolor);
      background: transparent;
      border: 1px solid var(--border, rgb(0 0 0 / 12%));
      border-radius: var(--radius, 6px);
      cursor: pointer;
      transition:
        background-color 0.15s ease,
        border-color 0.15s ease;

      &:hover {
        background: var(--accent, rgb(0 0 0 / 6%));
        border-color: var(--border, rgb(0 0 0 / 20%));
      }
    }

    .lintas-header-control__icon {
      font-size: 16px;
    }

    .lintas-header-shortcut-menu {
      width: 220px;
    }

    .lintas-header-shortcut-menu__title {
      font-size: 12px;
      font-weight: 600;
      color: var(--muted-foreground) !important;
      cursor: default !important;
    }
  `,
})
export class HeaderShortcuts {
  private readonly router = inject(Router);

  protected readonly pinnedMenus: ShortcutMenuItem[] = [
    { text: 'Dashboard', link: '/dashboard', icon: 'dashboard' },
    { text: 'Users', link: '/user-management/users', icon: 'user' },
    { text: 'Companies', link: '/settings/companies', icon: 'bank' },
  ];

  protected navigate(link: string): void {
    this.router.navigateByUrl(link);
  }
}
