import { DomainError } from '@shared/domain/errors/domain.error';

export type InvalidUserField =
  'id' | 'name' | 'email' | 'passwordHash' | 'createdAt';

export class InvalidUserError extends DomainError {
  constructor(field: InvalidUserField) {
    super(`User requires a valid ${field}`, 'INVALID_USER');
  }
}
