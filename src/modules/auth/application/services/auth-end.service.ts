import type { AuthEndInputDto } from '../dtos/auth-end.input.dto';
import type { AuthEndUseCase } from '../ports/in/auth-end.use-case';
import type { SessionIdGeneratorPort } from '../ports/out/session-id-generator.port';
import type { SessionRepositoryPort } from '../ports/out/session.repository.port';

export class AuthEndService implements AuthEndUseCase {
  constructor(
    private readonly sessions: SessionRepositoryPort,
    private readonly sessionIds: SessionIdGeneratorPort,
  ) {}

  async execute({ idHash }: AuthEndInputDto): Promise<void> {
    if (!idHash) return;
    await this.sessions.deleteByIdHash(this.sessionIds.hash(idHash));
  }
}
