import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { I18NService } from '@core';
import { ALAIN_I18N_TOKEN, I18nPipe } from '@delon/theme';
import { QueryClient } from '@tanstack/angular-query-experimental';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';

@Component({
  selector: 'header-refresh',
  template: `
    <button
      type="button"
      class="lintas-header-control"
      nz-tooltip
      [nzTooltipTitle]="'menu.refresh' | i18n"
      (click)="_click()"
    >
      <nz-icon class="lintas-header-control__icon" nzType="reload" />
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NzIconModule, NzTooltipModule, I18nPipe],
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
  `,
})
export class HeaderRefresh {
  private readonly router = inject(Router);
  private readonly queryClient = inject(QueryClient);
  private readonly msg = inject(NzMessageService);
  private readonly i18n = inject<I18NService>(ALAIN_I18N_TOKEN);

  protected _click(): void {
    this.queryClient.invalidateQueries();
    const url = this.router.url;
    this.router
      .navigateByUrl('/', { skipLocationChange: true })
      .then(() => this.router.navigateByUrl(url))
      .then(() => this.msg.success(this.i18n.fanyi('menu.refresh.success')));
  }
}
