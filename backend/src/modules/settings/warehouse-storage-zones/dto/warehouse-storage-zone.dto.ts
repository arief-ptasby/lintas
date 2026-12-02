import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { PaginationDto } from '../../../../common/dto/pagination.dto';
import { WAREHOUSE_STORAGE_TYPES } from '../../../../common/constants/warehouse-storage-type.constant';

export class FindWarehouseStorageZonesDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  warehouse_id!: number;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  show_inactive?: boolean;
}

export class FindWarehouseStorageMovementsDto extends PaginationDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  warehouse_id!: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  zone_id!: number;
}

export class CreateWarehouseStorageZoneDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  warehouse_id!: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @ApiProperty({ enum: WAREHOUSE_STORAGE_TYPES })
  @IsString()
  @IsIn([...WAREHOUSE_STORAGE_TYPES])
  storage_type!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  capacity_max?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  sort_order?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class UpdateWarehouseStorageZoneDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({ enum: WAREHOUSE_STORAGE_TYPES })
  @IsOptional()
  @IsString()
  @IsIn([...WAREHOUSE_STORAGE_TYPES])
  storage_type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  capacity_max?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  sort_order?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}