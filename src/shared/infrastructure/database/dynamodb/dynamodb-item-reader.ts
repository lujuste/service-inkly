export type DynamoDbItem = Readonly<Record<string, unknown>>;

export class InvalidDynamoDbItemError extends Error {
  constructor(attribute: string, expectedType: string) {
    super(`DynamoDB item attribute ${attribute} must be ${expectedType}`);
    this.name = 'InvalidDynamoDbItemError';
  }
}

export function readRequiredString(
  item: DynamoDbItem,
  attribute: string,
): string {
  const value = item[attribute];

  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidDynamoDbItemError(attribute, 'a non-empty string');
  }

  return value;
}

export function readRequiredInteger(
  item: DynamoDbItem,
  attribute: string,
): number {
  const value = item[attribute];

  if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
    throw new InvalidDynamoDbItemError(attribute, 'a safe integer');
  }

  return value;
}

export function readRequiredIsoDate(
  item: DynamoDbItem,
  attribute: string,
): Date {
  const value = readRequiredString(item, attribute);
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new InvalidDynamoDbItemError(attribute, 'a valid ISO date');
  }

  return date;
}
