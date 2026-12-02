import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
} from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  CreateRegional,
  injectAllTerminalsListQuery,
  injectRegionalDetailQuery,
  mutationErrorMessage,
  parseRouteId,
  RegionalsService,
  UpdateRegional,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

function terminalsRequired(control: { value: string[] }) {
  return control.value?.length > 0 ? null : { required: true };
}

@Component({
  selector: 'app-regional-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, LintasSelectComponent],
  templateUrl: './regional-form-page.component.html',
  styleUrls: ['./regional-form-page.component.less'],
})
export class RegionalFormPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly regionalsService = inject(RegionalsService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly regionalId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly isEdit = computed(() => !!this.regionalId());
  readonly regionalQuery = injectRegionalDetailQuery(() => this.regionalId());
  readonly allTerminalsQuery = injectAllTerminalsListQuery();

  form = this.fb.nonNullable.group({
    code: ['', [Validators.required]],
    name: ['', [Validators.required]],
    terminals: [[] as string[], [terminalsRequired]],
  });

  constructor() {
    effect(() => {
      const regional = this.regionalQuery.data();
      if (!regional || !this.isEdit()) {
        return;
      }

      this.form.patchValue({
        code: regional.code,
        name: regional.name,
        terminals: regional.terminals.map((terminal) => terminal.name),
      });
      this.cdr.markForCheck();
    });
  }

  get terminalOptions() {
    const fromApi = (this.allTerminalsQuery.data()?.data ?? []).map((terminal) => ({
      value: terminal.name,
      label: terminal.regional ? `${terminal.name} (${terminal.regional.code})` : terminal.name,
    }));

    const selected = this.form.controls.terminals.value ?? [];
    const known = new Set(fromApi.map((option) => option.value));

    for (const name of selected) {
      if (!known.has(name)) {
        fromApi.push({ value: name, label: name });
      }
    }

    return fromApi.sort((a, b) => a.label.localeCompare(b.label));
  }

  readonly saveMutation = injectMutation(() => ({
    mutationFn: async () => {
      const raw = this.form.getRawValue();
      const terminals = raw.terminals.map((name) => name.trim()).filter((name) => name !== '');

      if (terminals.length === 0) {
        throw new Error('Minimal satu terminal diperlukan');
      }

      if (this.isEdit()) {
        const id = this.regionalId();
        if (!id) throw new Error('Invalid regional id');

        const payload: UpdateRegional = {
          code: raw.code,
          name: raw.name,
          terminals,
        };

        return lastValueFrom(this.regionalsService.update(id, payload));
      }

      const payload: CreateRegional = {
        code: raw.code,
        name: raw.name,
        terminals,
      };

      return lastValueFrom(this.regionalsService.create(payload));
    },
    onSuccess: (regional) => {
      this.msg.success(
        this.isEdit() ? 'Regional berhasil diperbarui' : 'Regional berhasil ditambahkan',
      );
      this.router.navigate(['/regionals', regional.id]);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menyimpan regional'));
    },
  }));

  submit(): void {
    if (this.form.invalid) {
      Object.values(this.form.controls).forEach((control) => {
        control.markAsDirty();
        control.updateValueAndValidity();
      });
      return;
    }

    this.saveMutation.mutate();
  }

  cancel(): void {
    const id = this.regionalId();
    if (id) {
      this.router.navigate(['/regionals', id]);
      return;
    }
    this.router.navigate(['/regionals']);
  }
}
