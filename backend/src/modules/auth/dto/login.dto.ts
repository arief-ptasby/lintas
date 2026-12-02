import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  type?: number;

  @ApiProperty({ example: 'admin' })
  @IsString()
  @IsNotEmpty()
  username!: string;

  @ApiProperty({ example: 'ng-alain.com' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password!: string;
}
