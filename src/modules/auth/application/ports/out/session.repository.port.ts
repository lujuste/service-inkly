import type { Session } from '@modules/auth/domain/entities/session.entity';

export abstract class SessionRepositoryPort {
  abstract save(session: Session): Promise<void>;
  abstract findByIdHash(idHash: string): Promise<Session | null>;
  abstract deleteByIdHash(idHash: string): Promise<void>;
}
