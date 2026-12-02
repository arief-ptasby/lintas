import { Controller, Get, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { FastifyRequest } from 'fastify';
import { Public } from '../../common/decorators/public.decorator';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { AuthService } from '../auth/auth.service';

@ApiTags('app')
@Controller('app')
export class AppBootstrapController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  @Public()
  @Get()
  async getBootstrap(@Req() req: FastifyRequest) {
    const app = {
      name: 'Lintas Fleet',
      description: 'Tyre & Fleet Management System',
    };

    const token = req.headers['token'];
    if (typeof token === 'string' && token.length > 0) {
      try {
        const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
          secret: this.configService.getOrThrow<string>('jwt.accessSecret'),
        });
        const profile = await this.authService.getProfile(payload.sub);
        return {
          app,
          user: {
            name: profile.name,
            avatar: profile.avatar,
            email: profile.email,
            role: profile.role,
            is_superadmin: profile.is_superadmin,
            permissions: profile.permissions,
          },
        };
      } catch {
        // fall through to guest response
      }
    }

    return {
      app,
      user: {
        name: 'Guest',
        avatar: './assets/tmp/img/avatar.jpg',
        email: '',
        role: null,
        permissions: [],
      },
    };
  }
}
