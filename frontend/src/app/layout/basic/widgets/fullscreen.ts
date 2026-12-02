import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { I18nPipe } from '@delon/theme';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import screenfull from 'screenfull';

@Component({
  selector: 'header-fullscreen',
  template: `
    <button
      type="button"
      class="lintas-header-control"
      nz-tooltip
      [nzTooltipTitle]="tooltipKey() | i18n"
      (click)="_click()"
    >
      <nz-icon
        class="lintas-header-control__icon"
        [nzType]="status() ? 'fullscreen-exit' : 'fullscreen'"
      />
    </button>
  `,
  host: {
    '(window:resize)': '_resize()',
  },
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
export class HeaderFullScreen {
  protected status = signal(false);
  protected readonly tooltipKey = computed(() =>
    this.status() ? 'menu.fullscreen.exit' : 'menu.fullscreen',
  );

  protected _resize(): void {
    this.status.set(screenfull.isFullscreen);
  }

  protected _click(): void {
    if (screenfull.isEnabled) {
      screenfull.toggle();
    }
  }
}
