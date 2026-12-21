import { Module, type FactoryProvider } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import axios, { type AxiosInstance } from 'axios';
import { HttpClientPort } from '@shared/application/ports/http-client.port';
import type { HttpClientConfig } from '@shared/config/http-client.config';
import { AxiosHttpClientAdapter } from '../adapters/http/axios-http-client.adapter';

const AXIOS_INSTANCE = Symbol('AXIOS_INSTANCE');

const axiosInstanceProvider: FactoryProvider<AxiosInstance> = {
  provide: AXIOS_INSTANCE,
  inject: [ConfigService],
  useFactory: (configService: ConfigService): AxiosInstance => {
    const config = configService.getOrThrow<HttpClientConfig>('httpClient');

    return axios.create({
      timeout: config.timeoutMs,
      maxContentLength: config.maxContentLengthBytes,
      maxBodyLength: config.maxBodyLengthBytes,
      transitional: {
        clarifyTimeoutError: true,
      },
    });
  },
};

const httpClientProvider: FactoryProvider<HttpClientPort> = {
  provide: HttpClientPort,
  inject: [AXIOS_INSTANCE],
  useFactory: (axiosInstance: AxiosInstance): HttpClientPort =>
    new AxiosHttpClientAdapter(axiosInstance),
};

@Module({
  imports: [ConfigModule],
  providers: [axiosInstanceProvider, httpClientProvider],
  exports: [HttpClientPort],
})
export class HttpClientModule {}
