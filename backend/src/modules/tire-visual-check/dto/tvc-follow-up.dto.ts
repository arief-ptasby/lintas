import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TireCondition } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsDateString,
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
import { FOLLOW_UP_ACTIONS } from '../helpers/tvc-follow-up-rules.helper';

export class ExecuteTvcFollowUpDto {
  @ApiProperty({ enum: FOLLOW_UP_ACTIONS })
  @IsIn([...FOLLOW_UP_ACTIONS])
  action_type!: (typeof FOLLOW_UP_ACTIONS)[number];

  @ApiPropertyOptional()
  @ValidateIf((o: ExecuteTvcFollowUpDto) =>
    ['LEPAS_GUDANG', 'LEPAS_AFKIR', 'VULKANISIR'].includes(o.action_type),
  )
  @Type(() => Number)
  @IsInt()
  @Min(0)
  unmount_odometer_km?: number;

  @ApiPropertyOptional({ enum: TireCondition })
  @IsOptional()
  @IsEnum(TireCondition)
  condition_akhir?: TireCondition;

  @ApiPropertyOptional()
  @ValidateIf((o: ExecuteTvcFollowUpDto) =>
    ['LEPAS_GUDANG', 'VULKANISIR'].includes(o.action_type),
  )
  @Type(() => Number)
  @IsInt()
  warehouse_id?: number;

  @ApiPropertyOptional()
  @ValidateIf((o: ExecuteTvcFollowUpDto) => o.action_type === 'VULKANISIR')
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  vendor_name?: string;

  @ApiPropertyOptional()
  @ValidateIf((o: ExecuteTvcFollowUpDto) => o.action_type === 'VULKANISIR')
  @IsDateString()
  sent_at?: string;

  @ApiPropertyOptional()
  @ValidateIf((o: ExecuteTvcFollowUpDto) =>
    ['PERBAIKAN_DI_TEMPAT', 'MONITOR'].includes(o.action_type),
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  action_notes?: string;

  @ApiPropertyOptional()
  @ValidateIf((o: ExecuteTvcFollowUpDto) => o.action_type === 'MONITOR')
  @IsDateString()
  monitor_until?: string;
}
