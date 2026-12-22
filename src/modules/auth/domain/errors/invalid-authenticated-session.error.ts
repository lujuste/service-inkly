import { DomainError } from '@shared/domain/errors/domain.error';

export type InvalidAuthenticatedSessionField = 'id' | 'token' | 'userId';

export class InvalidAuthenticatedSessionError extends DomainError {
  constructor(field: InvalidAuthenticatedSessionField) {
    super(
      `Authenticated session requires a valid ${field}`,
      'INVALID_AUTHENTICATED_SESSION',
    );
  }
}
