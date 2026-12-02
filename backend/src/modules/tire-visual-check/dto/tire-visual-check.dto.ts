import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export const TVC_STATUS_APPROVAL = ['Pending', 'GO', 'NO GO', 'REJECTED', 'CANCELLED'] as const;
export const TVC_STATUS_AKHIR = ['GO', 'NO GO'] as const;
export const TVC_COMPONENT_STATUS = ['Baik', 'Kurang'] as const;
export const TVC_COMPONENTS = [
  'Sidewall',
  'Shoulder',
  'Tread',
  'Valve Core',
  'Valve Cap',
  'Velg/Rims',
  'Lug Nut',
  'Tire Pressure',
] as const;

export class FindTireVisualCheckDto extends PaginationDto {
  @ApiPropertyOptional({ enum: TVC_STATUS_APPROVAL })
  @IsOptional()
  @IsString()
  status_approval?: string;

  @ApiPropertyOptional({ enum: ['OPEN', 'PARTIAL', 'CLOSED'] })
  @IsOptional()
  @IsString()
  follow_up_status?: string;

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

/** Eligible armada dropdown — larger page size than list (does not extend PaginationDto Max 100). */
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

  @ApiPropertyOptional({ description: 'Search query' })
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

export class TireVisualCheckComponentDto {
  @ApiProperty({ enum: TVC_COMPONENT_STATUS })
  @IsIn(TVC_COMPONENT_STATUS)
  status!: (typeof TVC_COMPONENT_STATUS)[number];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  catatan?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  is_kritis?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  jumlah_baut?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  nilai_mm?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  nilai_psi?: number | null;
}

export class TireVisualCheckPositionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  serial_number!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  brand?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  size?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  km_akt_ban?: number;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  void_odo?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  km_akt_ban_baru?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  psi_aktual?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  rtd_aktual?: number | null;

  @ApiProperty({ type: 'object', additionalProperties: { type: 'object' } })
  @IsObject()
  komponen!: Record<string, TireVisualCheckComponentDto>;
}

export class CreateTireVisualCheckDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  vehicle_id!: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  odometer!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  general_notes?: string | null;

  @ApiProperty({
    type: 'object',
    additionalProperties: { $ref: '#/components/schemas/TireVisualCheckPositionDto' },
  })
  @IsObject()
  detail_per_position!: Record<string, TireVisualCheckPositionDto>;
}

export class ApproveTireVisualCheckDto {
  @ApiProperty({ enum: TVC_STATUS_AKHIR })
  @IsIn(TVC_STATUS_AKHIR)
  final_status!: (typeof TVC_STATUS_AKHIR)[number];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}

export class RejectTireVisualCheckDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  notes!: string;
}

export class CancelTireVisualCheckDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  reason?: string | null;
}
