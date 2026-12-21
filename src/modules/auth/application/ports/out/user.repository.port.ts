import type { User } from '@modules/auth/domain/entities/user.entity';

export abstract class UserRepositoryPort {
  abstract findByEmail(email: string): Promise<User | null>;
  /** A implementação deve garantir a unicidade do e-mail na escrita. */
  abstract create(user: User): Promise<void>;
}
