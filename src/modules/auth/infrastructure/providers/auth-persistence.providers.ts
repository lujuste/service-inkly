import type { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SessionRepositoryPort } from '@modules/auth/application/ports/out/session.repository.port';
import { UserRepositoryPort } from '@modules/auth/application/ports/out/user.repository.port';
import type { DynamoDbConfig } from '@shared/config/dynamodb.config';
import { PersistenceDriver } from '@shared/config/environment.validation';
import type { PersistenceConfig } from '@shared/config/persistence.config';
import { DynamoDbSessionRepository } from '../adapters/out/persistence/dynamodb/dynamodb-session.repository';
import { AUTH_DYNAMODB_TABLE_NAME } from '../adapters/out/persistence/dynamodb/dynamodb-auth.constants';
import { DynamoDbUserRepository } from '../adapters/out/persistence/dynamodb/dynamodb-user.repository';
import { InMemorySessionRepository } from '../adapters/out/persistence/in-memory-session.repository';
import { InMemoryUserRepository } from '../adapters/out/persistence/in-memory-user.repository';

export function selectPersistenceAdapter<T>(
  config: PersistenceConfig,
  memoryAdapter: T,
  dynamoDbAdapter: T,
): T {
  return config.driver === PersistenceDriver.DYNAMODB
    ? dynamoDbAdapter
    : memoryAdapter;
}

export const authDynamoDbTableNameProvider: FactoryProvider<string> = {
  provide: AUTH_DYNAMODB_TABLE_NAME,
  inject: [ConfigService],
  useFactory: (configService: ConfigService): string =>
    configService.getOrThrow<DynamoDbConfig>('dynamodb').tables.auth,
};

export const userRepositoryProvider: FactoryProvider<UserRepositoryPort> = {
  provide: UserRepositoryPort,
  inject: [ConfigService, InMemoryUserRepository, DynamoDbUserRepository],
  useFactory: (
    configService: ConfigService,
    memoryRepository: InMemoryUserRepository,
    dynamoDbRepository: DynamoDbUserRepository,
  ): UserRepositoryPort =>
    selectPersistenceAdapter<UserRepositoryPort>(
      configService.getOrThrow<PersistenceConfig>('persistence'),
      memoryRepository,
      dynamoDbRepository,
    ),
};

export const sessionRepositoryProvider: FactoryProvider<SessionRepositoryPort> =
  {
    provide: SessionRepositoryPort,
    inject: [
      ConfigService,
      InMemorySessionRepository,
      DynamoDbSessionRepository,
    ],
    useFactory: (
      configService: ConfigService,
      memoryRepository: InMemorySessionRepository,
      dynamoDbRepository: DynamoDbSessionRepository,
    ): SessionRepositoryPort =>
      selectPersistenceAdapter<SessionRepositoryPort>(
        configService.getOrThrow<PersistenceConfig>('persistence'),
        memoryRepository,
        dynamoDbRepository,
      ),
  };
