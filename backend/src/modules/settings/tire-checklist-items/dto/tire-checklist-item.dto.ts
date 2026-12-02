import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { TIRE_COMPONENTS, TIRE_POSITIONS } from '../utils/tire-position.util';

export class FindTireChecklistItemDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsIn(TIRE_POSITIONS)
  tire_position?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsIn(TIRE_COMPONENTS)
  component?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  is_critical?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  show_inactive?: boolean;
}

export class CreateTireChecklistItemDto {
  @ApiProperty({ example: '1R' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  @IsIn(TIRE_POSITIONS)
  tire_position!: string;

  @ApiProperty({ example: 'Sidewall' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @IsIn(TIRE_COMPONENTS)
  component!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  is_critical?: boolean;
}

export class UpdateTireChecklistItemDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  @IsIn(TIRE_POSITIONS)
  tire_position?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @IsIn(TIRE_COMPONENTS)
  component?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  is_critical?: boolean;
}
