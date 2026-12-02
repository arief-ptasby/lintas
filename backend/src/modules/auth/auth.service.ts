import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { randomBytes } from 'crypto';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { UsersService } from '../user-management/users/users.service';
import { AuthRepository, UserWithPermissions } from './auth.repository';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

export interface AuthUserResponse {
  token: string;
  refresh_token: string;
  name: string;
  email: string;
  id: number;
  time: number;
  expired: number;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.authRepository.findByUsername(dto.username);
    if (!user || !user.is_active) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const valid = await argon2.verify(user.password_hash, dto.password);
    if (!valid) {
      throw new UnauthorizedException('Invalid username or password');
    }

    await this.usersService.touchLastLogin(user.id);

    return this.buildAuthResponse(user);
  }

  async register(dto: RegisterDto) {
    const existing = await this.authRepository.findByUsername(dto.username);
    if (existing) {
      throw new ConflictException('Username already exists');
    }

    const existingEmail = await this.authRepository.findByEmail(dto.email);
    if (existingEmail) {
      throw new ConflictException('Email already exists');
    }

    const defaultRole = await this.authRepository.findDefaultRole();
    if (!defaultRole) {
      throw new ConflictException('Default user role is not configured');
    }

    const password_hash = await argon2.hash(dto.password);
    const user = await this.authRepository.createUser({
      email: dto.email,
      username: dto.username,
      password_hash,
      name: dto.name,
      role_id: defaultRole.id,
    });

    return this.buildAuthResponse(user);
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token required');
    }

    const stored = await this.authRepository.findRefreshToken(refreshToken);
    if (!stored || stored.expires_at < new Date() || !stored.user.is_active) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    await this.authRepository.deleteRefreshToken(refreshToken);
    const response = await this.buildAuthResponse(stored.user);
    return response.user;
  }

  async logout(userId: number) {
    await this.authRepository.deleteUserRefreshTokens(userId);
    return { msg: 'ok' };
  }

  async getProfile(userId: number) {
    const user = await this.authRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return this.toUserProfile(user);
  }

  private async buildAuthResponse(
    user: UserWithPermissions,
  ): Promise<{ msg: string; user: AuthUserResponse }> {
    const permissions = await this.collectPermissionNames(user);
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      username: user.username,
      role: user.role.name,
      permissions,
      is_superadmin: this.isSuperUser(user),
    };

    const accessExpires = this.configService.getOrThrow<string>('jwt.accessExpires');
    const refreshExpires = this.configService.getOrThrow<string>('jwt.refreshExpires');

    const token = await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('jwt.accessSecret'),
      expiresIn: accessExpires as `${number}${'s' | 'm' | 'h' | 'd'}`,
    });

    const refreshToken = randomBytes(48).toString('hex');
    const refreshExpiresMs = this.parseExpiry(refreshExpires);
    await this.authRepository.createRefreshToken({
      token: refreshToken,
      user_id: user.id,
      expires_at: new Date(Date.now() + refreshExpiresMs),
    });

    const accessExpiresMs = this.parseExpiry(accessExpires);
    const now = Date.now();

    return {
      msg: 'ok',
      user: {
        token,
        refresh_token: refreshToken,
        name: user.name,
        email: user.email,
        id: user.id,
        time: now,
        expired: now + accessExpiresMs,
      },
    };
  }

  private isSuperUser(user: UserWithPermissions): boolean {
    return user.is_superadmin || user.role.is_super;
  }

  private async collectPermissionNames(user: UserWithPermissions): Promise<string[]> {
    if (this.isSuperUser(user)) {
      const permissions = await this.authRepository.findAllPermissionNames();
      return permissions.map((p) => p.name);
    }

    const permissionsSet = new Set<string>();

    user.role.rolePermissions.forEach((rp) => {
      permissionsSet.add(rp.permission.name);
    });
    user.userPermissions.forEach((up) => {
      permissionsSet.add(up.permission.name);
    });

    return Array.from(permissionsSet);
  }

  private async toUserProfile(user: UserWithPermissions) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role.name,
      is_superadmin: this.isSuperUser(user),
      permissions: await this.collectPermissionNames(user),
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`,
    };
  }

  private parseExpiry(expiry: string): number {
    const match = expiry.match(/^(\d+)([smhd])$/);
    if (!match) {
      return 15 * 60 * 1000;
    }
    const value = parseInt(match[1], 10);
    const unit = match[2];
    const multipliers: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };
    return value * (multipliers[unit] ?? 1000);
  }
}
