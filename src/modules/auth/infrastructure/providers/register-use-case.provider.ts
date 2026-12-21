import { RegisterUseCase } from '@modules/auth/application/ports/in/register.use-case';
import { PasswordHasherPort } from '@modules/auth/application/ports/out/password-hasher.port';
import { SessionIdGeneratorPort } from '@modules/auth/application/ports/out/session-id-generator.port';
import { SessionTokenSignerPort } from '@modules/auth/application/ports/out/session-token-signer.port';
import { SessionRepositoryPort } from '@modules/auth/application/ports/out/session.repository.port';
import { UserRepositoryPort } from '@modules/auth/application/ports/out/user.repository.port';
import { RegisterService } from '@modules/auth/application/services/register.service';
import { Provider } from '@nestjs/common';
import { ClockPort } from '@shared/application/ports/clock.port';
import { IdGeneratorPort } from '@shared/application/ports/id-generator.port';

export const registerUseCaseProvider: Provider = {
  provide: RegisterUseCase,
  useFactory: (
    users: UserRepositoryPort,
    sessions: SessionRepositoryPort,
    passwordHasher: PasswordHasherPort,
    sessionIds: SessionIdGeneratorPort,
    clock: ClockPort,
    ids: IdGeneratorPort,
    tokenSigner: SessionTokenSignerPort,
  ) =>
    new RegisterService(
      users,
      sessions,
      passwordHasher,
      sessionIds,
      clock,
      ids,
      tokenSigner,
    ),
  inject: [
    UserRepositoryPort,
    SessionRepositoryPort,
    PasswordHasherPort,
    SessionIdGeneratorPort,
    ClockPort,
    IdGeneratorPort,
    SessionTokenSignerPort,
  ],
};
