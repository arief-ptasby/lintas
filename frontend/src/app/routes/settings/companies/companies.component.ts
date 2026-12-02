import { ChangeDetectionStrategy, Component, ViewChild, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  Company,
  CompaniesService,
  PERMISSIONS,
  SessionService,
  mutationErrorMessage,
} from '@core';
import { STColumn } from '@delon/abc/st';
import {
  DataTableActionEmit,
  DataTableActionInput,
  LintasDataTableCardComponent,
  SHARED_IMPORTS,
} from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-companies',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, LintasDataTableCardComponent],
  templateUrl: './companies.component.html',
})
export class CompaniesComponent {
  @ViewChild('table') private readonly table!: LintasDataTableCardComponent;

  private readonly companiesService = inject(CompaniesService);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly canCreate = computed(() => this.session.hasPermission(PERMISSIONS.COMPANIES.CREATE));
  readonly canUpdate = computed(() => this.session.hasPermission(PERMISSIONS.COMPANIES.UPDATE));
  readonly canDelete = computed(() => this.session.hasPermission(PERMISSIONS.COMPANIES.DELETE));

  get tableActions(): DataTableActionInput[] {
    const actions: DataTableActionInput[] = [];
    if (this.canCreate()) {
      actions.push({ type: 'add', label: 'Tambah Perusahaan', primary: true });
    }
    actions.push({ type: 'refresh' });
    return actions;
  }

  readonly tableUrl = 'settings/companies';

  columns: STColumn[] = [
    { title: 'Kode', index: 'code', width: '140px' },
    { title: 'Nama', index: 'name' },
    { title: 'Kepemilikan', index: 'ownership_type', width: '120px' },
    {
      title: 'Actions',
      fixed: 'right',
      width: '120px',
      buttons: [
        { icon: 'eye', tooltip: 'Detail', click: (item: Company) => this.view(item) },
        {
          icon: 'edit',
          tooltip: 'Edit',
          iif: () => this.canUpdate(),
          click: (item: Company) => this.edit(item),
        },
        {
          icon: 'delete',
          tooltip: 'Hapus',
          className: 'text-error',
          pop: 'Hapus perusahaan ini?',
          iif: () => this.canDelete(),
          click: (item: Company) => this.remove(item),
        },
      ],
    },
  ];

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.companiesService.delete(id)),
    onSuccess: () => {
      this.msg.success('Perusahaan berhasil dihapus');
      this.table.reload();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menghapus perusahaan'));
    },
  }));

  onTableAction(type: DataTableActionEmit): void {
    if (type === 'add') {
      this.router.navigate(['/companies/new']);
    }
  }

  view(company: Company): void {
    this.router.navigate(['/companies', company.id]);
  }

  edit(company: Company): void {
    this.router.navigate(['/companies', company.id, 'edit']);
  }

  remove(company: Company): void {
    this.deleteMutation.mutate(company.id);
  }
}
