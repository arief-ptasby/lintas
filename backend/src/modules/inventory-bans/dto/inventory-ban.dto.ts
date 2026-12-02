import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TireCondition, TireInventoryStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class FindInventoryBanDto extends PaginationDto {
  @ApiPropertyOptional({ enum: TireInventoryStatus })
  @IsOptional()
  @IsEnum(TireInventoryStatus)
  status?: TireInventoryStatus;

  @ApiPropertyOptional({ enum: TireCondition })
  @IsOptional()
  @IsEnum(TireCondition)
  condition?: TireCondition;

  @ApiPropertyOptional({ example: 'MT-001' })
  @IsOptional()
  @IsString()
  fleet_code?: string;

  @ApiPropertyOptional({ example: '1L' })
  @IsOptional()
  @IsString()
  tire_position?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  warehouse_id?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  regional_id?: number;
}

export class CreateInventoryBanDto {
  @ApiProperty({ example: 'BAN-00001' })
  @IsString()
  @IsNotEmpty()
  serial_number!: string;

  @ApiProperty({ example: 'BS-2024-001' })
  @IsString()
  @IsNotEmpty()
  emboss_number!: string;

  @ApiProperty({ example: 'Bridgestone' })
  @IsString()
  @IsNotEmpty()
  brand!: string;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  tire_size_id!: number;

  @ApiProperty({ enum: TireCondition, example: TireCondition.Baru })
  @IsEnum(TireCondition)
  condition!: TireCondition;

  @ApiProperty({ enum: TireInventoryStatus, example: TireInventoryStatus.Gudang })
  @IsEnum(TireInventoryStatus)
  status!: TireInventoryStatus;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  warehouse_id!: number;
}

export class UpdateInventoryBanDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  serial_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  emboss_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  brand?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  tire_size_id?: number;

  @ApiPropertyOptional({ enum: TireCondition })
  @IsOptional()
  @IsEnum(TireCondition)
  condition?: TireCondition;

  @ApiPropertyOptional({ enum: TireInventoryStatus })
  @IsOptional()
  @IsEnum(TireInventoryStatus)
  status?: TireInventoryStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  warehouse_id?: number;
}
