import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  HealthCheck,
  HealthCheckService,
  HealthIndicatorResult,
  PrismaHealthIndicator,
} from '@nestjs/terminus';
import { Public } from '../../common/decorators/public.decorator';
import { CacheService } from '../cache/cache.service';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly prismaHealth: PrismaHealthIndicator,
    private readonly prisma: PrismaService,
    private readonly cacheService: CacheService,
  ) {}

  @Public()
  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      () => this.prismaHealth.pingCheck('database', this.prisma),
      () => this.redisHealthCheck(),
    ]);
  }

  @Public()
  @Get('ready')
  @HealthCheck()
  ready() {
    return this.health.check([
      () => this.prismaHealth.pingCheck('database', this.prisma),
      () => this.redisHealthCheck(),
    ]);
  }

  private async redisHealthCheck(): Promise<HealthIndicatorResult> {
    if (!this.cacheService.isEnabled()) {
      return { redis: { status: 'up', enabled: false } };
    }

    const isHealthy = await this.cacheService.ping();
    return {
      redis: {
        status: isHealthy ? 'up' : 'down',
        enabled: true,
      },
    };
  }
}
