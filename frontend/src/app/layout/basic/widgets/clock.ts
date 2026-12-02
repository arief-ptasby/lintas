import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal } from '@angular/core';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
  selector: 'header-clock',
  template: `
    <div class="lintas-header-clock" aria-live="polite">
      <nz-icon class="lintas-header-clock__icon" nzType="clock-circle" />
      <time class="lintas-header-clock__time">{{ now() | date: 'dd MMM yyyy, HH:mm:ss' }}</time>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, NzIconModule],
  styles: `
    .lintas-header-clock {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 32px;
      padding: 0 10px;
      color: var(--primary);
      background: var(--primary-subtle);
      border: 1px solid color-mix(in srgb, var(--primary) 28%, var(--border));
      border-radius: var(--radius, 6px);
      white-space: nowrap;
      box-shadow: 0 1px 2px color-mix(in srgb, var(--primary) 8%, transparent);
      transition:
        background-color 0.15s ease,
        border-color 0.15s ease,
        box-shadow 0.15s ease;
    }

    .lintas-header-clock__icon {
      flex-shrink: 0;
      font-size: 14px;
      color: var(--primary);
    }

    .lintas-header-clock__time {
      font-size: 13px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.02em;
      line-height: 1;
      color: var(--primary);
    }
  `,
})
export class HeaderClock implements OnInit, OnDestroy {
  protected now = signal(new Date());
  private timer: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.timer = setInterval(() => this.now.set(new Date()), 1000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }
}
