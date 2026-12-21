export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type HttpHeaders = Readonly<Record<string, string>>;

export type HttpQueryValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | readonly (string | number | boolean)[];

export type HttpQuery = Readonly<Record<string, HttpQueryValue>>;

export interface HttpRequest<TBody = unknown> {
  readonly method: HttpMethod;
  readonly url: string;
  readonly headers?: HttpHeaders;
  readonly query?: HttpQuery;
  readonly body?: TBody;
  readonly timeoutMs?: number;
  readonly signal?: AbortSignal;
}

export interface HttpResponse<TData> {
  readonly status: number;
  readonly data: TData;
  readonly headers: HttpHeaders;
}

export abstract class HttpClientPort {
  abstract request<TResponse, TBody = unknown>(
    request: HttpRequest<TBody>,
  ): Promise<HttpResponse<TResponse>>;
}
