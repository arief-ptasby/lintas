import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Input,
  ViewEncapsulation,
  forwardRef,
  inject,
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NzSelectModule } from 'ng-zorro-antd/select';

export interface LintasSelectOption {
  value: unknown;
  label: string;
}

@Component({
  selector: 'lintas-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'lintas-select' },
  imports: [FormsModule, NzSelectModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => LintasSelectComponent),
      multi: true,
    },
  ],
  styleUrls: ['./lintas-select.component.less'],
  template: `
    <nz-select
      class="lintas-select__control"
      nzDropdownClassName="lintas-select__dropdown"
      [nzMode]="mode ?? 'default'"
      [nzShowSearch]="showSearch"
      [nzAllowClear]="allowClear"
      [nzPlaceHolder]="placeHolder"
      [nzDisabled]="disabled"
      [ngModel]="value"
      (ngModelChange)="onValueChange($event)"
      (nzBlur)="onTouched()"
    >
      @for (opt of options; track opt.value) {
        <nz-option [nzValue]="opt.value" [nzLabel]="opt.label" />
      }
    </nz-select>
  `,
})
export class LintasSelectComponent implements ControlValueAccessor {
  private readonly cdr = inject(ChangeDetectorRef);

  @Input() options: LintasSelectOption[] = [];
  @Input() showSearch = true;
  @Input() allowClear = false;
  @Input() placeHolder = '';
  @Input() mode?: 'default' | 'multiple' | 'tags';

  value: unknown = null;
  disabled = false;

  private onChange: (value: unknown) => void = () => {};
  onTouched: () => void = () => {};

  writeValue(value: unknown): void {
    this.value = value;
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: unknown) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  onValueChange(value: unknown): void {
    this.value = value;
    this.onChange(value);
  }
}
