import { UserRepositoryPort } from '@modules/auth/application/ports/out/user.repository.port';
import { User } from '@modules/auth/domain/entities/user.entity';
import { EmailAlreadyInUseError } from '@modules/auth/domain/errors/email-already-in-use.error';
import { Injectable } from '@nestjs/common';

@Injectable()
export class InMemoryUserRepository implements UserRepositoryPort {
  private readonly usersById = new Map<string, User>();
  private readonly usersByEmail = new Map<string, User>();

  findById(userId: string): Promise<User | null> {
    return Promise.resolve(this.usersById.get(userId) ?? null);
  }

  findByEmail(email: string): Promise<User | null> {
    const normalizedEmail = User.normalizeEmail(email);

    return Promise.resolve(this.usersByEmail.get(normalizedEmail) ?? null);
  }

  create(user: User): Promise<void> {
    const email = User.normalizeEmail(user.email);

    if (this.usersByEmail.has(email)) {
      return Promise.reject(new EmailAlreadyInUseError());
    }

    this.usersById.set(user.id, user);
    this.usersByEmail.set(email, user);

    return Promise.resolve();
  }
}
