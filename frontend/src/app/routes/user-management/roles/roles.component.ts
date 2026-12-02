import {
  ChangeDetectionStrategy,
  Component,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import {
  BulkPermissionItem,
  CreateRole,
  PERMISSIONS,
  Role,
  RolesService,
  SessionService,
  UpdateRole,
  injectPermissionTreeQuery,
  injectRoleDetailQuery,
  mutationErrorMessage,
  queryKeys,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { STColumn } from '@delon/abc/st';
import {
  DataTableActionInput,
  DataTableActionEmit,
  LintasDataTableCardComponent,
  SHARED_IMPORTS,
} from '@shared';
import { QueryClient, injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

import { PermissionTreePanelComponent } from './permission-tree-panel/permission-tree-panel.component';

interface SaveRolePayload {
  editing: Role | null;
  data: CreateRole | UpdateRole;
}

@Component({
  selector: 'app-roles',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SHARED_IMPORTS,
    PageHeaderModule,
    LintasDataTableCardComponent,
    PermissionTreePanelComponent,
  ],
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.less'],
})
export class RolesComponent {
  @ViewChild('table') private readonly table!: LintasDataTableCardComponent;

  private readonly rolesService = inject(RolesService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);
  private readonly queryClient = inject(QueryClient);
  private readonly fb = inject(FormBuilder);

  readonly selectedRoleId = signal<number | null>(null);
  readonly permissionTreeQuery = injectPermissionTreeQuery();
  readonly roleDetailQuery = injectRoleDetailQuery(() => this.selectedRoleId() ?? undefined);

  readonly canCreate = computed(() =>
    this.session.hasPermission(PERMISSIONS.USER_MANAGEMENT.ROLES.CREATE),
  );
  readonly canUpdate = computed(() =>
    this.session.hasPermission(PERMISSIONS.USER_MANAGEMENT.ROLES.UPDATE),
  );
  readonly canDelete = computed(() =>
    this.session.hasPermission(PERMISSIONS.USER_MANAGEMENT.ROLES.DELETE),
  );

  readonly tableUrl = 'user-management/roles';
  readonly tableActions: DataTableActionInput[] = [
    { type: 'add', label: 'Add Role', primary: true },
    { type: 'refresh' },
  ];

  modalVisible = false;
  editing: Role | null = null;

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    display_name: [''],
    description: [''],
    is_super: [false],
  });

  readonly columns: STColumn[] = [
    {
      title: 'Role Name',
      index: 'name',
      className: (item: Role) =>
        item.id === this.selectedRoleId() ? 'roles-page__selected-cell' : '',
    },
    {
      title: 'Display Name',
      index: 'display_name',
      format: (item: Role) => item.display_name ?? '-',
    },
    { title: 'Description', index: 'description' },
    {
      title: 'Actions',
      fixed: 'right',
      width: '132px',
      buttons: [
        {
          icon: 'setting',
          tooltip: 'Permission Settings',
          click: (item: Role) => this.selectRole(item),
        },
        {
          icon: 'edit',
          tooltip: 'Edit',
          iif: () => this.canUpdate(),
          click: (item: Role) => this.openForm(item),
        },
        {
          icon: 'delete',
          tooltip: 'Delete',
          className: 'text-error',
          iif: (item: Role) => this.canDelete() && !item.is_system,
          pop: 'Delete this role?',
          click: (item: Role) => this.remove(item),
        },
      ],
    },
  ];

  readonly saveRoleMutation = injectMutation(() => ({
    mutationFn: (payload: SaveRolePayload) =>
      lastValueFrom(
        payload.editing
          ? this.rolesService.update(payload.editing.id, payload.data)
          : this.rolesService.create(payload.data as CreateRole),
      ),
    onSuccess: (_data, payload) => {
      this.queryClient.invalidateQueries({ queryKey: queryKeys.roles.all });
      this.msg.success(payload.editing ? 'Role updated' : 'Role created');
      this.closeForm();
      this.table.reload();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Save role failed'));
    },
  }));

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.rolesService.delete(id)),
    onSuccess: () => {
      this.queryClient.invalidateQueries({ queryKey: queryKeys.roles.all });
      if (this.selectedRoleId()) {
        this.selectedRoleId.set(null);
      }
      this.msg.success('Role deleted');
      this.table.reload();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Delete role failed'));
    },
  }));

  readonly savePermissionsMutation = injectMutation(() => ({
    mutationFn: (payload: { roleId: number; items: BulkPermissionItem[] }) =>
      lastValueFrom(this.rolesService.bulkPermissions(payload.roleId, payload.items)),
    onSuccess: (_data, payload) => {
      this.queryClient.invalidateQueries({ queryKey: queryKeys.roles.detail(payload.roleId) });
      this.msg.success('Role permissions updated');
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Update permissions failed'));
    },
  }));

  readonly selectedRolePermissionIds = computed(() =>
    (this.roleDetailQuery.data()?.rolePermissions ?? []).map((it) => it.permission.id),
  );

  readonly selectedRolePermissionKeyIds = computed(() =>
    this.selectedRolePermissionIds().map((id) => String(id)),
  );

  get selectedRoleName(): string | null {
    return this.roleDetailQuery.data()?.name ?? null;
  }

  get roleSelected(): boolean {
    return !!this.selectedRoleId();
  }

  onTableAction(type: DataTableActionEmit): void {
    if (type === 'add' && this.canCreate()) {
      this.openForm();
    }
  }

  openForm(role?: Role): void {
    if (role && !this.canUpdate()) return;
    if (!role && !this.canCreate()) return;

    this.editing = role ?? null;
    this.form.reset({
      name: role?.name ?? '',
      display_name: role?.display_name ?? '',
      description: role?.description ?? '',
      is_super: role?.is_super ?? false,
    });
    this.modalVisible = true;
  }

  closeForm(): void {
    this.modalVisible = false;
    this.editing = null;
  }

  saveRole(): void {
    Object.values(this.form.controls).forEach((control) => {
      control.markAsDirty();
      control.updateValueAndValidity();
    });
    if (this.form.invalid) return;

    const { name, display_name, description, is_super } = this.form.getRawValue();
    this.saveRoleMutation.mutate({
      editing: this.editing,
      data: {
        name,
        display_name: display_name || undefined,
        description: description || undefined,
        is_super,
      },
    });
  }

  selectRole(role: Role): void {
    this.selectedRoleId.set(role.id);
  }

  remove(role: Role): void {
    if (!this.canDelete()) return;
    this.deleteMutation.mutate(role.id);
  }

  savePermissions(nextCheckedKeys: Array<string | number>): void {
    const roleId = this.selectedRoleId();
    if (roleId == null || !this.canUpdate()) return;

    const previous = new Set(this.selectedRolePermissionIds());
    const next = new Set(nextCheckedKeys.map((key) => Number(key)));
    const payload: BulkPermissionItem[] = [];

    next.forEach((id) => {
      if (!previous.has(id)) {
        payload.push({ permission_id: id, action: 'assign' });
      }
    });
    previous.forEach((id) => {
      if (!next.has(id)) {
        payload.push({ permission_id: id, action: 'remove' });
      }
    });

    if (!payload.length) {
      this.msg.info('No permission changes to save');
      return;
    }

    this.savePermissionsMutation.mutate({ roleId, items: payload });
  }
}
