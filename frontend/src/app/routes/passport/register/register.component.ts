import { HttpContext } from '@angular/common/http';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { StartupService } from '@core';
import { ReuseTabService } from '@delon/abc/reuse-tab';
import { ALLOW_ANONYMOUS, DA_SERVICE_TOKEN } from '@delon/auth';
import { _HttpClient } from '@delon/theme';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { finalize } from 'rxjs';

@Component({
  selector: 'passport-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    NzAlertModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzIconModule,
  ],
})
export class UserRegisterComponent {
  private readonly router = inject(Router);
  private readonly http = inject(_HttpClient);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly tokenService = inject(DA_SERVICE_TOKEN);
  private readonly startupSrv = inject(StartupService);
  private readonly reuseTabService = inject(ReuseTabService, { optional: true });

  form = inject(FormBuilder).nonNullable.group({
    username: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    name: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  error = '';
  loading = false;

  submit(): void {
    this.error = '';
    Object.keys(this.form.controls).forEach((key) => {
      const control = (this.form.controls as Record<string, AbstractControl>)[key];
      control.markAsDirty();
      control.updateValueAndValidity();
    });
    if (this.form.invalid) {
      return;
    }

    this.loading = true;
    this.cdr.detectChanges();
    this.http
      .post('/register', this.form.getRawValue(), null, {
        context: new HttpContext().set(ALLOW_ANONYMOUS, true),
      })
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (res) => {
          if (res.msg !== 'ok') {
            this.error = res.msg;
            this.cdr.detectChanges();
            return;
          }
          this.reuseTabService?.clear();
          res.user.expired = +new Date() + 1000 * 60 * 5;
          this.tokenService.set(res.user);
          this.startupSrv.load().subscribe(() => {
            this.router.navigateByUrl('/dashboard');
          });
        },
        error: (err) => {
          this.error = err?.error?.message?.[0] ?? err?.error?.message ?? 'Registration failed';
          this.cdr.detectChanges();
        },
      });
  }
}
