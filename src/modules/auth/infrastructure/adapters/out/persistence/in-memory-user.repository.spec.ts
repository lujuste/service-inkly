import { User } from '@modules/auth/domain/entities/user.entity';
import { EmailAlreadyInUseError } from '@modules/auth/domain/errors/email-already-in-use.error';
import { InMemoryUserRepository } from './in-memory-user.repository';

function createUser(id = 'user-id'): User {
  return User.create({
    id,
    name: 'Lucas',
    email: 'lucas@example.com',
    passwordHash: 'password-hash',
    createdAt: new Date('2026-12-20T12:00:00.000Z'),
  });
}

describe('InMemoryUserRepository', () => {
  it('stores and finds a user by normalized email', async () => {
    const repository = new InMemoryUserRepository();
    const user = createUser();

    await repository.create(user);

    await expect(repository.findByEmail('  LUCAS@EXAMPLE.COM  ')).resolves.toBe(
      user,
    );
  });

  it('stores and finds a user by id', async () => {
    const repository = new InMemoryUserRepository();
    const user = createUser();

    await repository.create(user);

    await expect(repository.findById('user-id')).resolves.toBe(user);
  });

  it('returns null when the user id does not exist', async () => {
    const repository = new InMemoryUserRepository();

    await expect(repository.findById('missing-user-id')).resolves.toBeNull();
  });

  it('returns null when the email is not registered', async () => {
    const repository = new InMemoryUserRepository();

    await expect(
      repository.findByEmail('missing@example.com'),
    ).resolves.toBeNull();
  });

  it('guarantees email uniqueness on write', async () => {
    const repository = new InMemoryUserRepository();
    await repository.create(createUser());

    await expect(repository.create(createUser('another-id'))).rejects.toThrow(
      EmailAlreadyInUseError,
    );
  });
});
