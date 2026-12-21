import { InvalidUserError } from '../errors/invalid-user.error';
import { User } from './user.entity';

describe('User', () => {
  const createdAt = new Date('2026-12-20T12:00:00.000Z');

  it('normalizes the user data and stores only the password hash', () => {
    const user = User.create({
      id: 'user-id',
      name: '  Lucas Juste  ',
      email: '  Lucas@Example.COM  ',
      passwordHash: 'password-hash',
      createdAt,
    });

    expect(user.name).toBe('Lucas Juste');
    expect(user.email).toBe('lucas@example.com');
    expect(user.passwordHash).toBe('password-hash');
    expect(user.createdAt).toEqual(createdAt);
    expect(user.createdAt).not.toBe(createdAt);
  });

  it.each([
    ['id', { id: '' }],
    ['name', { name: '   ' }],
    ['email', { email: 'invalid-email' }],
    ['passwordHash', { passwordHash: '' }],
    ['createdAt', { createdAt: new Date('invalid') }],
  ] as const)('rejects an invalid %s', (field, override) => {
    expect(() =>
      User.create({
        id: 'user-id',
        name: 'Lucas',
        email: 'lucas@example.com',
        passwordHash: 'password-hash',
        createdAt,
        ...override,
      }),
    ).toThrow(InvalidUserError);

    try {
      User.create({
        id: 'user-id',
        name: 'Lucas',
        email: 'lucas@example.com',
        passwordHash: 'password-hash',
        createdAt,
        ...override,
      });
    } catch (error: unknown) {
      expect(error).toMatchObject({
        code: 'INVALID_USER',
        message: `User requires a valid ${field}`,
      });
    }
  });
});
