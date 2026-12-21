import { ClockPort } from '@shared/application/ports/clock.port';
import { IdGeneratorPort } from '@shared/application/ports/id-generator.port';
import { Session } from '@modules/auth/domain/entities/session.entity';
import { User } from '@modules/auth/domain/entities/user.entity';
import { EmailAlreadyInUseError } from '@modules/auth/domain/errors/email-already-in-use.error';
import type { RegisterInputDto } from '../dtos/register.input.dto';
import type { RegisterOutputDto } from '../dtos/register.output.dto';
import { RegisterUseCase } from '../ports/in/register.use-case';
import { PasswordHasherPort } from '../ports/out/password-hasher.port';
import { SessionIdGeneratorPort } from '../ports/out/session-id-generator.port';
import { SessionRepositoryPort } from '../ports/out/session.repository.port';
import { UserRepositoryPort } from '../ports/out/user.repository.port';

const DEFAULT_SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 dias

export class RegisterService implements RegisterUseCase {
  constructor(
    private readonly users: UserRepositoryPort,
    private readonly sessions: SessionRepositoryPort,
    private readonly passwordHasher: PasswordHasherPort,
    private readonly sessionIds: SessionIdGeneratorPort,
    private readonly clock: ClockPort,
    private readonly ids: IdGeneratorPort,
    private readonly sessionTtlMs: number = DEFAULT_SESSION_TTL_MS,
  ) {}

  async execute(input: RegisterInputDto): Promise<RegisterOutputDto> {
    const email = User.normalizeEmail(input.email);
    const userAlreadyExists = (await this.users.findByEmail(email)) !== null;
    if (userAlreadyExists) {
      throw new EmailAlreadyInUseError();
    }

    const now = this.clock.now();
    const user = User.create({
      id: this.ids.generate(),
      name: input.name,
      email,
      passwordHash: await this.passwordHasher.hash(input.password),
      createdAt: now,
    });

    await this.users.create(user);

    const generatedSessionId = this.sessionIds.generate();
    const session = Session.create({
      idHash: generatedSessionId.hash,
      userId: user.id,
      createdAt: now,
      expiresAt: new Date(now.getTime() + this.sessionTtlMs),
    });

    await this.sessions.save(session);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      session: {
        id: generatedSessionId.id,
        expiresAt: session.expiresAt,
      },
    };
  }
}
