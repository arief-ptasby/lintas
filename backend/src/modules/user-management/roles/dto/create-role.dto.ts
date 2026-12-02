import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateRoleDto {
  @ApiProperty({ example: 'admin' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ example: 'Administrator' })
  @IsString()
  @IsOptional()
  display_name?: string;

  @ApiPropertyOptional({ example: 'Full access to the system' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  is_super?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class AssignPermissionToRoleDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  permission_id!: number;
}
