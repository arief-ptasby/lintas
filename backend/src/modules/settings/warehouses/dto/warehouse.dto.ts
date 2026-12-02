import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { PaginationDto } from '../../../../common/dto/pagination.dto';
import { WAREHOUSE_STORAGE_TYPES } from '../../../../common/constants/warehouse-storage-type.constant';

export class FindWarehouseDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  regional_id?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  terminal_id?: number;
}

export class CreateWarehouseDto {
  @ApiProperty({ example: 'WH-001' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ description: 'Alamat lengkap gudang' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  address?: string;

  @ApiPropertyOptional({ description: 'Kapasitas penyimpanan (slot ban)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  capacity_tire?: number;

  @ApiPropertyOptional({
    enum: WAREHOUSE_STORAGE_TYPES,
    description: 'Tipe penyimpanan: racking, staging floor, dll.',
  })
  @IsOptional()
  @IsString()
  @IsIn([...WAREHOUSE_STORAGE_TYPES])
  storage_type?: string;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  regional_id!: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  terminal_id!: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class UpdateWarehouseDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  capacity_tire?: number;

  @ApiPropertyOptional({ enum: WAREHOUSE_STORAGE_TYPES })
  @IsOptional()
  @IsString()
  @IsIn([...WAREHOUSE_STORAGE_TYPES])
  storage_type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  regional_id?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  terminal_id?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
