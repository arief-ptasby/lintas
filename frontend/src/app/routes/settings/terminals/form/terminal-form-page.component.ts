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
  CreateTerminal,
  injectRegionalsListQuery,
  injectTerminalDetailQuery,
  mutationErrorMessage,
  parseRouteId,
  TerminalsService,
  UpdateTerminal,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-terminal-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, LintasSelectComponent],
  templateUrl: './terminal-form-page.component.html',
  styleUrls: ['./terminal-form-page.component.less'],
})
export class TerminalFormPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly terminalsService = inject(TerminalsService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly terminalId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly isEdit = computed(() => !!this.terminalId());
  readonly terminalQuery = injectTerminalDetailQuery(() => this.terminalId());
  readonly regionalsQuery = injectRegionalsListQuery();

  form = this.fb.nonNullable.group({
    code: ['', [Validators.required]],
    name: ['', [Validators.required]],
    regional_id: [null as number | null, [Validators.required]],
    is_active: [true],
  });

  constructor() {
    effect(() => {
      const terminal = this.terminalQuery.data();
      if (!terminal || !this.isEdit()) {
        return;
      }

      this.form.patchValue({
        code: terminal.code,
        name: terminal.name,
        regional_id: terminal.regional_id,
        is_active: terminal.is_active,
      });
      this.cdr.markForCheck();
    });
  }

  get regionalOptions() {
    return (this.regionalsQuery.data()?.data ?? []).map((regional) => ({
      value: regional.id,
      label: `${regional.code} — ${regional.name}`,
    }));
  }

  readonly saveMutation = injectMutation(() => ({
    mutationFn: async () => {
      const raw = this.form.getRawValue();

      if (this.isEdit()) {
        const id = this.terminalId();
        if (!id) throw new Error('Invalid terminal id');

        const payload: UpdateTerminal = {
          code: raw.code,
          name: raw.name,
          regional_id: raw.regional_id ?? undefined,
          is_active: raw.is_active,
        };

        return lastValueFrom(this.terminalsService.update(id, payload));
      }

      const payload: CreateTerminal = {
        code: raw.code,
        name: raw.name,
        regional_id: raw.regional_id!,
        is_active: raw.is_active,
      };

      return lastValueFrom(this.terminalsService.create(payload));
    },
    onSuccess: (terminal) => {
      this.msg.success(
        this.isEdit() ? 'Terminal berhasil diperbarui' : 'Terminal berhasil ditambahkan',
      );
      this.router.navigate(['/terminals', terminal.id]);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menyimpan terminal'));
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
    const id = this.terminalId();
    if (id) {
      this.router.navigate(['/terminals', id]);
      return;
    }
    this.router.navigate(['/terminals']);
  }
}
