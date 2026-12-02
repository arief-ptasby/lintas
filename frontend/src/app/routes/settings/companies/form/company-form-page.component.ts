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
  CreateCompany,
  OwnershipType,
  injectCompanyDetailQuery,
  mutationErrorMessage,
  parseRouteId,
  CompaniesService,
  UpdateCompany,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-company-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, LintasSelectComponent],
  templateUrl: './company-form-page.component.html',
  styleUrls: ['./company-form-page.component.less'],
})
export class CompanyFormPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly companiesService = inject(CompaniesService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly companyId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly isEdit = computed(() => !!this.companyId());
  readonly companyQuery = injectCompanyDetailQuery(() => this.companyId());

  readonly ownershipOptions = [
    { value: 'Own' as OwnershipType, label: 'Own' },
    { value: 'Vendor' as OwnershipType, label: 'Vendor' },
  ];

  form = this.fb.nonNullable.group({
    code: ['', [Validators.required]],
    name: ['', [Validators.required]],
    ownership_type: ['Own' as OwnershipType, [Validators.required]],
    is_active: [true],
  });

  constructor() {
    effect(() => {
      const company = this.companyQuery.data();
      if (!company || !this.isEdit()) return;

      this.form.patchValue({
        code: company.code,
        name: company.name,
        ownership_type: company.ownership_type,
        is_active: company.is_active,
      });
      this.cdr.markForCheck();
    });
  }

  readonly saveMutation = injectMutation(() => ({
    mutationFn: async () => {
      const raw = this.form.getRawValue();

      if (this.isEdit()) {
        const id = this.companyId();
        if (!id) throw new Error('Invalid company id');

        const payload: UpdateCompany = {
          code: raw.code,
          name: raw.name,
          ownership_type: raw.ownership_type,
          is_active: raw.is_active,
        };
        return lastValueFrom(this.companiesService.update(id, payload));
      }

      const payload: CreateCompany = {
        code: raw.code,
        name: raw.name,
        ownership_type: raw.ownership_type,
        is_active: raw.is_active,
      };
      return lastValueFrom(this.companiesService.create(payload));
    },
    onSuccess: (company) => {
      this.msg.success(
        this.isEdit() ? 'Perusahaan berhasil diperbarui' : 'Perusahaan berhasil ditambahkan',
      );
      this.router.navigate(['/companies', company.id]);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menyimpan perusahaan'));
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
    const id = this.companyId();
    if (id) {
      this.router.navigate(['/companies', id]);
      return;
    }
    this.router.navigate(['/companies']);
  }
}
