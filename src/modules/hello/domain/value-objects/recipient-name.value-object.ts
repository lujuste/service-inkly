import { normalizeWhitespace } from '../../../../shared/helpers/normalize-whitespace.helper';
import { InvalidRecipientNameError } from '../errors/invalid-recipient-name.error';

const MAX_RECIPIENT_NAME_LENGTH = 100;

export class RecipientName {
  private constructor(public readonly value: string) {}

  static create(value: string): RecipientName {
    const normalizedValue = normalizeWhitespace(value);

    if (normalizedValue.length === 0) {
      throw new InvalidRecipientNameError('name cannot be empty');
    }

    if (normalizedValue.length > MAX_RECIPIENT_NAME_LENGTH) {
      throw new InvalidRecipientNameError(
        `name cannot exceed ${MAX_RECIPIENT_NAME_LENGTH} characters`,
      );
    }

    return new RecipientName(normalizedValue);
  }
}
