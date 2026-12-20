import { DomainError } from '../../../../shared/domain/errors/domain.error';

export class InvalidRecipientNameError extends DomainError {
  constructor(reason: string) {
    super(`Invalid recipient name: ${reason}`, 'INVALID_RECIPIENT_NAME');
  }
}
