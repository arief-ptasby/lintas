import { Platform } from '@angular/cdk/platform';
import { registerLocaleData } from '@angular/common';
import { HttpContext } from '@angular/common/http';
import ngEn from '@angular/common/locales/en';
import ngId from '@angular/common/locales/id';
import { Injectable, inject } from '@angular/core';
import {
  AlainI18nBaseService,
  DelonLocaleService,
  IGNORE_BASE_URL,
  SettingsService,
  _HttpClient,
  en_US as delonEnUS,
  id_ID as delonIdID,
} from '@delon/theme';
import { id as dfId, enUS as dfEn } from 'date-fns/locale';
import { NzSafeAny } from 'ng-zorro-antd/core/types';
import { NzI18nService, en_US as zorroEnUS, id_ID as zorroIdID } from 'ng-zorro-antd/i18n';
import { Observable, of } from 'rxjs';

interface LangConfigData {
  abbr: string;
  text: string;
  ng: NzSafeAny;
  zorro: NzSafeAny;
  date: NzSafeAny;
  delon: NzSafeAny;
}

const DEFAULT = 'en-US';
const LANGS: Record<string, LangConfigData> = {
  'en-US': {
    text: 'English',
    ng: ngEn,
    zorro: zorroEnUS,
    date: dfEn,
    delon: delonEnUS,
    abbr: 'EN',
  },
  'id-ID': {
    text: 'Bahasa Indonesia',
    ng: ngId,
    zorro: zorroIdID,
    date: dfId,
    delon: delonIdID,
    abbr: 'ID',
  },
};

@Injectable({ providedIn: 'root' })
export class I18NService extends AlainI18nBaseService {
  private readonly http = inject(_HttpClient);
  private readonly settings = inject(SettingsService);
  private readonly nzI18nService = inject(NzI18nService);
  private readonly delonLocaleService = inject(DelonLocaleService);
  private readonly platform = inject(Platform);

  protected override _defaultLang = DEFAULT;
  private readonly _langs = Object.keys(LANGS).map((code) => {
    const item = LANGS[code];
    return { code, text: item.text, abbr: item.abbr };
  });

  constructor() {
    super();

    const defaultLang = this.getDefaultLang();
    this._defaultLang = this._langs.some((w) => w.code === defaultLang) ? defaultLang : DEFAULT;
  }

  private getDefaultLang(): string {
    if (!this.platform.isBrowser) {
      return DEFAULT;
    }

    if (this.settings.layout.lang) {
      return this.settings.layout.lang;
    }

    const stored = localStorage.getItem('site-lang');
    if (stored && LANGS[stored]) {
      return stored;
    }

    const browserLang = (navigator.languages?.[0] ?? navigator.language ?? DEFAULT).toLowerCase();
    if (browserLang.startsWith('id')) {
      return 'id-ID';
    }

    return DEFAULT;
  }

  loadLangData(lang: string): Observable<NzSafeAny> {
    if (!LANGS[lang]) {
      return of({});
    }

    const url = `./assets/i18n/${lang}.json`;
    return this.http.get(url, null, {
      context: new HttpContext().set(IGNORE_BASE_URL, true),
    });
  }

  use(lang: string, data: Record<string, unknown>): void {
    if (!LANGS[lang] || this._currentLang === lang) {
      return;
    }

    this._data = this.flatData(data, []);

    const item = LANGS[lang];
    registerLocaleData(item.ng);
    this.nzI18nService.setLocale(item.zorro);
    this.nzI18nService.setDateLocale(item.date);
    this.delonLocaleService.setLocale(item.delon);
    this._currentLang = lang;

    if (this.platform.isBrowser) {
      localStorage.setItem('site-lang', lang);
    }

    this._change$.next(lang);
  }

  getLangs(): Array<{ code: string; text: string; abbr: string }> {
    return this._langs;
  }
}
