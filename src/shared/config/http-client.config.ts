import { registerAs } from '@nestjs/config';

export interface HttpClientConfig {
  readonly timeoutMs: number;
  readonly maxContentLengthBytes: number;
  readonly maxBodyLengthBytes: number;
}

export const httpClientConfig = registerAs(
  'httpClient',
  (): HttpClientConfig => ({
    timeoutMs: Number(process.env.HTTP_CLIENT_TIMEOUT_MS ?? 10_000),
    maxContentLengthBytes: Number(
      process.env.HTTP_CLIENT_MAX_CONTENT_LENGTH_BYTES ?? 10_485_760,
    ),
    maxBodyLengthBytes: Number(
      process.env.HTTP_CLIENT_MAX_BODY_LENGTH_BYTES ?? 10_485_760,
    ),
  }),
);
