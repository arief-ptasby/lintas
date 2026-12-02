export function mutationErrorMessage(err: unknown, fallback: string): string {
  const error = err as { error?: { message?: string | string[] } };
  const message = error?.error?.message;
  return (Array.isArray(message) ? message[0] : message) ?? fallback;
}
