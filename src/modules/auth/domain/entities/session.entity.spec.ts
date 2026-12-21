import { InvalidSessionError } from '../errors/invalid-session.error';
import { Session } from './session.entity';

describe('Session', () => {
  const createdAt = new Date('2026-12-20T12:00:00.000Z');
  const expiresAt = new Date('2026-12-27T12:00:00.000Z');

  it('stores only the session id hash and controls expiration', () => {
    const session = Session.create({
      idHash: 'session-id-hash',
      userId: 'user-id',
      createdAt,
      expiresAt,
    });

    expect(session.idHash).toBe('session-id-hash');
    expect(session.isExpired(new Date('2026-12-27T11:59:59.999Z'))).toBe(false);
    expect(session.isExpired(expiresAt)).toBe(true);
    expect(session.createdAt).not.toBe(createdAt);
    expect(session.expiresAt).not.toBe(expiresAt);
  });

  it.each([
    ['idHash', { idHash: '' }],
    ['userId', { userId: '' }],
    ['createdAt', { createdAt: new Date('invalid') }],
    ['expiresAt', { expiresAt: new Date('invalid') }],
    ['expiresAt', { expiresAt: createdAt }],
  ] as const)('rejects an invalid %s', (field, override) => {
    expect(() =>
      Session.create({
        idHash: 'session-id-hash',
        userId: 'user-id',
        createdAt,
        expiresAt,
        ...override,
      }),
    ).toThrow(InvalidSessionError);

    try {
      Session.create({
        idHash: 'session-id-hash',
        userId: 'user-id',
        createdAt,
        expiresAt,
        ...override,
      });
    } catch (error: unknown) {
      expect(error).toMatchObject({
        code: 'INVALID_SESSION',
        message: `Session requires a valid ${field}`,
      });
    }
  });
});
