import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ThemeService } from '@core';
import { I18nPipe } from '@delon/theme';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';

@Component({
  selector: 'header-theme-toggle',
  template: `
    <button
      type="button"
      class="lms-theme-toggle"
      nz-tooltip
      [nzTooltipTitle]="tooltipKey() | i18n"
      (click)="themeService.toggle()"
    >
      <nz-icon class="lms-theme-toggle__icon" [nzType]="theme() === 'dark' ? 'sun' : 'moon'" />
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NzIconModule, NzTooltipModule, I18nPipe],
  styles: `
    .lms-theme-toggle {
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

    .lms-theme-toggle__icon {
      font-size: 16px;
    }
  `,
})
export class HeaderThemeToggle {
  protected readonly themeService = inject(ThemeService);
  protected readonly theme = this.themeService.theme;
  protected readonly tooltipKey = computed(() =>
    this.theme() === 'dark' ? 'theme.light' : 'theme.dark',
  );
}
