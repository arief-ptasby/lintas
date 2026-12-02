import { Environment } from '@delon/theme';

export const environment = {
  production: true,
  useHash: true,
  api: {
    baseUrl: 'https://lintas-dev-api.patralogistik.net/api/v1/',
    refreshTokenEnabled: true,
    refreshTokenType: 'auth-refresh',
  },
} as Environment;
