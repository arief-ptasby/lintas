import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty } from 'class-validator';

export class AssignRoleToUserDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  role_id!: number;
}

export class AssignPermissionToUserDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  permission_id!: number;
}
