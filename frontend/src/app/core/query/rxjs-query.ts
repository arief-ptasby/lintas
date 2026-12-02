import { lastValueFrom, Observable } from 'rxjs';

export function toQueryFn<T>(source: Observable<T>): () => Promise<T> {
  return () => lastValueFrom(source);
}
