import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConfigService } from '@nestjs/config';
import { CacheService } from './cache.service';

describe('CacheService', () => {
  let service: CacheService;
  let configService: {
    get: ReturnType<typeof vi.fn>;
    getOrThrow: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    configService = {
      get: vi.fn((key: string) => {
        if (key === 'redis.enabled') return false;
        if (key === 'redis.masterDataTtlSeconds') return 3600;
        return undefined;
      }),
      getOrThrow: vi.fn(),
    };
    service = new CacheService(configService as unknown as ConfigService);
    service.onModuleInit();
  });

  it('getOrSet returns factory result when redis is disabled', async () => {
    const factory = vi.fn().mockResolvedValue([{ id: 1, name: 'Area 1' }]);

    const result = await service.getOrSet('test-key', factory);

    expect(result).toEqual([{ id: 1, name: 'Area 1' }]);
    expect(factory).toHaveBeenCalledOnce();
  });

  it('get returns null when redis is disabled', async () => {
    await expect(service.get('missing-key')).resolves.toBeNull();
  });
});
