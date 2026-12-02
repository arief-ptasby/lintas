import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsInt, IsNotEmpty, ValidateNested } from 'class-validator';

export enum PermissionAction {
  ASSIGN = 'assign',
  REMOVE = 'remove',
}

export class BulkPermissionItemDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  permission_id!: number;

  @ApiProperty({ enum: PermissionAction, example: PermissionAction.ASSIGN })
  @IsEnum(PermissionAction)
  action!: PermissionAction;
}

export class BulkPermissionDto {
  @ApiProperty({ type: [BulkPermissionItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkPermissionItemDto)
  permissions!: BulkPermissionItemDto[];
}
