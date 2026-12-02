import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

import { SHARED_IMPORTS } from '../../shared-imports';

@Component({
  selector: 'lintas-table-filters-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS],
  templateUrl: './table-filters-card.component.html',
  styleUrls: ['./table-filters-card.component.less'],
})
export class LintasTableFiltersCardComponent {
  @Input() visible = false;

  @Output() readonly apply = new EventEmitter<void>();
  @Output() readonly reset = new EventEmitter<void>();
}
