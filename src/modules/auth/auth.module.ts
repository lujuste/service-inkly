import { Module } from '@nestjs/common';
import { SharedModule } from '@shared/shared.module';
import { AuthStartUseCase } from './application/ports/in/auth-start.use-case';
import { RegisterUseCase } from './application/ports/in/register.use-case';
import { PasswordHasherPort } from './application/ports/out/password-hasher.port';
import { SessionIdGeneratorPort } from './application/ports/out/session-id-generator.port';
import { SessionRepositoryPort } from './application/ports/out/session.repository.port';
import { UserRepositoryPort } from './application/ports/out/user.repository.port';
import { Argon2PasswordHasherAdapter } from './infrastructure/adapters/out/cryptography/argon2-password-hasher.adapter';
import { CryptoSessionIdGeneratorAdapter } from './infrastructure/adapters/out/cryptography/crypto-session-id-generator.adapter';
import { InMemorySessionRepository } from './infrastructure/adapters/out/persistence/in-memory-session.repository';
import { InMemoryUserRepository } from './infrastructure/adapters/out/persistence/in-memory-user.repository';
import { AuthController } from './infrastructure/adapters/http/auth-start.controller';
import { RegisterController } from './infrastructure/adapters/http/register.controller';
import { authStartUseCaseProvider } from './infrastructure/providers/auth-start-use-case.provider';
import { registerUseCaseProvider } from './infrastructure/providers/register-use-case.provider';

@Module({
  imports: [SharedModule],
  controllers: [RegisterController, AuthController],
  providers: [
    {
      provide: UserRepositoryPort,
      useClass: InMemoryUserRepository,
    },
    {
      provide: SessionRepositoryPort,
      useClass: InMemorySessionRepository,
    },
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
  ],
  exports: [RegisterUseCase, AuthStartUseCase],
})
export class AuthModule {}
