import { DomainError } from '@shared/domain/errors/domain.error';

export type InvalidSessionField =
  'idHash' | 'userId' | 'createdAt' | 'expiresAt';

export class InvalidSessionError extends DomainError {
  constructor(field: InvalidSessionField) {
    super(`Session requires a valid ${field}`, 'INVALID_SESSION');
  }
}
