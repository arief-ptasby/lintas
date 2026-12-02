import { validateEnv } from './env.schema';

export default () => {
  const env = validateEnv(process.env);
  return {
    nodeEnv: env.NODE_ENV,
    port: env.PORT,
    database: {
      url: env.DATABASE_URL,
    },
    jwt: {
      accessSecret: env.JWT_ACCESS_SECRET,
      refreshSecret: env.JWT_REFRESH_SECRET,
      accessExpires: env.JWT_ACCESS_EXPIRES,
      refreshExpires: env.JWT_REFRESH_EXPIRES,
    },
    cors: {
      origins: env.CORS_ORIGINS.split(',').map((o) => o.trim()),
    },
    logLevel: env.LOG_LEVEL,
    redis: {
      url: env.REDIS_URL,
      enabled: env.REDIS_ENABLED,
      masterDataTtlSeconds: env.REDIS_TTL_MASTER_DATA_SECONDS,
    },
  };
};
