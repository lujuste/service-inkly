import { AppStage } from './environment.validation';
import { dynamodbConfig } from './dynamodb.config';

describe('dynamodbConfig', () => {
  const originalEnvironment = process.env;

  beforeEach(() => {
    process.env = { ...originalEnvironment };
  });

  afterAll(() => {
    process.env = originalEnvironment;
  });

  it('maps the DynamoDB environment variables', () => {
    process.env.APP_STAGE = AppStage.PROD;
    process.env.AWS_REGION = 'us-east-1';
    process.env.DYNAMODB_AUTH_TABLE_NAME = 'inkly_PROD';

    expect(dynamodbConfig()).toEqual({
      stage: AppStage.PROD,
      region: 'us-east-1',
      tables: {
        auth: 'inkly_PROD',
      },
    });
  });

  it('uses safe development defaults', () => {
    delete process.env.APP_STAGE;
    delete process.env.AWS_REGION;
    delete process.env.DYNAMODB_AUTH_TABLE_NAME;

    expect(dynamodbConfig()).toEqual({
      stage: AppStage.DEV,
      region: 'us-east-1',
      tables: {
        auth: 'inkly_DEV',
      },
    });
  });
});
