import {
  AppStage,
  NodeEnvironment,
  validateEnvironment,
} from './environment.validation';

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
  });

  it('accepts the production DynamoDB target', () => {
    const environment = validateEnvironment({
      NODE_ENV: NodeEnvironment.PRODUCTION,
      APP_STAGE: AppStage.PROD,
      AWS_REGION: 'us-east-1',
      DYNAMODB_AUTH_TABLE_NAME: 'inkly_PROD',
    });

    expect(environment.APP_STAGE).toBe(AppStage.PROD);
    expect(environment.DYNAMODB_AUTH_TABLE_NAME).toBe('inkly_PROD');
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
