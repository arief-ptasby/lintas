import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ViewChild,
  computed,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import { PERMISSIONS, SessionService, mutationErrorMessage, User, UsersService } from '@core';
import { STColumn } from '@delon/abc/st';
import {
  DataTableActionInput,
  DataTableActionEmit,
  LintasDataTableCardComponent,
  SHARED_IMPORTS,
} from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-users',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, LintasDataTableCardComponent],
  templateUrl: './users.component.html',
})
export class UsersComponent {
  @ViewChild('table') private readonly table!: LintasDataTableCardComponent;

  private readonly usersService = inject(UsersService);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly canViewRoles = computed(() =>
    this.session.hasPermission(PERMISSIONS.USER_MANAGEMENT.ROLES.READ),
  );

  get tableActions(): DataTableActionInput[] {
    const actions: DataTableActionInput[] = [{ type: 'add', label: 'Add User', primary: true }];
    if (this.canViewRoles()) {
      actions.push({ type: 'roles', label: 'Roles', icon: 'team' });
    }
    actions.push({ type: 'refresh' });
    return actions;
  }

  readonly tableUrl = 'user-management/users';

  columns: STColumn[] = [
    { title: 'Username', index: 'username', width: '120px' },
    { title: 'Name', index: 'name' },
    { title: 'Email', index: 'email' },
    { title: 'Regional', index: 'regional.code', width: '120px' },
    { title: 'Terminal', index: 'terminal.name', width: '140px' },
    { title: 'Position', index: 'position', width: '120px' },
    { title: 'Active', index: 'is_active', type: 'yn', width: '80px' },
    {
      title: 'Actions',
      fixed: 'right',
      width: '120px',
      buttons: [
        {
          icon: 'eye',
          tooltip: 'View',
          click: (item: User) => this.view(item),
        },
        {
          icon: 'edit',
          tooltip: 'Edit',
          click: (item: User) => this.edit(item),
        },
        {
          icon: 'delete',
          tooltip: 'Delete',
          className: 'text-error',
          pop: 'Delete this user?',
          click: (item: User) => this.remove(item),
        },
      ],
    },
  ];

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.usersService.delete(id)),
    onSuccess: () => {
      this.msg.success('User deleted');
      this.table.reload();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Delete failed'));
    },
  }));

  onTableAction(type: DataTableActionEmit): void {
    if (type === 'add') {
      this.router.navigate(['/users/new']);
      return;
    }
    if (type === 'roles') {
      this.router.navigate(['/roles']);
    }
  }

  view(user: User): void {
    this.router.navigate(['/users', user.id]);
  }

  edit(user: User): void {
    this.router.navigate(['/users', user.id, 'edit']);
  }

  remove(user: User): void {
    this.deleteMutation.mutate(user.id);
  }
}
