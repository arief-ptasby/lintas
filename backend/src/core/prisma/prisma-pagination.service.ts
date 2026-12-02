import { Injectable } from '@nestjs/common';
import { ClassConstructor, plainToInstance } from 'class-transformer';
import { PaginatedResult } from '../../common/dto/pagination.dto';
import { PrismaService } from './prisma.service';

export type PaginateOptions = {
  page?: number | string;
  perPage?: number | string;
  entity?: ClassConstructor<unknown>;
  path?: string;
};

function isPrismaDecimal(value: unknown): value is { toNumber: () => number } {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { toNumber?: unknown }).toNumber === 'function' &&
    typeof (value as { toFixed?: unknown }).toFixed === 'function'
  );
}

/** Convert Prisma.Decimal (and nested) so class-transformer does not call `new Decimal(undefined)`. */
function sanitizeForTransform<T>(value: T): T {
  if (isPrismaDecimal(value)) {
    return value.toNumber() as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeForTransform(item)) as T;
  }
  if (value instanceof Date) {
    return value;
  }
  if (typeof value === 'object' && value !== null) {
    const out: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value)) {
      out[key] = sanitizeForTransform(nested);
    }
    return out as T;
  }
  return value;
}

@Injectable()
export class PrismaPaginationService {
  constructor(private readonly prisma: PrismaService) {}

  private buildMeta<T>(
    data: T[],
    totalFiltered: number,
    totalAll: number,
    page: number,
    perPage: number,
    params: Record<string, unknown>,
    path?: string,
  ): PaginatedResult<T> {
    const effectivePerPage = perPage === -1 ? totalFiltered : perPage;
    const lastPage = Math.max(1, Math.ceil(totalFiltered / (effectivePerPage || 1)));

    const buildUrl = (targetPage: number): string | null => {
      if (!path) return null;

      const qs = new URLSearchParams();
      qs.set('page', String(targetPage));
      qs.set('per_page', String(perPage));

      Object.entries(params).forEach(([key, value]) => {
        if (key !== 'page' && key !== 'per_page' && value != null && value !== '') {
          qs.set(key, String(value));
        }
      });

      return `${path}?${qs.toString()}`;
    };

    return {
      data,
      params,
      current_page: page,
      last_page: lastPage,
      total: totalFiltered,
      total_all: totalAll,
      total_filtered: totalFiltered,
      per_page: effectivePerPage,
      first_page_url: buildUrl(1),
      last_page_url: buildUrl(lastPage),
      next_page_url: page < lastPage ? buildUrl(page + 1) : null,
      prev_page_url: page > 1 ? buildUrl(page - 1) : null,
    };
  }

  async paginate<T, K extends Record<string, unknown>>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    model: any,
    args: K = {} as K,
    options: PaginateOptions = {},
    params: Record<string, unknown> = {},
  ): Promise<PaginatedResult<T>> {
    const page = Number(options.page) || 1;
    const perPage = Number(options.perPage) || 10;
    const fetchAll = perPage === -1;
    const skip = fetchAll ? undefined : perPage * (page - 1);

    const where = args.where;

    const [totalFiltered, totalAll, rows] = await Promise.all([
      model.count({ where }),
      model.count(),
      model.findMany({
        ...args,
        take: fetchAll ? undefined : perPage,
        skip,
      }),
    ]);

    let data = rows as T[];
    if (options.entity) {
      data = plainToInstance(options.entity, sanitizeForTransform(rows)) as T[];
    }

    return this.buildMeta(data, totalFiltered, totalAll, page, perPage, params, options.path);
  }

  async paginateRaw<T>(
    query: string,
    params: Record<string, unknown> = {},
    options: PaginateOptions = {},
  ): Promise<PaginatedResult<T>> {
    const page = Number(params.page ?? options.page) || 1;
    const perPage = Number(params.per_page ?? options.perPage) || 10;
    const fetchAll = perPage === -1;
    const offset = (page - 1) * perPage;

    const normalized = query.replace(/\r?\n|\r/g, ' ').trim();
    const countQuery = normalized.replace(
      /SELECT[\s\S]*?FROM/i,
      'SELECT COUNT(*) OVER()::int AS total_count FROM',
    );
    const paginationSql = fetchAll ? '' : ' LIMIT $1 OFFSET $2';

    const [countRows, rows] = await this.prisma.$transaction([
      this.prisma.$queryRawUnsafe<[{ total_count: number }]>(countQuery),
      fetchAll
        ? this.prisma.$queryRawUnsafe<unknown[]>(normalized)
        : this.prisma.$queryRawUnsafe<unknown[]>(normalized + paginationSql, perPage, offset),
    ]);

    const total = countRows[0]?.total_count ?? 0;

    let data = rows as T[];
    if (options.entity) {
      data = plainToInstance(options.entity, sanitizeForTransform(rows)) as T[];
    }

    return this.buildMeta(data, total, total, page, perPage, params, options.path);
  }
}
