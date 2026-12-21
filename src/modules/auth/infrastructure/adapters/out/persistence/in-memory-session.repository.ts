import { SessionRepositoryPort } from '@modules/auth/application/ports/out/session.repository.port';
import type { Session } from '@modules/auth/domain/entities/session.entity';
import { Injectable } from '@nestjs/common';

@Injectable()
export class InMemorySessionRepository implements SessionRepositoryPort {
  private readonly sessionsByIdHash = new Map<string, Session>();

  save(session: Session): Promise<void> {
    this.sessionsByIdHash.set(session.idHash, session);

    return Promise.resolve();
  }

  findByIdHash(idHash: string): Promise<Session | null> {
    return Promise.resolve(this.sessionsByIdHash.get(idHash) ?? null);
  }

  deleteByIdHash(idHash: string): Promise<void> {
    this.sessionsByIdHash.delete(idHash);

    return Promise.resolve();
  }
}
