export const CACHE_ROOT_PREFIX = 'lms:v1';

export const DEFAULT_MASTER_DATA_TTL_SECONDS = 86_400;

export function buildCacheKey(domain: string, entity: string, scope: string, param?: string | number): string {
  const value = param === undefined ? undefined : String(param);
  return value
    ? `${CACHE_ROOT_PREFIX}:${domain}:${entity}:${scope}:${value}`
    : `${CACHE_ROOT_PREFIX}:${domain}:${entity}:${scope}`;
}
