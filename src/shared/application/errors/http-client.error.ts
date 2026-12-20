export type HttpClientErrorKind =
  'http' | 'timeout' | 'network' | 'cancelled' | 'unknown';

export interface HttpClientErrorDetails {
  readonly kind: HttpClientErrorKind;
  readonly message: string;
  readonly status?: number;
  readonly code?: string;
  readonly responseBody?: unknown;
}

export class HttpClientError extends Error {
  readonly kind: HttpClientErrorKind;
  readonly status?: number;
  readonly code?: string;
  readonly responseBody?: unknown;

  constructor(details: HttpClientErrorDetails) {
    super(details.message);
    this.name = HttpClientError.name;
    this.kind = details.kind;
    this.status = details.status;
    this.code = details.code;
    this.responseBody = details.responseBody;
  }
}
