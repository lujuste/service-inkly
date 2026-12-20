import axios, {
  AxiosHeaders,
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
} from 'axios';
import { HttpClientError } from '@shared/application/errors/http-client.error';
import {
  HttpClientPort,
  type HttpHeaders,
  type HttpRequest,
  type HttpResponse,
} from '@shared/application/ports/http-client.port';

type AxiosRequestExecutor = Pick<AxiosInstance, 'request'>;

export class AxiosHttpClientAdapter extends HttpClientPort {
  constructor(private readonly client: AxiosRequestExecutor) {
    super();
  }

  async request<TResponse, TBody = unknown>(
    request: HttpRequest<TBody>,
  ): Promise<HttpResponse<TResponse>> {
    try {
      const response = await this.client.request<
        TResponse,
        AxiosResponse<TResponse>,
        TBody
      >(this.toAxiosRequest(request));

      return {
        status: response.status,
        data: response.data,
        headers: this.toHttpHeaders(response.headers),
      };
    } catch (error: unknown) {
      throw this.toHttpClientError(error);
    }
  }

  private toAxiosRequest<TBody>(
    request: HttpRequest<TBody>,
  ): AxiosRequestConfig<TBody> {
    const config: AxiosRequestConfig<TBody> = {
      method: request.method,
      url: request.url,
    };

    if (request.headers !== undefined) {
      config.headers = { ...request.headers };
    }

    if (request.query !== undefined) {
      config.params = request.query;
    }

    if (request.body !== undefined) {
      config.data = request.body;
    }

    if (request.timeoutMs !== undefined) {
      config.timeout = request.timeoutMs;
    }

    if (request.signal !== undefined) {
      config.signal = request.signal;
    }

    return config;
  }

  private toHttpHeaders(headers: AxiosResponse['headers']): HttpHeaders {
    const normalizedHeaders =
      headers instanceof AxiosHeaders ? headers.toJSON() : headers;

    return Object.fromEntries(
      Object.entries(normalizedHeaders)
        .filter(([, value]) => value !== null && value !== undefined)
        .map(([name, value]) => [
          name,
          Array.isArray(value) ? value.join(', ') : String(value),
        ]),
    );
  }

  private toHttpClientError(error: unknown): HttpClientError {
    if (!axios.isAxiosError(error)) {
      return new HttpClientError({
        kind: 'unknown',
        message: 'Unexpected HTTP client error',
      });
    }

    if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
      return new HttpClientError({
        kind: 'cancelled',
        message: error.message,
        code: error.code,
      });
    }

    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new HttpClientError({
        kind: 'timeout',
        message: error.message,
        code: error.code,
      });
    }

    if (error.response !== undefined) {
      return new HttpClientError({
        kind: 'http',
        message: error.message,
        status: error.response.status,
        code: error.code,
        responseBody: error.response.data,
      });
    }

    if (error.request !== undefined || error.code === 'ERR_NETWORK') {
      return new HttpClientError({
        kind: 'network',
        message: error.message,
        code: error.code,
      });
    }

    return new HttpClientError({
      kind: 'unknown',
      message: error.message,
      code: error.code,
    });
  }
}
