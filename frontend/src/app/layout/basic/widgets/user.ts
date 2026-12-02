import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from '@core';
import { ACLService } from '@delon/acl';
import { DA_SERVICE_TOKEN } from '@delon/auth';
import { SettingsService } from '@delon/theme';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzDropdownModule } from 'ng-zorro-antd/dropdown';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMenuModule } from 'ng-zorro-antd/menu';

@Component({
  selector: 'header-user',
  template: `
    <div
      class="alain-default__nav-item lms-header-user"
      nz-dropdown
      nzPlacement="bottomRight"
      [nzDropdownMenu]="userMenu"
    >
      <nz-avatar [nzSrc]="user.avatar" nzSize="small" />
      <span class="lms-header-user__name">{{ user.name }}</span>
      <nz-icon nzType="down" class="lms-header-user__chevron" />
    </div>
    <nz-dropdown-menu #userMenu="nzDropdownMenu">
      <div nz-menu class="width-sm">
        <div nz-menu-item (click)="logout()">
          <nz-icon nzType="logout" class="mr-sm" />
          Logout
        </div>
      </div>
    </nz-dropdown-menu>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NzDropdownModule, NzMenuModule, NzIconModule, NzAvatarModule],
  styles: `
    .lms-header-user {
      display: inline-flex;
      gap: 8px;
      align-items: center;
      padding: 4px 8px;
      border-radius: var(--radius, 6px);
      cursor: pointer;
      transition: background-color 0.15s ease;

      &:hover {
        background: var(--accent, rgb(0 0 0 / 6%));
      }
    }

    .lms-header-user__name {
      max-width: 120px;
      overflow: hidden;
      font-size: 13px;
      font-weight: 500;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .lms-header-user__chevron {
      font-size: 10px;
      opacity: 0.6;
    }
  `,
})
export class HeaderUser {
  protected readonly user = inject(SettingsService).user;
  private readonly router = inject(Router);
  private readonly tokenService = inject(DA_SERVICE_TOKEN);
  private readonly sessionService = inject(SessionService);
  private readonly aclService = inject(ACLService);

  protected logout(): void {
    this.sessionService.setUser(null);
    this.aclService.setFull(false);
    this.aclService.set({ ability: [] });
    this.tokenService.clear();
    this.router.navigateByUrl(this.tokenService.login_url!);
  }
}
