import { AxiosHeaders, type AxiosInstance } from 'axios';
import { HttpClientError } from '@shared/application/errors/http-client.error';
import { AxiosHttpClientAdapter } from './axios-http-client.adapter';

function createSubject(): {
  readonly adapter: AxiosHttpClientAdapter;
  readonly requestMock: jest.Mock;
} {
  const requestMock = jest.fn();
  const client = { request: requestMock } as unknown as AxiosInstance;

  return {
    adapter: new AxiosHttpClientAdapter(client),
    requestMock,
  };
}

function createAxiosError(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    isAxiosError: true,
    name: 'AxiosError',
    message: 'HTTP request failed',
    toJSON: () => ({}),
    ...overrides,
  };
}

async function captureHttpClientError(
  promise: Promise<unknown>,
): Promise<HttpClientError> {
  try {
    await promise;
  } catch (error: unknown) {
    if (error instanceof HttpClientError) {
      return error;
    }

    throw error;
  }

  throw new Error('Expected the HTTP request to fail');
}

describe('AxiosHttpClientAdapter', () => {
  it('maps the neutral request to Axios and normalizes the response', async () => {
    const { adapter, requestMock } = createSubject();
    const signal = new AbortController().signal;
    const responseBody = { accessToken: 'token' };
    const requestBody = { email: 'user@example.com', password: 'secret' };
    requestMock.mockResolvedValue({
      status: 201,
      data: responseBody,
      headers: new AxiosHeaders({
        'content-type': 'application/json',
        'x-request-id': 'request-id',
      }),
    });

    const response = await adapter.request<
      typeof responseBody,
      typeof requestBody
    >({
      method: 'POST',
      url: 'https://identity.example.com/sessions',
      headers: { 'x-api-key': 'api-key' },
      query: { source: 'inkly', active: true },
      body: requestBody,
      timeoutMs: 2_000,
      signal,
    });

    expect(requestMock).toHaveBeenCalledWith({
      method: 'POST',
      url: 'https://identity.example.com/sessions',
      headers: { 'x-api-key': 'api-key' },
      params: { source: 'inkly', active: true },
      data: requestBody,
      timeout: 2_000,
      signal,
    });
    expect(response).toEqual({
      status: 201,
      data: responseBody,
      headers: {
        'content-type': 'application/json',
        'x-request-id': 'request-id',
      },
    });
  });

  it('keeps a minimal request minimal and handles raw response headers', async () => {
    const { adapter, requestMock } = createSubject();
    requestMock.mockResolvedValue({
      status: 204,
      data: undefined,
      headers: {
        etag: 'version-1',
        ignored: null,
      },
    });

    const response = await adapter.request<void>({
      method: 'GET',
      url: 'https://identity.example.com/health',
    });

    expect(requestMock).toHaveBeenCalledWith({
      method: 'GET',
      url: 'https://identity.example.com/health',
    });
    expect(response).toEqual({
      status: 204,
      data: undefined,
      headers: { etag: 'version-1' },
    });
  });

  it('normalizes an HTTP response error', async () => {
    const { adapter, requestMock } = createSubject();
    const responseBody = { code: 'INVALID_CREDENTIALS' };
    requestMock.mockRejectedValue(
      createAxiosError({
        code: 'ERR_BAD_REQUEST',
        response: {
          status: 401,
          data: responseBody,
        },
      }),
    );

    const error = await captureHttpClientError(
      adapter.request({ method: 'POST', url: '/sessions' }),
    );

    expect(error).toMatchObject({
      kind: 'http',
      status: 401,
      code: 'ERR_BAD_REQUEST',
      responseBody,
    });
  });

  it.each(['ECONNABORTED', 'ETIMEDOUT'])(
    'normalizes the Axios timeout code %s',
    async (code) => {
      const { adapter, requestMock } = createSubject();
      requestMock.mockRejectedValue(createAxiosError({ code }));

      const error = await captureHttpClientError(
        adapter.request({ method: 'GET', url: '/slow-resource' }),
      );

      expect(error).toMatchObject({ kind: 'timeout', code });
    },
  );

  it('normalizes a cancelled request', async () => {
    const { adapter, requestMock } = createSubject();
    requestMock.mockRejectedValue(createAxiosError({ code: 'ERR_CANCELED' }));

    const error = await captureHttpClientError(
      adapter.request({ method: 'GET', url: '/resource' }),
    );

    expect(error).toMatchObject({
      kind: 'cancelled',
      code: 'ERR_CANCELED',
    });
  });

  it('normalizes a network error without inventing an HTTP status', async () => {
    const { adapter, requestMock } = createSubject();
    requestMock.mockRejectedValue(
      createAxiosError({ code: 'ERR_NETWORK', request: {} }),
    );

    const error = await captureHttpClientError(
      adapter.request({ method: 'GET', url: '/resource' }),
    );

    expect(error).toMatchObject({ kind: 'network', code: 'ERR_NETWORK' });
    expect(error.status).toBeUndefined();
  });

  it('normalizes Axios setup errors', async () => {
    const { adapter, requestMock } = createSubject();
    requestMock.mockRejectedValue(createAxiosError({ code: 'ERR_BAD_OPTION' }));

    const error = await captureHttpClientError(
      adapter.request({ method: 'GET', url: '/resource' }),
    );

    expect(error).toMatchObject({ kind: 'unknown', code: 'ERR_BAD_OPTION' });
  });

  it('normalizes errors not created by Axios', async () => {
    const { adapter, requestMock } = createSubject();
    const cause = new Error('unexpected failure');
    requestMock.mockRejectedValue(cause);

    const error = await captureHttpClientError(
      adapter.request({ method: 'GET', url: '/resource' }),
    );

    expect(error).toMatchObject({
      kind: 'unknown',
      message: 'Unexpected HTTP client error',
    });
    expect(error.cause).toBeUndefined();
  });
});
