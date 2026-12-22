import { Type, plainToInstance } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  Min,
  type ValidationError,
  validateSync,
} from 'class-validator';

export enum NodeEnvironment {
  DEVELOPMENT = 'development',
  TEST = 'test',
  PRODUCTION = 'production',
}

export enum AppStage {
  DEV = 'dev',
  PROD = 'prod',
}

export enum PersistenceDriver {
  MEMORY = 'memory',
  DYNAMODB = 'dynamodb',
}

class EnvironmentVariables {
  @IsEnum(NodeEnvironment)
  NODE_ENV: NodeEnvironment = NodeEnvironment.DEVELOPMENT;

  @IsEnum(AppStage)
  APP_STAGE: AppStage = AppStage.DEV;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9-]+$/, {
    message: 'AWS_REGION must contain only lowercase letters, numbers and -',
  })
  AWS_REGION = 'us-east-1';

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  AWS_PROFILE?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  AWS_ACCESS_KEY_ID?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  AWS_SECRET_ACCESS_KEY?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  AWS_SESSION_TOKEN?: string;

  @IsEnum(PersistenceDriver)
  PERSISTENCE_DRIVER: PersistenceDriver = PersistenceDriver.MEMORY;

  @IsString()
  @Length(3, 255)
  @Matches(/^[A-Za-z0-9_.-]+$/, {
    message: 'DYNAMODB_AUTH_TABLE_NAME contains unsupported characters',
  })
  DYNAMODB_AUTH_TABLE_NAME = 'inkly_DEV';

  @IsString()
  @IsNotEmpty()
  APP_NAME = 'inkly-server';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65_535)
  PORT: number = 3000;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[^/].*[^/]$|^[^/]$/, {
    message: 'API_PREFIX must not start or end with a slash',
  })
  API_PREFIX = 'api/v1';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(300_000)
  HTTP_CLIENT_TIMEOUT_MS: number = 10_000;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  HTTP_CLIENT_MAX_CONTENT_LENGTH_BYTES: number = 10_485_760;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  HTTP_CLIENT_MAX_BODY_LENGTH_BYTES: number = 10_485_760;

  @Type(() => String)
  @IsString()
  @IsNotEmpty()
  @Length(32, 512)
  JWT_SECRET: string = 'default_jwt_secret';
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
    throw new Error(
      `Invalid environment configuration: ${formatValidationErrors(errors)}`,
    );
  }

  validateAwsCredentials(validatedEnvironment);
  validateDeploymentTarget(validatedEnvironment);

  return validatedEnvironment;
}

function validateAwsCredentials(environment: EnvironmentVariables): void {
  const hasAccessKey = environment.AWS_ACCESS_KEY_ID !== undefined;
  const hasSecretKey = environment.AWS_SECRET_ACCESS_KEY !== undefined;

  if (hasAccessKey !== hasSecretKey) {
    throw new Error(
      'Invalid environment configuration: AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY must be provided together',
    );
  }

  if (environment.AWS_SESSION_TOKEN !== undefined && !hasAccessKey) {
    throw new Error(
      'Invalid environment configuration: AWS_SESSION_TOKEN requires AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY',
    );
  }
}

function formatValidationErrors(errors: ValidationError[]): string {
  return errors
    .flatMap((error) => Object.values(error.constraints ?? {}))
    .join('; ');
}

function validateDeploymentTarget(environment: EnvironmentVariables): void {
  const expectedTableSuffix =
    environment.APP_STAGE === AppStage.DEV ? '_DEV' : '_PROD';

  const configuredTables = [
    ['DYNAMODB_AUTH_TABLE_NAME', environment.DYNAMODB_AUTH_TABLE_NAME],
  ] as const;

  for (const [variableName, tableName] of configuredTables) {
    if (!tableName.endsWith(expectedTableSuffix)) {
      throw new Error(
        `Invalid environment configuration: ${variableName} must end with ${expectedTableSuffix} when APP_STAGE=${environment.APP_STAGE}`,
      );
    }
  }

  const isProduction = environment.NODE_ENV === NodeEnvironment.PRODUCTION;

  if (isProduction && environment.APP_STAGE !== AppStage.PROD) {
    throw new Error(
      'Invalid environment configuration: NODE_ENV=production requires APP_STAGE=prod',
    );
  }

  if (!isProduction && environment.APP_STAGE === AppStage.PROD) {
    throw new Error(
      'Invalid environment configuration: APP_STAGE=prod requires NODE_ENV=production',
    );
  }

  if (
    isProduction &&
    environment.PERSISTENCE_DRIVER !== PersistenceDriver.DYNAMODB
  ) {
    throw new Error(
      'Invalid environment configuration: NODE_ENV=production requires PERSISTENCE_DRIVER=dynamodb',
    );
  }
}
