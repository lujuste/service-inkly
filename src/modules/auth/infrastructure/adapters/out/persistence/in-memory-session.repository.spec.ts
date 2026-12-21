import { Session } from '@modules/auth/domain/entities/session.entity';
import { InMemorySessionRepository } from './in-memory-session.repository';

function createSession(): Session {
  return Session.create({
    idHash: 'session-id-hash',
    userId: 'user-id',
    createdAt: new Date('2026-12-20T12:00:00.000Z'),
    expiresAt: new Date('2026-12-27T12:00:00.000Z'),
  });
}

describe('InMemorySessionRepository', () => {
  it('stores and finds a session only by its id hash', async () => {
    const repository = new InMemorySessionRepository();
    const session = createSession();

    await repository.save(session);

    await expect(repository.findByIdHash('session-id-hash')).resolves.toBe(
      session,
    );
    await expect(repository.findByIdHash('raw-session-id')).resolves.toBeNull();
  });

  it('deletes a session by its id hash', async () => {
    const repository = new InMemorySessionRepository();
    await repository.save(createSession());

    await repository.deleteByIdHash('session-id-hash');

    await expect(
      repository.findByIdHash('session-id-hash'),
    ).resolves.toBeNull();
  });
});
