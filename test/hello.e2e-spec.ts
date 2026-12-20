import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApplication } from '../src/shared/infrastructure/http/configure-application';

interface HelloResponseBody {
  readonly data: {
    readonly id: string;
    readonly recipient: string;
    readonly message: string;
    readonly createdAt: string;
  };
}

interface ErrorResponseBody {
  readonly statusCode: number;
  readonly code: string;
  readonly message: string;
  readonly timestamp: string;
  readonly path: string;
}

describe('Hello (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApplication(app, app.get(ConfigService));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/hello greets the requested recipient', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/hello')
      .query({ name: 'Lucas' })
      .expect(200);
    const body = response.body as HelloResponseBody;

    expect(typeof body.data.id).toBe('string');
    expect(body.data.recipient).toBe('Lucas');
    expect(body.data.message).toBe('Olá, Lucas!');
    expect(Number.isNaN(Date.parse(body.data.createdAt))).toBe(false);
  });

  it('GET /api/v1/hello defaults the recipient to Mundo', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/hello')
      .expect(200);
    const body = response.body as HelloResponseBody;

    expect(typeof body.data.id).toBe('string');
    expect(body.data.recipient).toBe('Mundo');
    expect(body.data.message).toBe('Olá, Mundo!');
    expect(Number.isNaN(Date.parse(body.data.createdAt))).toBe(false);
  });

  it('GET /api/v1/hello rejects an empty name', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/hello')
      .query({ name: '' })
      .expect(400);
  });

  it('GET /api/v1/hello maps domain errors to HTTP', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/hello')
      .query({ name: '   ' })
      .expect(422);
    const body = response.body as ErrorResponseBody;

    expect(body.statusCode).toBe(422);
    expect(body.code).toBe('INVALID_RECIPIENT_NAME');
    expect(body.path).toContain('/api/v1/hello');
    expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
  });

  it('GET /api/v1/hello rejects unknown query fields', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/hello')
      .query({ unknown: 'field' })
      .expect(400);
  });
});
