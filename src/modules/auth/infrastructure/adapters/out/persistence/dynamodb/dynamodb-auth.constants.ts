export const AUTH_DYNAMODB_TABLE_NAME = Symbol('AUTH_DYNAMODB_TABLE_NAME');

export const AUTH_DYNAMODB_KEYS = {
  userProfileSortKey: 'PROFILE',
  emailLookupSortKey: 'EMAIL',
  sessionSortKey: 'SESSION',
} as const;

export const AUTH_DYNAMODB_ENTITY_TYPES = {
  user: 'USER',
  email: 'EMAIL',
  session: 'SESSION',
} as const;
