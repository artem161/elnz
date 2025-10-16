export const Config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  corsOrigin: (process.env.CORS_ORIGIN || '*')
    .split(',')
    .map((o) => o.trim())
    .filter((o) => o.length > 0),
  databaseUrl: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/appdb',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me'
} as const;
