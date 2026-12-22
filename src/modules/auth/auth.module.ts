import { Module } from '@nestjs/common';
import { SharedModule } from '@shared/shared.module';
import { DynamoDbModule } from '@shared/infrastructure/database/dynamodb/dynamodb.module';
import { AuthStartUseCase } from './application/ports/in/auth-start.use-case';
import { RegisterUseCase } from './application/ports/in/register.use-case';
import { PasswordHasherPort } from './application/ports/out/password-hasher.port';
import { SessionIdGeneratorPort } from './application/ports/out/session-id-generator.port';
import { Argon2PasswordHasherAdapter } from './infrastructure/adapters/out/cryptography/argon2-password-hasher.adapter';
import { CryptoSessionIdGeneratorAdapter } from './infrastructure/adapters/out/cryptography/crypto-session-id-generator.adapter';
import { InMemorySessionRepository } from './infrastructure/adapters/out/persistence/in-memory-session.repository';
import { InMemoryUserRepository } from './infrastructure/adapters/out/persistence/in-memory-user.repository';
import { DynamoDbSessionRepository } from './infrastructure/adapters/out/persistence/dynamodb/dynamodb-session.repository';
import { DynamoDbUserRepository } from './infrastructure/adapters/out/persistence/dynamodb/dynamodb-user.repository';
import { AuthController } from './infrastructure/adapters/http/auth-start.controller';
import { RegisterController } from './infrastructure/adapters/http/register.controller';
import { authStartUseCaseProvider } from './infrastructure/providers/auth-start-use-case.provider';
import { registerUseCaseProvider } from './infrastructure/providers/register-use-case.provider';
import {
  authDynamoDbTableNameProvider,
  sessionRepositoryProvider,
  userRepositoryProvider,
} from './infrastructure/providers/auth-persistence.providers';
import { authEndUseCaseProvider } from './infrastructure/providers/auth-end-use-case.provider';
import { AuthEndUseCase } from './application/ports/in/auth-end.use-case';
import { sessionTokenSignerProvider } from './infrastructure/providers/jwt-token.provider';
import { SessionTokenSignerPort } from './application/ports/out/session-token-signer.port';
import { jwtTokenModule } from '@shared/config/jwt-token.config';
import { AuthSessionGuard } from '@shared/infrastructure/http/guards/auth-session.guard';
import { GetUserInfoUseCase } from './application/ports/in/get-user-info.use-case';
import { UserInfoController } from './infrastructure/adapters/http/user-info.controller';
import { getUserInfoUseCaseProvider } from './infrastructure/providers/get-user-info-use-case.provider';

@Module({
  imports: [SharedModule, DynamoDbModule, jwtTokenModule],
  controllers: [RegisterController, AuthController, UserInfoController],
  providers: [
    AuthSessionGuard,
    sessionTokenSignerProvider,
    InMemoryUserRepository,
    InMemorySessionRepository,
    DynamoDbUserRepository,
    DynamoDbSessionRepository,
    authDynamoDbTableNameProvider,
    userRepositoryProvider,
    sessionRepositoryProvider,
    {
      provide: PasswordHasherPort,
      useClass: Argon2PasswordHasherAdapter,
    },
    {
      provide: SessionIdGeneratorPort,
      useClass: CryptoSessionIdGeneratorAdapter,
    },
    registerUseCaseProvider,
    authStartUseCaseProvider,
    authEndUseCaseProvider,
    getUserInfoUseCaseProvider,
  ],
  exports: [
    RegisterUseCase,
    AuthStartUseCase,
    AuthEndUseCase,
    GetUserInfoUseCase,
    SessionTokenSignerPort,
    AuthSessionGuard,
  ],
})
export class AuthModule {}
