import { PersistenceDriver } from '@shared/config/environment.validation';
import { selectPersistenceAdapter } from './auth-persistence.providers';

describe('selectPersistenceAdapter', () => {
  const memoryAdapter = { name: 'memory' };
  const dynamoDbAdapter = { name: 'dynamodb' };

  it('selects the in-memory adapter', () => {
    expect(
      selectPersistenceAdapter(
        { driver: PersistenceDriver.MEMORY },
        memoryAdapter,
        dynamoDbAdapter,
      ),
    ).toBe(memoryAdapter);
  });

  it('selects the DynamoDB adapter', () => {
    expect(
      selectPersistenceAdapter(
        { driver: PersistenceDriver.DYNAMODB },
        memoryAdapter,
        dynamoDbAdapter,
      ),
    ).toBe(dynamoDbAdapter);
  });
});
