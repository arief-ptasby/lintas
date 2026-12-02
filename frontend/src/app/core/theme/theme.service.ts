import { Platform } from '@angular/cdk/platform';
import { DOCUMENT } from '@angular/common';
import {
  EnvironmentProviders,
  Injectable,
  Provider,
  Renderer2,
  RendererFactory2,
  inject,
  provideAppInitializer,
  signal,
} from '@angular/core';
import { AlainConfigService } from '@delon/util/config';

export type AppTheme = 'dark' | 'light';
export type AppDensity = 'compact' | 'default';

const THEME_STORAGE_KEY = 'site-theme';
const DENSITY_STORAGE_KEY = 'site-density';
const STYLE_LINK_ID = 'site-theme-style';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly platform = inject(Platform);
  private readonly configSrv = inject(AlainConfigService);
  private readonly renderer: Renderer2;

  readonly theme = signal<AppTheme>('dark');
  readonly density = signal<AppDensity>('default');

  constructor() {
    this.renderer = inject(RendererFactory2).createRenderer(null, null);
  }

  init(): void {
    if (!this.platform.isBrowser) {
      return;
    }

    localStorage.setItem(DENSITY_STORAGE_KEY, 'default');
    this.apply(this.resolveInitialTheme(), false);
  }

  toggle(): void {
    this.setTheme(this.theme() === 'dark' ? 'light' : 'dark');
  }

  setTheme(theme: AppTheme): void {
    this.apply(theme, true);
  }

  private resolveInitialTheme(): AppTheme {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);

    if (!stored) {
      return 'dark';
    }

    if (stored === 'compact') {
      return 'dark';
    }

    if (stored === 'default') {
      return 'light';
    }

    if (stored === 'dark' || stored === 'light') {
      return stored;
    }

    return 'dark';
  }

  private apply(theme: AppTheme, persist: boolean): void {
    if (!this.platform.isBrowser) {
      return;
    }

    this.theme.set(theme);
    this.density.set('default');

    const dataTheme = theme === 'dark' ? 'dark' : 'light';
    this.renderer.setAttribute(this.doc.body, 'data-theme', dataTheme);
    this.renderer.setAttribute(this.doc.documentElement, 'data-theme-boot', theme);
    this.renderer.removeAttribute(this.doc.documentElement, 'data-density');

    this.syncRuntimeStylesheet(theme);

    if (persist) {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
      localStorage.setItem(DENSITY_STORAGE_KEY, 'default');
    }

    this.configSrv.set('chart', { theme: theme === 'dark' ? 'dark' : '' });
  }

  private syncRuntimeStylesheet(theme: AppTheme): void {
    const existing = this.doc.getElementById(STYLE_LINK_ID);
    existing?.remove();

    const href = theme === 'dark' ? 'assets/style.dark.css' : null;

    if (!href) {
      return;
    }

    const link = this.doc.createElement('link');
    link.type = 'text/css';
    link.rel = 'stylesheet';
    link.id = STYLE_LINK_ID;
    link.href = href;
    this.doc.body.append(link);
  }
}

export function provideTheme(): Array<Provider | EnvironmentProviders> {
  return [
    provideAppInitializer(() => {
      inject(ThemeService).init();
    }),
  ];
}
