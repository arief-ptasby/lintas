import { HttpHeaders, HttpResponseBase } from '@angular/common/http';
import { Injector, inject } from '@angular/core';
import { Router } from '@angular/router';
import { DA_SERVICE_TOKEN } from '@delon/auth';
import { ALAIN_I18N_TOKEN } from '@delon/theme';
import { NzNotificationService } from 'ng-zorro-antd/notification';

export interface ReThrowHttpError {
  body: unknown;
  _throw: true;
}

const CODEMESSAGE: Record<number, string> = {
  200: 'The server returned the requested data successfully.',
  201: 'Create or update succeeded.',
  202: 'A request has been queued for processing (async task).',
  204: 'Delete succeeded.',
  400: 'The request was invalid and no create/update was performed.',
  401: 'Unauthorized (invalid token, username, or password).',
  403: 'Forbidden.',
  404: 'The requested record was not found.',
  406: 'Not acceptable.',
  410: 'The requested resource is permanently gone.',
  422: 'Validation failed while creating an object.',
  500: 'Internal server error. Please check the server.',
  502: 'Bad gateway.',
  503: 'Service unavailable. The server is overloaded or under maintenance.',
  504: 'Gateway timeout.',
};

function goTo(injector: Injector, url: string): void {
  setTimeout(() => injector.get(Router).navigateByUrl(url));
}

export function toLogin(injector: Injector): void {
  injector
    .get(NzNotificationService)
    .error(`Not logged in or session expired. Please log in again.`, ``);
  goTo(injector, injector.get(DA_SERVICE_TOKEN).login_url!);
}

export function getAdditionalHeaders(headers?: HttpHeaders): Record<string, string> {
  const res: Record<string, string> = {};
  const lang = inject(ALAIN_I18N_TOKEN).currentLang;
  if (!headers?.has('Accept-Language') && lang) {
    res['Accept-Language'] = lang;
  }

  return res;
}

export function checkStatus(injector: Injector, ev: HttpResponseBase): void {
  if ((ev.status >= 200 && ev.status < 300) || ev.status === 401) {
    return;
  }

  const errortext = CODEMESSAGE[ev.status] || ev.status.toString();
  injector.get(NzNotificationService).error(`Request error ${ev.status}: ${ev.url}`, errortext);
}
