import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  CreateUser,
  emptyNumberToUndefined,
  injectRegionalsListQuery,
  injectRolesListQuery,
  injectTerminalsListQuery,
  injectUserDetailQuery,
  parseRouteId,
  TerminalSummary,
  UpdateUser,
  UsersService,
  mutationErrorMessage,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

function emptyToUndefined(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

@Component({
  selector: 'app-user-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, LintasSelectComponent],
  templateUrl: './user-form-page.component.html',
  styleUrls: ['./user-form-page.component.less'],
})
export class UserFormPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly usersService = inject(UsersService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly rolesQuery = injectRolesListQuery();
  readonly regionalsQuery = injectRegionalsListQuery();
  readonly selectedRegionalId = signal<number | undefined>(undefined);
  readonly terminalsQuery = injectTerminalsListQuery(() => this.selectedRegionalId());

  readonly userId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly isEdit = computed(() => !!this.userId());
  readonly userQuery = injectUserDetailQuery(() => this.userId());

  form = this.fb.nonNullable.group({
    username: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    name: ['', [Validators.required]],
    password: ['', [Validators.minLength(6)]],
    role_id: [null as number | null, [Validators.required]],
    phone: [''],
    regional_id: [null as number | null],
    terminal_id: [null as number | null],
    position: [''],
    is_superadmin: [false],
    is_active: [true],
  });

  constructor() {
    this.form.controls.regional_id.valueChanges.subscribe((value) => {
      const regionalId = emptyNumberToUndefined(value);
      this.selectedRegionalId.set(regionalId);
      if (!regionalId) {
        this.form.controls.terminal_id.setValue(null);
        this.form.controls.terminal_id.disable();
      } else {
        this.form.controls.terminal_id.enable();
      }
    });

    effect(() => {
      const user = this.userQuery.data();
      if (!user || !this.isEdit()) {
        return;
      }

      this.selectedRegionalId.set(user.regional_id ?? undefined);
      this.form.patchValue({
        username: user.username,
        email: user.email,
        name: user.name,
        role_id: user.role_id,
        phone: user.phone ?? '',
        regional_id: user.regional_id ?? null,
        terminal_id: user.terminal_id ?? null,
        position: user.position ?? '',
        is_superadmin: user.is_superadmin,
        is_active: user.is_active,
      });
      this.form.controls.username.disable();
      if (!user.regional_id) {
        this.form.controls.terminal_id.disable();
      }
      this.cdr.markForCheck();
    });
  }

  get roleOptions() {
    return (this.rolesQuery.data()?.data ?? []).map((role) => ({
      value: role.id,
      label: role.display_name ?? role.name,
    }));
  }

  get regionalOptions() {
    return (this.regionalsQuery.data()?.data ?? []).map((regional) => ({
      value: regional.id,
      label: `${regional.code} — ${regional.name}`,
    }));
  }

  get terminalOptions() {
    return (this.terminalsQuery.data()?.data ?? []).map((terminal: TerminalSummary) => ({
      value: terminal.id,
      label: terminal.name,
    }));
  }

  readonly saveMutation = injectMutation(() => ({
    mutationFn: async () => {
      const raw = this.form.getRawValue();
      const roleId = emptyNumberToUndefined(raw.role_id);
      if (!roleId) {
        throw new Error('Role is required');
      }

      const regionalId = emptyNumberToUndefined(raw.regional_id);
      const terminalId = emptyNumberToUndefined(raw.terminal_id);

      if (this.isEdit()) {
        const id = this.userId();
        if (!id) throw new Error('Invalid user id');

        const payload: UpdateUser = {
          email: raw.email,
          name: raw.name,
          role_id: roleId,
          phone: emptyToUndefined(raw.phone),
          regional_id: regionalId ?? null,
          terminal_id: terminalId ?? null,
          position: emptyToUndefined(raw.position),
          is_superadmin: raw.is_superadmin,
          is_active: raw.is_active,
        };

        if (raw.password?.trim()) {
          payload.password = raw.password;
        }

        return lastValueFrom(this.usersService.update(id, payload));
      }

      if (!raw.password?.trim()) {
        throw new Error('Password is required');
      }

      const payload: CreateUser = {
        username: raw.username,
        email: raw.email,
        name: raw.name,
        password: raw.password,
        role_id: roleId,
        phone: emptyToUndefined(raw.phone),
        regional_id: regionalId,
        terminal_id: terminalId,
        position: emptyToUndefined(raw.position),
        is_superadmin: raw.is_superadmin,
      };

      return lastValueFrom(this.usersService.create(payload));
    },
    onSuccess: (user) => {
      this.msg.success(this.isEdit() ? 'User updated' : 'User created');
      this.router.navigate(['/users', user.id]);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Save failed'));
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
    const id = this.userId();
    if (id) {
      this.router.navigate(['/users', id]);
      return;
    }
    this.router.navigate(['/users']);
  }
}
