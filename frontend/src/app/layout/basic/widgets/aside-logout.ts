import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from '@core';
import { ACLService } from '@delon/acl';
import { DA_SERVICE_TOKEN } from '@delon/auth';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
  selector: 'aside-logout',
  template: `
    <button type="button" class="alain-default__aside-logout" (click)="logout()">
      <nz-icon nzType="logout" />
      <span class="alain-default__aside-logout-label">Logout</span>
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NzIconModule],
})
export class AsideLogout {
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
