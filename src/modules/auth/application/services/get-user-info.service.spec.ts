import { User } from '@modules/auth/domain/entities/user.entity';
import { UserNotFoundError } from '@modules/auth/domain/errors/user-not-found.error';
import { GetUserInfoService } from './get-user-info.service';

function createUser(): User {
  return User.create({
    id: 'user-id',
    name: 'Lucas',
    email: 'lucas@example.com',
    passwordHash: 'password-hash',
    createdAt: new Date('2026-12-20T12:00:00.000Z'),
  });
}

describe('GetUserInfoService', () => {
  it('returns the domain user found by session user id', async () => {
    const user = createUser();
    const findById = jest.fn().mockResolvedValue(user);
    const service = new GetUserInfoService({
      findById,
      findByEmail: jest.fn(),
      create: jest.fn(),
    });

    await expect(service.execute({ userId: 'user-id' })).resolves.toBe(user);
    expect(findById).toHaveBeenCalledWith('user-id');
  });

  it('throws a domain error when the user no longer exists', async () => {
    const service = new GetUserInfoService({
      findById: jest.fn().mockResolvedValue(null),
      findByEmail: jest.fn(),
      create: jest.fn(),
    });

    await expect(
      service.execute({ userId: 'missing-user-id' }),
    ).rejects.toBeInstanceOf(UserNotFoundError);
  });
});
