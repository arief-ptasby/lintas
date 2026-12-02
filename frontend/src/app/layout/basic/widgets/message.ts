import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { I18nPipe } from '@delon/theme';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzDropdownModule } from 'ng-zorro-antd/dropdown';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';

interface HeaderMessageItem {
  id: number;
  title: string;
  preview: string;
  time: string;
}

@Component({
  selector: 'header-message',
  template: `
    <div
      class="lintas-header-message-btn"
      nz-tooltip
      nz-dropdown
      nzTrigger="click"
      nzPlacement="bottomRight"
      [nzDropdownMenu]="messageMenu"
      [nzTooltipTitle]="'menu.message' | i18n"
    >
      <nz-badge
        class="lintas-notice-btn"
        [nzCount]="messages().length"
        [nzStyle]="{ 'box-shadow': 'none' }"
      >
        <nz-icon nzType="mail" />
      </nz-badge>
    </div>
    <nz-dropdown-menu #messageMenu="nzDropdownMenu">
      <ul nz-menu class="lintas-header-message-menu">
        @for (message of messages(); track message.id) {
          <li nz-menu-item class="lintas-header-message-item">
            <div class="lintas-header-message-item__title">{{ message.title }}</div>
            <div class="lintas-header-message-item__preview">{{ message.preview }}</div>
            <div class="lintas-header-message-item__time">{{ message.time }}</div>
          </li>
        } @empty {
          <li nz-menu-item disabled>{{ 'menu.message.empty' | i18n }}</li>
        }
      </ul>
    </nz-dropdown-menu>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NzBadgeModule, NzDropdownModule, NzIconModule, NzMenuModule, NzTooltipModule, I18nPipe],
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
    }

    .lintas-header-message-menu {
      width: 280px;
      max-height: 320px;
      overflow: auto;
    }

    .lintas-header-message-item {
      height: auto !important;
      padding-top: 10px !important;
      padding-bottom: 10px !important;
      line-height: 1.4 !important;
      white-space: normal !important;
    }

    .lintas-header-message-item__title {
      font-size: 13px;
      font-weight: 600;
      color: var(--foreground);
    }

    .lintas-header-message-item__preview {
      margin-top: 2px;
      font-size: 12px;
      color: var(--muted-foreground);
    }

    .lintas-header-message-item__time {
      margin-top: 4px;
      font-size: 11px;
      color: var(--muted-foreground);
    }
  `,
})
export class HeaderMessage {
  protected readonly messages = signal<HeaderMessageItem[]>([
    {
      id: 1,
      title: 'Tyre Alert',
      preview: 'Tyre serial #T-8820 on Truck B 9021 UI is low on pressure.',
      time: '5 minutes ago',
    },
    {
      id: 2,
      title: 'Maintenance due',
      preview: 'Truck B 8871 KX service is scheduled in 2 days.',
      time: '20 minutes ago',
    },
  ]);
}
