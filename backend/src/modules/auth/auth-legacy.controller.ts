import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@ApiTags('Auth Legacy')
@Controller()
export class AuthLegacyController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login/account')
  loginAccount(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Public()
  @Post('register')
  registerLegacy(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }
}
