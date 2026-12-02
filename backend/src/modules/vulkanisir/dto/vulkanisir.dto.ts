import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export const VULKANISIR_STATUS = ['Proses', 'Selesai', 'Dibatalkan'] as const;

export class FindVulkanisirDto extends PaginationDto {
  @ApiPropertyOptional({ enum: VULKANISIR_STATUS })
  @IsOptional()
  @IsString()
  status?: string;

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

export class FindEligibleBanDto {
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

export class CreateVulkanisirDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  inventory_ban_id!: number;

  @ApiProperty({ example: 'PT Vulka Jaya' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  vendor_name!: string;

  @ApiProperty({ example: '2026-07-11' })
  @IsDateString()
  sent_at!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class UpdateVulkanisirDto {
  @ApiProperty({ example: 'PT Vulka Jaya' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  vendor_name!: string;

  @ApiProperty({ example: '2026-07-11' })
  @IsDateString()
  sent_at!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class FinishVulkanisirDto {
  @ApiProperty({ example: '2026-07-20' })
  @IsDateString()
  returned_at!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes_finish?: string;
}

export class CancelVulkanisirDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  cancel_reason?: string;
}
