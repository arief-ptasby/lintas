import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  ViewEncapsulation,
  forwardRef,
  inject,
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  AxleType,
  AXLE_TYPE_ROW_OPTIONS,
  AXLE_TYPE_ROW_OPTIONS_EDIT,
  resizeAxleTypes,
} from '@core';
import { NzSelectModule } from 'ng-zorro-antd/select';

@Component({
  selector: 'lintas-axle-type-rows',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'lintas-axle-type-rows' },
  imports: [FormsModule, NzSelectModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => LintasAxleTypeRowsComponent),
      multi: true,
    },
  ],
  styleUrls: ['./lintas-axle-type-rows.component.less'],
  template: `
    @if (axleCount > 0) {
      <div class="lintas-axle-type-rows__header">Tipe Ban Per Sumbu:</div>
      <div class="lintas-axle-type-rows__list">
        @for (row of rows; track row.index) {
          <div class="lintas-axle-type-rows__row">
            <div class="lintas-axle-type-rows__badge">
              <span class="lintas-axle-type-rows__badge-label">Sumbu</span>
              <span class="lintas-axle-type-rows__badge-no">{{ row.index }}</span>
            </div>
            <nz-select
              class="lintas-axle-type-rows__select"
              [nzDisabled]="disabled"
              [ngModel]="row.type"
              (ngModelChange)="onRowChange(row.index - 1, $event)"
              (nzBlur)="onTouched()"
            >
              @for (opt of options; track opt.value) {
                <nz-option [nzValue]="opt.value" [nzLabel]="opt.label" />
              }
            </nz-select>
          </div>
        }
      </div>
    }
  `,
})
export class LintasAxleTypeRowsComponent implements ControlValueAccessor, OnChanges {
  private readonly cdr = inject(ChangeDetectorRef);

  @Input({ required: true }) axleCount = 1;
  @Input() editMode = false;

  value: AxleType[] = [];
  disabled = false;
  rows: Array<{ index: number; type: AxleType }> = [];

  private onChange: (value: AxleType[]) => void = () => {};
  onTouched: () => void = () => {};

  get options() {
    return this.editMode ? AXLE_TYPE_ROW_OPTIONS_EDIT : AXLE_TYPE_ROW_OPTIONS;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['axleCount']) {
      this.syncRows(true);
    }
  }

  writeValue(value: AxleType[] | null): void {
    this.value = value ?? [];
    this.syncRows(false);
  }

  registerOnChange(fn: (value: AxleType[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  onRowChange(index: number, type: AxleType): void {
    const next = [...this.value];
    next[index] = type;
    this.value = next;
    this.rows = this.value.map((item, rowIndex) => ({ index: rowIndex + 1, type: item }));
    this.onChange(next);
    this.cdr.markForCheck();
  }

  private syncRows(emit = false): void {
    const resized = resizeAxleTypes(this.axleCount, this.value);
    const changed =
      resized.length !== this.value.length ||
      resized.some((type, index) => type !== this.value[index]);

    this.value = resized;
    this.rows = this.value.map((type, index) => ({ index: index + 1, type }));

    if (emit && changed) {
      this.onChange(this.value);
    }

    this.cdr.markForCheck();
  }
}
