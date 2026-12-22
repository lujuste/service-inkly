import { type INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApplication } from '../src/shared/infrastructure/http/configure-application';

interface RegisterResponseBody {
  readonly data: {
    readonly user: {
      readonly id: string;
      readonly name: string;
      readonly email: string;
    };
    readonly session: {
      readonly expiresAt: string;
    };
    readonly token_type: 'Bearer';
    readonly token: string;
  };
}

interface AuthStartResponseBody {
  readonly data: {
    readonly expiresAt: string;
    readonly token_type: 'Bearer';
    readonly token: string;
  };
}

interface UserInfoResponseBody {
  readonly data: {
    readonly user: {
      readonly id: string;
      readonly name: string;
      readonly email: string;
      readonly createdAt: string;
    };
    readonly session: {
      readonly expiresAt: string;
      readonly channel: 'web' | 'mobile-app';
    };
  };
}

interface ErrorResponseBody {
  readonly statusCode: number;
  readonly code: string;
  readonly message: string;
}

describe('Auth register (e2e)', () => {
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

  it('POST /api/v1/auth/register creates the user and writes the opaque cookie', async () => {
    const password = 'a-secure-password';
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        name: '  Lucas Juste  ',
        email: '  Lucas@Example.COM  ',
        password,
      })
      .expect(201);
    const body = response.body as RegisterResponseBody;
    const cookies = response.headers['set-cookie'];

    expect(body.data.user).toMatchObject({
      name: 'Lucas Juste',
      email: 'lucas@example.com',
    });
    expect(typeof body.data.user.id).toBe('string');
    expect(Number.isNaN(Date.parse(body.data.session.expiresAt))).toBe(false);
    expect(body.data.token_type).toBe('Bearer');
    expect(body.data.token.split('.')).toHaveLength(3);
    expect(cookies).toHaveLength(1);
    expect(cookies?.[0]).toContain('inkly_session=');
    expect(cookies?.[0]).toContain('HttpOnly');
    expect(cookies?.[0]).toContain('SameSite=Lax');
    expect(JSON.stringify(body)).not.toContain(password);
    expect(JSON.stringify(body)).not.toContain('argon2');
  });

  it('POST /api/v1/auth/register validates the input', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        name: 'L',
        email: 'invalid-email',
        password: 'short',
      })
      .expect(400);
  });

  it('POST /api/v1/auth/start validates credentials and writes a new opaque cookie', async () => {
    const credentials = {
      email: 'login@example.com',
      password: 'a-secure-password',
    };
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ name: 'Login User', ...credentials })
      .expect(201);

    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/start')
      .send(credentials)
      .expect(200);
    const body = response.body as AuthStartResponseBody;
    const cookies = response.headers['set-cookie'];

    expect(Number.isNaN(Date.parse(body.data.expiresAt))).toBe(false);
    expect(body.data.token_type).toBe('Bearer');
    expect(body.data.token.split('.')).toHaveLength(3);
    expect(cookies).toHaveLength(1);
    expect(cookies?.[0]).toContain('inkly_session=');
    expect(cookies?.[0]).toContain('HttpOnly');
    expect(cookies?.[0]).toContain('SameSite=Lax');
    expect(JSON.stringify(body)).not.toContain(credentials.password);
  });

  it('POST /api/v1/auth/start returns the generic credentials error', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/start')
      .send({
        email: 'missing@example.com',
        password: 'wrong-password',
      })
      .expect(401);
    const body = response.body as ErrorResponseBody;

    expect(body).toMatchObject({
      statusCode: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid email or password',
    });
  });

  it('GET /api/v1/account/userinfo returns the authenticated user and session', async () => {
    const agent = request.agent(app.getHttpServer());
    await agent
      .post('/api/v1/auth/register')
      .send({
        name: 'User Info',
        email: 'userinfo@example.com',
        password: 'a-secure-password',
      })
      .expect(201);

    const response = await agent.get('/api/v1/account/userinfo').expect(200);
    const body = response.body as UserInfoResponseBody;

    expect(body.data.user).toMatchObject({
      name: 'User Info',
      email: 'userinfo@example.com',
    });
    expect(typeof body.data.user.id).toBe('string');
    expect(Number.isNaN(Date.parse(body.data.user.createdAt))).toBe(false);
    expect(Number.isNaN(Date.parse(body.data.session.expiresAt))).toBe(false);
    expect(body.data.session.channel).toBe('web');
    expect(JSON.stringify(body)).not.toContain('passwordHash');
  });

  it('GET /api/v1/account/userinfo rejects a request without a session', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/account/userinfo')
      .expect(401);
  });

  it('authenticates, reads userinfo and revokes a mobile JWT session', async () => {
    const credentials = {
      email: 'mobile-user@example.com',
      password: 'a-secure-password',
    };
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ name: 'Mobile User', ...credentials })
      .expect(201);

    const authResponse = await request(app.getHttpServer())
      .post('/api/v1/auth/start')
      .set('x-channel', 'mobile-app')
      .send(credentials)
      .expect(200);
    const authBody = authResponse.body as AuthStartResponseBody;
    const token = authBody.data.token;

    expect(authBody.data.token_type).toBe('Bearer');
    expect(token.split('.')).toHaveLength(3);
    expect(authResponse.headers['set-cookie']).toBeUndefined();

    const userInfoResponse = await request(app.getHttpServer())
      .get('/api/v1/account/userinfo')
      .set('Authorization', `Bearer ${token}`)
      .set('x-channel', 'mobile-app')
      .expect(200);
    const userInfoBody = userInfoResponse.body as UserInfoResponseBody;

    expect(userInfoBody.data.user.email).toBe(credentials.email);
    expect(userInfoBody.data.session.channel).toBe('mobile-app');

    await request(app.getHttpServer())
      .post('/api/v1/auth/end')
      .set('Authorization', `Bearer ${token}`)
      .set('x-channel', 'mobile-app')
      .expect(204);

    await request(app.getHttpServer())
      .get('/api/v1/account/userinfo')
      .set('Authorization', `Bearer ${token}`)
      .set('x-channel', 'mobile-app')
      .expect(401);
  });
});
