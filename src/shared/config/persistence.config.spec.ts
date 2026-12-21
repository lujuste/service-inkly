import { PersistenceDriver } from './environment.validation';
import { persistenceConfig } from './persistence.config';

describe('persistenceConfig', () => {
  const originalEnvironment = process.env;

  beforeEach(() => {
    process.env = { ...originalEnvironment };
  });

  afterAll(() => {
    process.env = originalEnvironment;
  });

  it('maps the selected persistence driver', () => {
    process.env.PERSISTENCE_DRIVER = PersistenceDriver.DYNAMODB;

    expect(persistenceConfig()).toEqual({
      driver: PersistenceDriver.DYNAMODB,
    });
  });

  it('uses memory as the safe local default', () => {
    delete process.env.PERSISTENCE_DRIVER;

    expect(persistenceConfig()).toEqual({
      driver: PersistenceDriver.MEMORY,
    });
  });
});
