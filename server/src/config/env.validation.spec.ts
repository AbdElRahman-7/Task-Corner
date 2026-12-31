import { validateEnv } from './env.validation';

describe('validateEnv', () => {
  const validBase = {
    NODE_ENV: 'development',
    PORT: '5000',
    MONGO_URI: 'mongodb://localhost:27017/taskcorner',
    JWT_SECRET: 'test-secret',
  };

  it('accepts a valid environment and applies defaults', () => {
    const env = validateEnv({ ...validBase });
    expect(env.MONGO_URI).toBe(validBase.MONGO_URI);
    expect(env.JWT_SECRET).toBe(validBase.JWT_SECRET);
  });

  it('throws when MONGO_URI is missing', () => {
    const { MONGO_URI: _mongoUri, ...missingMongo } = validBase;
    expect(() => validateEnv(missingMongo)).toThrow(/Invalid environment configuration/);
  });

  it('throws when JWT_SECRET is missing', () => {
    const { JWT_SECRET: _jwtSecret, ...missingJwt } = validBase;
    expect(() => validateEnv(missingJwt)).toThrow(/Invalid environment configuration/);
  });

  it('rejects an invalid NODE_ENV value', () => {
    expect(() => validateEnv({ ...validBase, NODE_ENV: 'staging' })).toThrow(
      /Invalid environment configuration/,
    );
  });

  it('requires a public HTTPS client origin in production', () => {
    expect(() => validateEnv({ ...validBase, NODE_ENV: 'production' })).toThrow(/AUTH_CLIENT_URL is required/);
    expect(() =>
      validateEnv({ ...validBase, NODE_ENV: 'production', AUTH_CLIENT_URL: 'http://task-corner.example' }),
    ).toThrow(/AUTH_CLIENT_URL must be an HTTPS origin/);
    expect(() =>
      validateEnv({ ...validBase, NODE_ENV: 'production', AUTH_CLIENT_URL: 'https://task-corner.example' }),
    ).not.toThrow();
  });
});
