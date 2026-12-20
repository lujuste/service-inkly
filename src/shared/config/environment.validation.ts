import { plainToInstance } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Max,
  Min,
  validateSync,
} from 'class-validator';

export enum NodeEnvironment {
  DEVELOPMENT = 'development',
  TEST = 'test',
  PRODUCTION = 'production',
}

class EnvironmentVariables {
  @IsEnum(NodeEnvironment)
  NODE_ENV: NodeEnvironment = NodeEnvironment.DEVELOPMENT;

  @IsString()
  @IsNotEmpty()
  APP_NAME = 'inkly-server';

  @IsInt()
  @Min(1)
  @Max(65_535)
  PORT = 3000;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[^/].*[^/]$|^[^/]$/, {
    message: 'API_PREFIX must not start or end with a slash',
  })
  API_PREFIX = 'api/v1';

  @IsInt()
  @Min(1)
  @Max(300_000)
  HTTP_CLIENT_TIMEOUT_MS = 10_000;

  @IsInt()
  @Min(1)
  HTTP_CLIENT_MAX_CONTENT_LENGTH_BYTES = 10_485_760;

  @IsInt()
  @Min(1)
  HTTP_CLIENT_MAX_BODY_LENGTH_BYTES = 10_485_760;
}

export function validateEnvironment(
  environment: Record<string, unknown>,
): EnvironmentVariables {
  const validatedEnvironment = plainToInstance(
    EnvironmentVariables,
    environment,
    { enableImplicitConversion: true },
  );
  const errors = validateSync(validatedEnvironment, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(`Invalid environment configuration: ${errors.toString()}`);
  }

  return validatedEnvironment;
}
