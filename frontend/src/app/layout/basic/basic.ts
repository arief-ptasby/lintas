import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SettingsService } from '@delon/theme';
import { LayoutDefaultModule, LayoutDefaultOptions } from '@delon/theme/layout-default';

import { AsideLogout } from './widgets/aside-logout';
import { HeaderClock } from './widgets/clock';
import { HeaderFullScreen } from './widgets/fullscreen';
import { HeaderMessage } from './widgets/message';
import { HeaderNotification } from './widgets/notification';
import { HeaderRefresh } from './widgets/refresh';
import { HeaderSearch } from './widgets/search';
import { HeaderShortcuts } from './widgets/shortcuts';
import { HeaderThemeToggle } from './widgets/theme-toggle';
import { HeaderUser } from './widgets/user';

@Component({
  selector: 'layout-basic',
  template: `
    <layout-default
      [options]="options"
      [asideBottom]="asideBottomTpl"
      [content]="contentTpl"
      [customError]="null"
    >
      <layout-default-header-item direction="left" hidden="mobile">
        <header-clock />
      </layout-default-header-item>
      <layout-default-header-item direction="middle">
        <header-search />
      </layout-default-header-item>
      <layout-default-header-item direction="right" hidden="mobile">
        <header-fullscreen />
      </layout-default-header-item>
      <layout-default-header-item direction="right" hidden="mobile">
        <header-refresh />
      </layout-default-header-item>
      <layout-default-header-item direction="right" hidden="mobile">
        <header-message />
      </layout-default-header-item>
      <layout-default-header-item direction="right" hidden="mobile">
        <header-notification />
      </layout-default-header-item>
      <layout-default-header-item direction="right" hidden="mobile">
        <header-shortcuts />
      </layout-default-header-item>
      <layout-default-header-item direction="right">
        <header-theme-toggle />
      </layout-default-header-item>
      <layout-default-header-item direction="right">
        <header-user />
      </layout-default-header-item>
      <ng-template #asideBottomTpl>
        <aside-logout />
      </ng-template>
      <ng-template #contentTpl>
        <router-outlet />
      </ng-template>
    </layout-default>
  `,
  imports: [
    RouterOutlet,
    LayoutDefaultModule,
    AsideLogout,
    HeaderSearch,
    HeaderClock,
    HeaderFullScreen,
    HeaderRefresh,
    HeaderMessage,
    HeaderNotification,
    HeaderShortcuts,
    HeaderThemeToggle,
    HeaderUser,
  ],
})
export class LayoutBasic implements OnInit {
  private readonly settings = inject(SettingsService);

  ngOnInit(): void {
    // Re-emit after LayoutDefaultService subscribes so header collapse icon is set on first paint.
    this.settings.setLayout('collapsed', this.settings.layout.collapsed);
    // Keep shell pinned to viewport so sidebar logout stays visible while content scrolls.
    this.settings.setLayout('fixed', true);
    // Color weak mode is intentionally disabled workspace-wide.
    this.settings.setLayout('colorWeak', false);
  }

  protected options: LayoutDefaultOptions = {
    logoExpanded: `./assets/logo-litas.png`,
    logoCollapsed: `./assets/logo-litas.png`,
    showSiderCollapse: true,
    showHeaderCollapse: true,
  };
}
