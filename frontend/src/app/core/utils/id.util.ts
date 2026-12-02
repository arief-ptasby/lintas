export function parseRouteId(value: string | number | null | undefined): number | undefined {
  if (value === null || value === undefined || value === 'new' || value === '') {
    return undefined;
  }
  const id = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(id) ? id : undefined;
}

export function emptyNumberToUndefined(value: number | null | undefined): number | undefined {
  return value == null ? undefined : value;
}
