import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { VehicleStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class FindVehicleDto extends PaginationDto {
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

  @ApiPropertyOptional({ enum: VehicleStatus })
  @IsOptional()
  @IsEnum(VehicleStatus)
  status?: VehicleStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  company_unverified?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  axle_unverified?: boolean;
}

export class CreateVehicleDto {
  @ApiProperty({ example: 'MT-001' })
  @IsString()
  @IsNotEmpty()
  fleet_code!: string;

  @ApiProperty({ example: 'B 1234 ABC' })
  @IsString()
  @IsNotEmpty()
  plate_number!: string;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  regional_id!: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  terminal_id!: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  company_id!: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  ownership!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  mt_status!: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  odometer?: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  axle_id!: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  capacity!: string;

  @ApiPropertyOptional({ enum: VehicleStatus, default: VehicleStatus.ACTIVE })
  @IsOptional()
  @IsEnum(VehicleStatus)
  status?: VehicleStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  current_plate_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  supply_transfer_date?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  company_unverified?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  axle_unverified?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class UpdateVehicleDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  fleet_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  plate_number?: string;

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
  @Type(() => Number)
  @IsInt()
  company_id?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ownership?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  mt_status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  odometer?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  axle_id?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  capacity?: string;

  @ApiPropertyOptional({ enum: VehicleStatus })
  @IsOptional()
  @IsEnum(VehicleStatus)
  status?: VehicleStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  current_plate_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  supply_transfer_date?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  company_unverified?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  axle_unverified?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
