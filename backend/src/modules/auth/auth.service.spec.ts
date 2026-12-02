import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PERMISSIONS } from '../../common/constants/permissions.constant';
import { AuthRepository } from './auth.repository';
import { AuthService } from './auth.service';
import { UsersService } from '../user-management/users/users.service';

vi.mock('argon2', () => ({
  default: {
    verify: vi.fn(),
    hash: vi.fn(),
  },
  verify: vi.fn(),
  hash: vi.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let authRepository: {
    findByUsername: ReturnType<typeof vi.fn>;
    findByEmail: ReturnType<typeof vi.fn>;
    createUser: ReturnType<typeof vi.fn>;
    createRefreshToken: ReturnType<typeof vi.fn>;
    findRefreshToken: ReturnType<typeof vi.fn>;
    deleteRefreshToken: ReturnType<typeof vi.fn>;
    deleteUserRefreshTokens: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    findDefaultRole: ReturnType<typeof vi.fn>;
  };
  let jwtService: {
    signAsync: ReturnType<typeof vi.fn>;
  };
  let usersService: {
    touchLastLogin: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    const argon2 = await import('argon2');
    vi.mocked(argon2.verify).mockReset();
    vi.mocked(argon2.verify).mockResolvedValue(true);

    authRepository = {
      findByUsername: vi.fn(),
      findByEmail: vi.fn(),
      createUser: vi.fn(),
      createRefreshToken: vi.fn(),
      findRefreshToken: vi.fn(),
      deleteRefreshToken: vi.fn(),
      deleteUserRefreshTokens: vi.fn(),
      findById: vi.fn(),
      findDefaultRole: vi.fn(),
    };

    jwtService = {
      signAsync: vi.fn().mockResolvedValue('access-token'),
    };

    usersService = {
      touchLastLogin: vi.fn().mockResolvedValue(undefined),
    };

    const configService = {
      getOrThrow: vi.fn((key: string) => {
        const map: Record<string, string> = {
          'jwt.accessSecret': 'test-access-secret-minimum-32-characters-long',
          'jwt.refreshSecret': 'test-refresh-secret-minimum-32-characters-long',
          'jwt.accessExpires': '15m',
          'jwt.refreshExpires': '7d',
        };
        return map[key];
      }),
    } as unknown as ConfigService;

    service = new AuthService(
      authRepository as unknown as AuthRepository,
      jwtService as unknown as JwtService,
      configService,
      usersService as unknown as UsersService,
    );
  });

  it('should throw on invalid login', async () => {
    authRepository.findByUsername.mockResolvedValue(null);

    await expect(
      service.login({ username: 'admin', password: 'wrong' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('should embed role and permissions in JWT payload on login', async () => {
    authRepository.findByUsername.mockResolvedValue({
      id: 1,
      email: 'admin@lms.local',
      username: 'admin',
      password_hash: '$argon2id$v=19$m=65536,t=3,p=4$test',
      name: 'Admin',
      is_active: true,
      role: {
        name: 'super_admin',
        rolePermissions: [
          {
            permission: { name: PERMISSIONS.USER_MANAGEMENT.USERS.READ },
          },
        ],
      },
      userPermissions: [
        {
          permission: { name: PERMISSIONS.REGIONALS.READ },
        },
      ],
    });

    await service.login({ username: 'admin', password: 'ng-alain.com' });

    expect(usersService.touchLastLogin).toHaveBeenCalledWith(1);
    expect(jwtService.signAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        sub: 1,
        role: 'super_admin',
        permissions: expect.arrayContaining([
          PERMISSIONS.USER_MANAGEMENT.USERS.READ,
          PERMISSIONS.REGIONALS.READ,
        ]),
      }),
      expect.any(Object),
    );
  });
});
