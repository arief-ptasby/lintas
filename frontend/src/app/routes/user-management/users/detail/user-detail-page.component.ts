import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  inject,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  injectUserDetailQuery,
  mutationErrorMessage,
  parseRouteId,
  PERMISSIONS,
  queryKeys,
  SessionService,
  User,
  UsersService,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { SHARED_IMPORTS } from '@shared';
import { QueryClient, injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDate(value?: string | null): string {
  if (!value) return '-';
  return value.slice(0, 10);
}

function displayValue(value?: string | number | null): string {
  if (value === null || value === undefined || value === '') return '-';
  return String(value);
}

function roleLabel(user: User): string {
  if (user.is_superadmin || user.role?.is_super) return 'Super Admin';
  return user.role?.display_name ?? user.role?.name ?? 'User';
}

@Component({
  selector: 'app-user-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule],
  templateUrl: './user-detail-page.component.html',
  styleUrls: ['./user-detail-page.component.less'],
})
export class UserDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly usersService = inject(UsersService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);
  private readonly queryClient = inject(QueryClient);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly fb = inject(FormBuilder);

  readonly headerActions = viewChild<TemplateRef<void>>('headerActionsTpl');

  readonly permissions = PERMISSIONS.USER_MANAGEMENT.USERS;

  readonly userId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly userQuery = injectUserDetailQuery(() => this.userId());

  readonly canUpdate = computed(() => this.session.hasPermission(this.permissions.UPDATE));
  readonly canDelete = computed(() => this.session.hasPermission(this.permissions.DELETE));

  readonly getInitials = getInitials;
  readonly formatDate = formatDate;
  readonly displayValue = displayValue;
  readonly roleLabel = roleLabel;

  resetPasswordVisible = false;
  readonly resetPasswordForm = this.fb.nonNullable.group({
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required]],
  });

  get user() {
    return this.userQuery.data();
  }

  readonly updateMutation = injectMutation(() => ({
    mutationFn: (payload: { id: number; data: { is_active?: boolean; password?: string } }) =>
      lastValueFrom(this.usersService.update(payload.id, payload.data)),
    onSuccess: () => {
      const id = this.userId();
      if (id) {
        this.queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(id) });
      }
      this.msg.success('User updated');
      this.closeResetPasswordModal();
      this.cdr.markForCheck();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Update failed'));
    },
  }));

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.usersService.delete(id)),
    onSuccess: () => {
      this.msg.success('User deleted');
      this.router.navigate(['/users']);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Delete failed'));
    },
  }));

  edit(): void {
    const id = this.userId();
    if (id) {
      this.router.navigate(['/users', id, 'edit']);
    }
  }

  openResetPasswordModal(): void {
    this.resetPasswordForm.reset();
    this.resetPasswordVisible = true;
    this.cdr.markForCheck();
  }

  closeResetPasswordModal(): void {
    this.resetPasswordVisible = false;
    this.resetPasswordForm.reset();
    this.cdr.markForCheck();
  }

  submitResetPassword(): void {
    const { password, confirmPassword } = this.resetPasswordForm.getRawValue();
    if (password !== confirmPassword) {
      this.msg.error('Passwords do not match');
      return;
    }

    if (this.resetPasswordForm.invalid) {
      Object.values(this.resetPasswordForm.controls).forEach((control) => {
        control.markAsDirty();
        control.updateValueAndValidity();
      });
      return;
    }

    const id = this.userId();
    if (!id) return;

    this.updateMutation.mutate({ id, data: { password } });
  }

  toggleActive(): void {
    const item = this.user;
    const id = this.userId();
    if (!item || !id) return;

    this.updateMutation.mutate({ id, data: { is_active: !item.is_active } });
  }

  remove(): void {
    const id = this.userId();
    if (id) {
      this.deleteMutation.mutate(id);
    }
  }
}
