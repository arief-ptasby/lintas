import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TireCondition, TireInventoryStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

const LEPAS_STATUS = [
  TireInventoryStatus.Gudang,
  TireInventoryStatus.Proses_Vulka,
  TireInventoryStatus.Afkir,
] as const;

export class FindMutasiVehicleDto extends PaginationDto {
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

export class PasangBanDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  inventory_ban_id!: number;

  @ApiProperty({ example: '1L' })
  @IsString()
  @IsNotEmpty()
  tire_position!: string;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  mount_odometer_km!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class LepasBanDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  inventory_ban_id!: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  unmount_odometer_km!: number;

  @ApiProperty({ enum: LEPAS_STATUS, example: TireInventoryStatus.Gudang })
  @IsIn(LEPAS_STATUS)
  status_akhir!: (typeof LEPAS_STATUS)[number];

  @ApiProperty()
  @ValidateIf((o: LepasBanDto) => o.status_akhir === TireInventoryStatus.Gudang)
  @Type(() => Number)
  @IsInt()
  warehouse_id?: number;

  @ApiProperty({ enum: TireCondition, example: TireCondition.Baru })
  @IsEnum(TireCondition)
  condition_akhir!: TireCondition;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
