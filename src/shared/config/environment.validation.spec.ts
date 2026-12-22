import {
  AppStage,
  NodeEnvironment,
  PersistenceDriver,
  validateEnvironment as validateEnvironmentConfiguration,
} from './environment.validation';

const TEST_JWT_SECRET = 'test-only-jwt-secret-with-at-least-32-characters';

function validateEnvironment(environment: Record<string, unknown>) {
  return validateEnvironmentConfiguration({
    JWT_SECRET: TEST_JWT_SECRET,
    ...environment,
  });
}

describe('validateEnvironment', () => {
  it('accepts the development DynamoDB target without an AWS profile', () => {
    const environment = validateEnvironment({
      NODE_ENV: NodeEnvironment.DEVELOPMENT,
      APP_STAGE: AppStage.DEV,
      AWS_REGION: 'us-east-1',
      DYNAMODB_AUTH_TABLE_NAME: 'inkly_DEV',
    });

    expect(environment.APP_STAGE).toBe(AppStage.DEV);
    expect(environment.AWS_REGION).toBe('us-east-1');
    expect(environment.DYNAMODB_AUTH_TABLE_NAME).toBe('inkly_DEV');
    expect(environment.AWS_PROFILE).toBeUndefined();
    expect(environment.PERSISTENCE_DRIVER).toBe(PersistenceDriver.MEMORY);
  });

  it('accepts a complete temporary AWS credential set', () => {
    const environment = validateEnvironment({
      NODE_ENV: NodeEnvironment.DEVELOPMENT,
      APP_STAGE: AppStage.DEV,
      AWS_REGION: 'us-east-1',
      DYNAMODB_AUTH_TABLE_NAME: 'inkly_DEV',
      PERSISTENCE_DRIVER: PersistenceDriver.DYNAMODB,
      AWS_ACCESS_KEY_ID: 'test-access-key-id',
      AWS_SECRET_ACCESS_KEY: 'test-secret-access-key',
      AWS_SESSION_TOKEN: 'test-session-token',
    });

    expect(environment.AWS_ACCESS_KEY_ID).toBe('test-access-key-id');
    expect(environment.AWS_SECRET_ACCESS_KEY).toBe('test-secret-access-key');
    expect(environment.AWS_SESSION_TOKEN).toBe('test-session-token');
  });

  it.each([
    [{ AWS_ACCESS_KEY_ID: 'test-access-key-id' }],
    [{ AWS_SECRET_ACCESS_KEY: 'test-secret-access-key' }],
  ])('requires the access key and secret as a pair', (credentials) => {
    expect(() =>
      validateEnvironment({
        NODE_ENV: NodeEnvironment.DEVELOPMENT,
        APP_STAGE: AppStage.DEV,
        AWS_REGION: 'us-east-1',
        DYNAMODB_AUTH_TABLE_NAME: 'inkly_DEV',
        ...credentials,
      }),
    ).toThrow(
      'AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY must be provided together',
    );
  });

  it('rejects a session token without its credential pair', () => {
    expect(() =>
      validateEnvironment({
        NODE_ENV: NodeEnvironment.DEVELOPMENT,
        APP_STAGE: AppStage.DEV,
        AWS_REGION: 'us-east-1',
        DYNAMODB_AUTH_TABLE_NAME: 'inkly_DEV',
        AWS_SESSION_TOKEN: 'test-session-token',
      }),
    ).toThrow(
      'AWS_SESSION_TOKEN requires AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY',
    );
  });

  it('accepts the production DynamoDB target', () => {
    const environment = validateEnvironment({
      NODE_ENV: NodeEnvironment.PRODUCTION,
      APP_STAGE: AppStage.PROD,
      AWS_REGION: 'us-east-1',
      DYNAMODB_AUTH_TABLE_NAME: 'inkly_PROD',
      PERSISTENCE_DRIVER: PersistenceDriver.DYNAMODB,
    });

    expect(environment.APP_STAGE).toBe(AppStage.PROD);
    expect(environment.DYNAMODB_AUTH_TABLE_NAME).toBe('inkly_PROD');
    expect(environment.PERSISTENCE_DRIVER).toBe(PersistenceDriver.DYNAMODB);
  });

  it('converts numeric values loaded from dotenv', () => {
    const environment = validateEnvironment({
      NODE_ENV: NodeEnvironment.DEVELOPMENT,
      APP_STAGE: AppStage.DEV,
      AWS_REGION: 'us-east-1',
      DYNAMODB_AUTH_TABLE_NAME: 'inkly_DEV',
      PORT: '3000',
      HTTP_CLIENT_TIMEOUT_MS: '10000',
      HTTP_CLIENT_MAX_CONTENT_LENGTH_BYTES: '10485760',
      HTTP_CLIENT_MAX_BODY_LENGTH_BYTES: '10485760',
    });

    expect(environment.PORT).toBe(3000);
    expect(environment.HTTP_CLIENT_TIMEOUT_MS).toBe(10_000);
    expect(environment.HTTP_CLIENT_MAX_CONTENT_LENGTH_BYTES).toBe(10_485_760);
    expect(environment.HTTP_CLIENT_MAX_BODY_LENGTH_BYTES).toBe(10_485_760);
  });

  it('rejects a non-numeric value loaded from dotenv', () => {
    expect(() =>
      validateEnvironment({
        NODE_ENV: NodeEnvironment.DEVELOPMENT,
        APP_STAGE: AppStage.DEV,
        AWS_REGION: 'us-east-1',
        DYNAMODB_AUTH_TABLE_NAME: 'inkly_DEV',
        PORT: 'not-a-number',
      }),
    ).toThrow('PORT must be an integer number');
  });

  it.each([
    [AppStage.DEV, 'inkly_PROD', '_DEV'],
    [AppStage.PROD, 'inkly_DEV', '_PROD'],
  ])(
    'rejects APP_STAGE=%s with table %s',
    (stage, tableName, expectedSuffix) => {
      expect(() =>
        validateEnvironment({
          NODE_ENV:
            stage === AppStage.PROD
              ? NodeEnvironment.PRODUCTION
              : NodeEnvironment.DEVELOPMENT,
          APP_STAGE: stage,
          AWS_REGION: 'us-east-1',
          DYNAMODB_AUTH_TABLE_NAME: tableName,
        }),
      ).toThrow(`DYNAMODB_AUTH_TABLE_NAME must end with ${expectedSuffix}`);
    },
  );

  it('prevents development from targeting the production stage', () => {
    expect(() =>
      validateEnvironment({
        NODE_ENV: NodeEnvironment.DEVELOPMENT,
        APP_STAGE: AppStage.PROD,
        AWS_REGION: 'us-east-1',
        DYNAMODB_AUTH_TABLE_NAME: 'inkly_PROD',
      }),
    ).toThrow('APP_STAGE=prod requires NODE_ENV=production');
  });

  it('requires the production stage when NODE_ENV is production', () => {
    expect(() =>
      validateEnvironment({
        NODE_ENV: NodeEnvironment.PRODUCTION,
        APP_STAGE: AppStage.DEV,
        AWS_REGION: 'us-east-1',
        DYNAMODB_AUTH_TABLE_NAME: 'inkly_DEV',
      }),
    ).toThrow('NODE_ENV=production requires APP_STAGE=prod');
  });

  it('prevents production from using volatile persistence', () => {
    expect(() =>
      validateEnvironment({
        NODE_ENV: NodeEnvironment.PRODUCTION,
        APP_STAGE: AppStage.PROD,
        AWS_REGION: 'us-east-1',
        DYNAMODB_AUTH_TABLE_NAME: 'inkly_PROD',
        PERSISTENCE_DRIVER: PersistenceDriver.MEMORY,
      }),
    ).toThrow('NODE_ENV=production requires PERSISTENCE_DRIVER=dynamodb');
  });

  it('rejects an unsupported persistence driver', () => {
    expect(() =>
      validateEnvironment({
        NODE_ENV: NodeEnvironment.DEVELOPMENT,
        APP_STAGE: AppStage.DEV,
        AWS_REGION: 'us-east-1',
        DYNAMODB_AUTH_TABLE_NAME: 'inkly_DEV',
        PERSISTENCE_DRIVER: 'unsupported',
      }),
    ).toThrow('PERSISTENCE_DRIVER must be one of the following values');
  });

  it('rejects an invalid DynamoDB table name', () => {
    expect(() =>
      validateEnvironment({
        NODE_ENV: NodeEnvironment.DEVELOPMENT,
        APP_STAGE: AppStage.DEV,
        AWS_REGION: 'us-east-1',
        DYNAMODB_AUTH_TABLE_NAME: 'inkly/DEV',
      }),
    ).toThrow('DYNAMODB_AUTH_TABLE_NAME contains unsupported characters');
  });
});
