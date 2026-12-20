import { InvalidAuthSessionError } from '../errors/invalid-auth-session.error';
import { AuthSession } from './auth-session.entity';

describe('AuthSession', () => {
  it('creates a session without transforming its tokens', () => {
    const session = AuthSession.create({
      accessToken: '  access-token  ',
      refreshToken: '  refresh-token  ',
    });

    expect(session.accessToken).toBe('  access-token  ');
    expect(session.refreshToken).toBe('  refresh-token  ');
  });

  it.each([
    ['accessToken', '', 'refresh-token'],
    ['accessToken', '   ', 'refresh-token'],
    ['refreshToken', 'access-token', ''],
    ['refreshToken', 'access-token', '   '],
  ] as const)('rejects an invalid %s', (field, accessToken, refreshToken) => {
    expect(() => AuthSession.create({ accessToken, refreshToken })).toThrow(
      expect.objectContaining<Partial<InvalidAuthSessionError>>({
        code: 'INVALID_AUTH_SESSION',
        message: `Auth session requires a valid ${field}`,
      }),
    );
  });
});
