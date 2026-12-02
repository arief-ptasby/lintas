import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateRegionalDto {
  @ApiProperty({ example: 'MOR-7' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ example: 'MOR VII Pertamina' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: ['Terminal Makassar', 'Terminal Parepare'], type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  terminals!: string[];

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
