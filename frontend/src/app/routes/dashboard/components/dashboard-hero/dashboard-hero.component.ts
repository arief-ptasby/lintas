import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { SettingsService } from '@delon/theme';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';

@Component({
  selector: 'dashboard-hero',
  templateUrl: './dashboard-hero.component.html',
  styleUrl: './dashboard-hero.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, NzIconModule, NzTagModule],
})
export class DashboardHeroComponent implements OnInit, OnDestroy {
  private readonly settings = inject(SettingsService);
  private timer?: ReturnType<typeof setInterval>;

  readonly now = signal(new Date());

  get userName(): string {
    const name = this.settings.user?.name ?? 'Admin';
    return name.split(' ')[0] ?? name;
  }

  get fullName(): string {
    return this.settings.user?.name ?? 'Administrator';
  }

  get roleLabel(): string {
    const role = this.settings.user?.role;
    if (!role || typeof role !== 'string') {
      return 'User';
    }
    return role
      .split('_')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

  ngOnInit(): void {
    this.timer = setInterval(() => this.now.set(new Date()), 1000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }
}
