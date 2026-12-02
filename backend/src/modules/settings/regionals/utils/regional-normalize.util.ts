export function normalizeRegionalCode(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toUpperCase();
}

export function normalizeTerminals(terminals: string[]): string[] {
  return terminals
    .map((terminal) => normalizeRegionalCode(terminal))
    .filter((terminal) => terminal !== '');
}

export function parseTerminalsInput(input: string[] | string): string[] {
  const items = Array.isArray(input) ? input : input.split(',');
  return normalizeTerminals(items);
}
