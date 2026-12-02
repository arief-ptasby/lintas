import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { PaginationDto } from '../../../../common/dto/pagination.dto';

export class FindAxleDto extends PaginationDto {}

export class CreateAxleDto {
  @ApiProperty({ example: 'AXP-01' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  vehicle_type?: string;

  @ApiPropertyOptional({ example: '16' })
  @IsOptional()
  @IsString()
  capacity_kl?: string;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10)
  axle_count!: number;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(5)
  spare_count?: number;

  @ApiProperty({ type: [String], example: ['Single', 'Dual'] })
  @IsArray()
  @ArrayMinSize(1)
  @IsIn(['Single', 'Dual'], { each: true })
  axle_types!: ('Single' | 'Dual')[];
}

export class UpdateAxleDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  vehicle_type?: string;

  @ApiPropertyOptional({ example: '16' })
  @IsOptional()
  @IsString()
  capacity_kl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10)
  axle_count?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(5)
  spare_count?: number;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsIn(['Single', 'Dual'], { each: true })
  axle_types?: ('Single' | 'Dual')[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  regenerate_positions?: boolean;
}

export class AddAxlePositionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ enum: ['Utama', 'Cadangan', 'Spare'] })
  @IsIn(['Utama', 'Cadangan', 'Spare'])
  type!: 'Utama' | 'Cadangan' | 'Spare';
}
