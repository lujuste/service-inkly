import { registerAs } from '@nestjs/config';
import { PersistenceDriver } from './environment.validation';

export interface PersistenceConfig {
  readonly driver: PersistenceDriver;
}

export const persistenceConfig = registerAs(
  'persistence',
  (): PersistenceConfig => ({
    driver:
      (process.env.PERSISTENCE_DRIVER as PersistenceDriver | undefined) ??
      PersistenceDriver.MEMORY,
  }),
);
