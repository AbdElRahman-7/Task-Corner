import { IsDefined, IsIn, IsNumber, IsOptional, IsString, Min, validateSync } from 'class-validator';
import { Type, plainToInstance } from 'class-transformer';

export class EnvironmentVariables {
  @IsOptional()
  @IsIn(['development', 'production', 'test'])
  declare NODE_ENV?: 'development' | 'production' | 'test';

  @Type()
  @IsOptional()
  @IsNumber()
  @Min(1)
  declare PORT?: number;

  @IsDefined()
  @IsString()
  declare MONGO_URI: string;

  @IsDefined()
  @IsString()
  declare JWT_SECRET: string;

  @IsOptional()
  @IsString()
  declare CLIENT_URL?: string;

  @IsOptional()
  @IsString()
  declare AUTH_CLIENT_URL?: string;

  @IsOptional()
  @IsString()
  declare EMAIL_HOST?: string;

  @Type()
  @IsOptional()
  @IsNumber()
  declare EMAIL_PORT?: number;

  @IsOptional()
  @IsString()
  declare EMAIL_USER?: string;

  @IsOptional()
  @IsString()
  declare EMAIL_PASS?: string;
}

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const normalized: Record<string, unknown> = {
    ...config,
    // Defaults for variables that are optional in practice but always present at runtime.
    NODE_ENV: config.NODE_ENV ?? 'development',
    PORT: config.PORT ?? 5000,
    CLIENT_URL: config.CLIENT_URL ?? 'http://localhost:3000',
  };

  const validated = plainToInstance(EnvironmentVariables, normalized, {
    exposeDefaultValues: true,
  });
  const errors = validateSync(validated, { skipMissingProperties: false });

  if (errors.length > 0) {
    const details = errors
      .map((err) => Object.values(err.constraints ?? {}).join(', '))
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  if (validated.NODE_ENV === 'production') {
    if (!validated.AUTH_CLIENT_URL) {
      throw new Error('Invalid environment configuration: AUTH_CLIENT_URL is required in production');
    }
    let authClientUrl: URL;
    try {
      authClientUrl = new URL(validated.AUTH_CLIENT_URL);
    } catch {
      throw new Error('Invalid environment configuration: AUTH_CLIENT_URL must be an absolute HTTPS URL');
    }
    if (authClientUrl.protocol !== 'https:' || authClientUrl.username || authClientUrl.password || authClientUrl.pathname !== '/' || authClientUrl.search || authClientUrl.hash) {
      throw new Error('Invalid environment configuration: AUTH_CLIENT_URL must be an HTTPS origin without credentials, path, query, or fragment');
    }
  }

  return validated;
}
