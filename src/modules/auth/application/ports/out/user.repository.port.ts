import type { User } from '@modules/auth/domain/entities/user.entity';

export abstract class UserRepositoryPort {
  abstract findById(userId: string): Promise<User | null>;
  abstract findByEmail(email: string): Promise<User | null>;
  abstract create(user: User): Promise<void>;
}
