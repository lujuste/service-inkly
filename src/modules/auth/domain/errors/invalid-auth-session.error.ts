import { DomainError } from '@shared/domain/errors/domain.error';

export type AuthSessionTokenField = 'accessToken' | 'refreshToken';

export class InvalidAuthSessionError extends DomainError {
  constructor(field: AuthSessionTokenField) {
    super(`Auth session requires a valid ${field}`, 'INVALID_AUTH_SESSION');
  }
}
