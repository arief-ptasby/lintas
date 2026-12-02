import { ChangeDetectionStrategy, Component, ViewChild, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  PERMISSIONS,
  Regional,
  RegionalsService,
  SessionService,
  formatTerminalsText,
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
  selector: 'app-regionals',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, LintasDataTableCardComponent],
  templateUrl: './regionals.component.html',
})
export class RegionalsComponent {
  @ViewChild('table') private readonly table!: LintasDataTableCardComponent;

  private readonly regionalsService = inject(RegionalsService);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly canCreate = computed(() => this.session.hasPermission(PERMISSIONS.REGIONALS.CREATE));
  readonly canUpdate = computed(() => this.session.hasPermission(PERMISSIONS.REGIONALS.UPDATE));
  readonly canDelete = computed(() => this.session.hasPermission(PERMISSIONS.REGIONALS.DELETE));

  get tableActions(): DataTableActionInput[] {
    const actions: DataTableActionInput[] = [];
    if (this.canCreate()) {
      actions.push({ type: 'add', label: 'Tambah Regional', primary: true });
    }
    actions.push({ type: 'refresh' });
    return actions;
  }

  readonly tableUrl = 'settings/regionals';

  columns: STColumn[] = [
    { title: 'Code', index: 'code', width: '140px' },
    { title: 'Name', index: 'name' },
    {
      title: 'Terminals',
      index: 'terminals',
      format: (item: Regional) => formatTerminalsText(item.terminals ?? []),
    },
    {
      title: 'Actions',
      fixed: 'right',
      width: '120px',
      buttons: [
        {
          icon: 'eye',
          tooltip: 'Detail',
          click: (item: Regional) => this.view(item),
        },
        {
          icon: 'edit',
          tooltip: 'Edit',
          iif: () => this.canUpdate(),
          click: (item: Regional) => this.edit(item),
        },
        {
          icon: 'delete',
          tooltip: 'Hapus',
          className: 'text-error',
          pop: 'Hapus regional ini?',
          iif: () => this.canDelete(),
          click: (item: Regional) => this.remove(item),
        },
      ],
    },
  ];

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.regionalsService.delete(id)),
    onSuccess: () => {
      this.msg.success('Regional berhasil dihapus');
      this.table.reload();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menghapus regional'));
    },
  }));

  onTableAction(type: DataTableActionEmit): void {
    if (type === 'add') {
      this.router.navigate(['/regionals/new']);
    }
  }

  view(regional: Regional): void {
    this.router.navigate(['/regionals', regional.id]);
  }

  edit(regional: Regional): void {
    this.router.navigate(['/regionals', regional.id, 'edit']);
  }

  remove(regional: Regional): void {
    this.deleteMutation.mutate(regional.id);
  }
}
