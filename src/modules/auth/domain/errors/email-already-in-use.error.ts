import { DomainError } from '@shared/domain/errors/domain.error';

export class EmailAlreadyInUseError extends DomainError {
  constructor() {
    super('Email already in use', 'EMAIL_ALREADY_IN_USE');
  }
}
