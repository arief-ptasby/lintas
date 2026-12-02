import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export const ROTASI_STATUS_APPROVAL = [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'CANCELLED',
] as const;

export class FindRotasiDto extends PaginationDto {
  @ApiPropertyOptional({ enum: ROTASI_STATUS_APPROVAL })
  @IsOptional()
  @IsString()
  status_approval?: string;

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

export class FindEligibleVehicleDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 100, maximum: 500 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  per_page?: number = 100;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  q?: string;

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

export class CreateRotasiDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  source_vehicle_id!: number;

  @ApiProperty({ example: '1L' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  source_position!: string;

  @ApiProperty({ example: 'SN-001' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  source_serial_number!: string;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  target_vehicle_id!: number;

  @ApiProperty({ example: '1R' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  target_position!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class UpdateRotasiDto extends CreateRotasiDto {}

export class ApproveRotasiDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  approval_notes?: string;
}

export class RejectRotasiDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  approval_notes!: string;
}

export class CancelRotasiDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  cancel_reason?: string;
}
