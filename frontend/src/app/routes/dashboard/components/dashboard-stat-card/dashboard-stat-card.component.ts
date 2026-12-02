import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NzIconModule } from 'ng-zorro-antd/icon';

import { STAT_ICON_COLORS } from '../../dashboard.tokens';

@Component({
  selector: 'dashboard-stat-card',
  templateUrl: './dashboard-stat-card.component.html',
  styleUrl: './dashboard-stat-card.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NzIconModule],
})
export class DashboardStatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly icon = input.required<string>();
  readonly colorKey = input.required<keyof typeof STAT_ICON_COLORS>();

  readonly iconColors = STAT_ICON_COLORS;
}
