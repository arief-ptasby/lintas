import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class PaginationDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  per_page?: number = 10;

  @ApiPropertyOptional({ description: 'Search query' })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({ example: 'name.asc', description: 'Sort as field.direction (asc|desc)' })
  @IsOptional()
  @IsString()
  sort?: string;
}

export interface PaginatedResult<T> {
  data: T[];
  params: Record<string, unknown>;
  current_page: number;
  last_page: number;
  /** @deprecated Use total_filtered instead */
  total: number;
  total_all: number;
  total_filtered: number;
  per_page: number;
  first_page_url: string | null;
  last_page_url: string | null;
  next_page_url: string | null;
  prev_page_url: string | null;
}
