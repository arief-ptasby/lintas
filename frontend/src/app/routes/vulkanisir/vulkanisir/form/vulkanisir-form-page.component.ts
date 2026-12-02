import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
} from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  CreateVulkanisirPayload,
  UpdateVulkanisirPayload,
  VulkanisirService,
  injectVulkanisirDetailQuery,
  injectVulkanisirEligibleBansQuery,
  mutationErrorMessage,
  parseRouteId,
  queryKeys,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { QueryClient, injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-vulkanisir-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, LintasSelectComponent, RouterLink],
  templateUrl: './vulkanisir-form-page.component.html',
  styleUrls: ['./vulkanisir-form-page.component.less'],
})
export class VulkanisirFormPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(VulkanisirService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly queryClient = inject(QueryClient);

  readonly editId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly isEdit = computed(() => this.editId() !== undefined);

  readonly detailQuery = injectVulkanisirDetailQuery(() => this.editId());
  readonly bansQuery = injectVulkanisirEligibleBansQuery(() => ({}));

  form = this.fb.nonNullable.group({
    inventory_ban_id: [null as number | null, [Validators.required]],
    vendor_name: ['', [Validators.required, Validators.maxLength(200)]],
    sent_at: [null as Date | null, [Validators.required]],
    notes: [''],
  });

  constructor() {
    effect(() => {
      const item = this.detailQuery.data();
      if (!item || !this.isEdit()) return;

      this.form.patchValue({
        inventory_ban_id: item.inventory_ban_id,
        vendor_name: item.vendor_name,
        sent_at: item.sent_at ? new Date(item.sent_at) : null,
        notes: item.notes ?? '',
      });
      this.form.controls.inventory_ban_id.disable();
      this.cdr.markForCheck();
    });
  }

  get banOptions() {
    if (this.isEdit()) {
      const item = this.detailQuery.data();
      if (!item) return [];
      return [
        {
          value: item.inventory_ban_id,
          label: `${item.serial_number} · ${item.emboss_before} · ${item.brand}`,
        },
      ];
    }
    return (this.bansQuery.data()?.data ?? []).map((ban) => ({
      value: ban.id,
      label: `${ban.serial_number} · ${ban.emboss_number} · ${ban.brand} (${ban.retread_count}/2)`,
    }));
  }

  readonly saveMutation = injectMutation(() => ({
    mutationFn: async () => {
      const raw = this.form.getRawValue();
      const sentAt = raw.sent_at
        ? `${raw.sent_at.getFullYear()}-${String(raw.sent_at.getMonth() + 1).padStart(2, '0')}-${String(raw.sent_at.getDate()).padStart(2, '0')}`
        : '';

      if (this.isEdit()) {
        const id = this.editId();
        if (!id) throw new Error('Invalid vulkanisir id');
        const payload: UpdateVulkanisirPayload = {
          vendor_name: raw.vendor_name.trim(),
          sent_at: sentAt,
          notes: raw.notes.trim() || null,
        };
        return lastValueFrom(this.service.update(id, payload));
      }

      const payload: CreateVulkanisirPayload = {
        inventory_ban_id: raw.inventory_ban_id!,
        vendor_name: raw.vendor_name.trim(),
        sent_at: sentAt,
        notes: raw.notes.trim() || null,
      };
      return lastValueFrom(this.service.create(payload));
    },
    onSuccess: (row) => {
      this.msg.success(this.isEdit() ? 'Vulkanisir diperbarui' : 'Ban dikirim ke vulkanisir');
      void this.queryClient.invalidateQueries({ queryKey: queryKeys.vulkanisirs.all });
      this.router.navigate(['/vulkanisir', row.id]);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menyimpan vulkanisir'));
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
    const id = this.editId();
    if (id) {
      this.router.navigate(['/vulkanisir', id]);
      return;
    }
    this.router.navigate(['/vulkanisir']);
  }
}
