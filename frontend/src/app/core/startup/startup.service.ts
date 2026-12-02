import {
  EnvironmentProviders,
  Injectable,
  Provider,
  inject,
  provideAppInitializer,
} from '@angular/core';
import { Router } from '@angular/router';
import { ACLService } from '@delon/acl';
import { ALAIN_I18N_TOKEN, SettingsService, TitleService, _HttpClient } from '@delon/theme';
import type { NzSafeAny } from 'ng-zorro-antd/core/types';
import { Observable, catchError, map, of, switchMap } from 'rxjs';

import { I18NService } from '../i18n/i18n.service';
import { AppUser } from '../models/user-management/app-user.model';
import { NavService } from '../navigation/nav.service';
import { SessionService } from '../services/auth/session.service';

/**
 * Used for application startup
 * Generally used to get the basic data of the application, like: Menu Data, User Data, etc.
 */
export function provideStartup(): Array<Provider | EnvironmentProviders> {
  return [
    StartupService,
    provideAppInitializer(() => {
      const initializerFn = (
        (startupService: StartupService) => () =>
          startupService.load()
      )(inject(StartupService));
      return initializerFn();
    }),
  ];
}

@Injectable()
export class StartupService {
  private readonly settingService = inject(SettingsService);
  private readonly sessionService = inject(SessionService);
  private readonly navService = inject(NavService);
  private readonly aclService = inject(ACLService);
  private readonly titleService = inject(TitleService);
  private readonly http = inject(_HttpClient);
  private readonly router = inject(Router);
  private readonly i18n = inject<I18NService>(ALAIN_I18N_TOKEN);

  private appData$ = this.http.get('app').pipe(
    catchError((res: NzSafeAny) => {
      console.warn(`StartupService.load: Network request failed`, res);
      setTimeout(() => this.router.navigateByUrl(`/exception/500`));
      return of({});
    }),
  );

  load(): Observable<void> {
    const defaultLang = this.i18n.defaultLang;
    return this.i18n.loadLangData(defaultLang).pipe(
      switchMap((langData: NzSafeAny) => {
        this.i18n.use(defaultLang, langData);
        return this.appData$;
      }),
      map((res: NzSafeAny) => this.handleAppData(res)),
    );
  }

  private handleAppData(res: NzSafeAny): void {
    if (res.app) {
      this.settingService.setApp(res.app);
    }

    const user = this.normalizeUser(res.user);
    this.sessionService.setUser(user);
    this.applyAcl(user);
    this.navService.refreshMainMenu();
    this.titleService.suffix = res.app?.name;
  }

  private normalizeUser(raw: NzSafeAny): AppUser | null {
    if (!raw || raw.role === null) {
      return null;
    }

    return {
      name: raw.name ?? 'Guest',
      email: raw.email ?? '',
      avatar: raw.avatar,
      role: raw.role ?? null,
      is_superadmin: raw.is_superadmin ?? false,
      permissions: raw.permissions ?? [],
    };
  }

  private applyAcl(user: AppUser | null): void {
    const abilities = user?.permissions ?? [];

    if (user?.is_superadmin) {
      this.aclService.setFull(true);
      return;
    }

    this.aclService.setFull(false);
    this.aclService.set({ ability: abilities });
  }
}
