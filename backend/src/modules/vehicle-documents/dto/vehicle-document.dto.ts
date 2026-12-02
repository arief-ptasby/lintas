import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsInt, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class FindVehicleDocumentDto extends PaginationDto {}

export class CreateVehicleDocumentDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  vehicle_id!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  brand?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  year?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  vehicle_type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tank_manufacture_year?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  chassis_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  engine_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fuel_type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  hazmat_permit_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  pressure_vessel_certificate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  psv_certificate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  stnk_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  tank_keur_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  head_keur_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  tank_disnaker_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  tank_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  tank_coi_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  hazmat_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  migas_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  psv_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  psv_coi_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  head_truck_expires_at?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class UpdateVehicleDocumentDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  vehicle_id?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  brand?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  year?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  vehicle_type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tank_manufacture_year?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  chassis_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  engine_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fuel_type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  hazmat_permit_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  pressure_vessel_certificate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  psv_certificate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  stnk_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  tank_keur_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  head_keur_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  tank_disnaker_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  tank_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  tank_coi_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  hazmat_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  migas_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  psv_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  psv_coi_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  head_truck_expires_at?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
