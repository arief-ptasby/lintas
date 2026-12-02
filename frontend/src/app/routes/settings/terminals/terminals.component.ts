import { ChangeDetectionStrategy, Component, ViewChild, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  PERMISSIONS,
  SessionService,
  Terminal,
  TerminalsService,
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
  selector: 'app-terminals',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, LintasDataTableCardComponent],
  templateUrl: './terminals.component.html',
})
export class TerminalsComponent {
  @ViewChild('table') private readonly table!: LintasDataTableCardComponent;

  private readonly terminalsService = inject(TerminalsService);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly canCreate = computed(() => this.session.hasPermission(PERMISSIONS.TERMINALS.CREATE));
  readonly canUpdate = computed(() => this.session.hasPermission(PERMISSIONS.TERMINALS.UPDATE));
  readonly canDelete = computed(() => this.session.hasPermission(PERMISSIONS.TERMINALS.DELETE));

  get tableActions(): DataTableActionInput[] {
    const actions: DataTableActionInput[] = [];
    if (this.canCreate()) {
      actions.push({ type: 'add', label: 'Tambah Terminal', primary: true });
    }
    actions.push({ type: 'refresh' });
    return actions;
  }

  readonly tableUrl = 'settings/terminals';

  columns: STColumn[] = [
    { title: 'Code', index: 'code', width: '160px' },
    { title: 'Name', index: 'name' },
    {
      title: 'Regional',
      index: 'regional',
      format: (item: Terminal) => item.regional?.name ?? '-',
    },
    {
      title: 'Status',
      index: 'is_active',
      width: '100px',
      type: 'tag',
      tag: {
        true: { text: 'Aktif', color: 'success' },
        false: { text: 'Nonaktif', color: 'default' },
      },
    },
    {
      title: 'Actions',
      fixed: 'right',
      width: '120px',
      buttons: [
        {
          icon: 'eye',
          tooltip: 'Detail',
          click: (item: Terminal) => this.view(item),
        },
        {
          icon: 'edit',
          tooltip: 'Edit',
          iif: () => this.canUpdate(),
          click: (item: Terminal) => this.edit(item),
        },
        {
          icon: 'delete',
          tooltip: 'Hapus',
          className: 'text-error',
          pop: 'Hapus terminal ini?',
          iif: () => this.canDelete(),
          click: (item: Terminal) => this.remove(item),
        },
      ],
    },
  ];

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.terminalsService.delete(id)),
    onSuccess: () => {
      this.msg.success('Terminal berhasil dihapus');
      this.table.reload();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menghapus terminal'));
    },
  }));

  onTableAction(type: DataTableActionEmit): void {
    if (type === 'add') {
      this.router.navigate(['/terminals/new']);
    }
  }

  view(terminal: Terminal): void {
    this.router.navigate(['/terminals', terminal.id]);
  }

  edit(terminal: Terminal): void {
    this.router.navigate(['/terminals', terminal.id, 'edit']);
  }

  remove(terminal: Terminal): void {
    this.deleteMutation.mutate(terminal.id);
  }
}
