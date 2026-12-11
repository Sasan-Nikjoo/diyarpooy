import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { clearMailpit, extractToken, waitForMessage } from './mailpit';

const ORIGIN = 'http://localhost:3002';
const PASSWORD = 'Correct horse battery staple 123!';

describe('auth integration', () => {
  let app: INestApplication;
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = new PrismaClient();
    await prisma.session.deleteMany();
    await prisma.authToken.deleteMany();
    await prisma.user.deleteMany();
    await prisma.rateLimit.deleteMany();
    await prisma.$disconnect();

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  beforeEach(async () => {
    const cleanup = new PrismaClient();
    await cleanup.rateLimit.deleteMany();
    await cleanup.$disconnect();
    await clearMailpit();
  });

  afterAll(async () => {
    await app.close();
  });

  function email(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}@example.com`;
  }

  async function csrf(agent: ReturnType<typeof request.agent>): Promise<string> {
    const response = await agent.get('/api/v1/auth/csrf').expect(200);
    return response.body.token as string;
  }

  async function registerAndVerify(
    agent: ReturnType<typeof request.agent>,
    emailAddress: string,
  ): Promise<void> {
    const token = await csrf(agent);
    await agent
      .post('/api/v1/auth/register')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', token)
      .send({
        email: emailAddress,
        password: PASSWORD,
        displayName: 'Test User',
        locale: 'fa',
      })
      .expect(202);

    const mail = await waitForMessage(emailAddress);
    const verifyToken = extractToken(mail.text);

    await agent
      .post('/api/v1/auth/verify-email')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', token)
      .send({ token: verifyToken })
      .expect(204);
  }

  it('rejects unsafe requests without trusted Origin or CSRF token', async () => {
    const agent = request.agent(app.getHttpServer());
    const token = await csrf(agent);

    await agent
      .post('/api/v1/auth/register')
      .set('X-CSRF-Token', token)
      .send({ email: email('no-origin'), password: PASSWORD, displayName: 'No Origin', locale: 'fa' })
      .expect(403);

    await agent
      .post('/api/v1/auth/register')
      .set('Origin', ORIGIN)
      .send({ email: email('no-csrf'), password: PASSWORD, displayName: 'No CSRF', locale: 'fa' })
      .expect(403);
  });

  it('registers, verifies, logs in, returns the owner profile and revokes on logout', async () => {
    const agent = request.agent(app.getHttpServer());
    const emailAddress = email('full-flow');
    await registerAndVerify(agent, emailAddress);

    const loginToken = await csrf(agent);
    const login = await agent
      .post('/api/v1/auth/login')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', loginToken)
      .send({ email: emailAddress, password: PASSWORD })
      .expect(200);

    expect(login.body).toMatchObject({
      email: emailAddress,
      displayName: 'Test User',
      locale: 'fa',
      role: 'user',
    });
    expect(login.body.passwordHash).toBeUndefined();

    const me = await agent.get('/api/v1/me').expect(200);
    expect(me.body.email).toBe(emailAddress);

    const sessionCsrf = await csrf(agent);
    await agent
      .post('/api/v1/auth/logout')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', sessionCsrf)
      .expect(204);

    await agent.get('/api/v1/me').expect(401);
  });

  it('rejects replay of a consumed verification token', async () => {
    const agent = request.agent(app.getHttpServer());
    const emailAddress = email('replay');
    const token = await csrf(agent);
    await agent
      .post('/api/v1/auth/register')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', token)
      .send({ email: emailAddress, password: PASSWORD, displayName: 'Replay', locale: 'fa' })
      .expect(202);

    const mail = await waitForMessage(emailAddress);
    const verifyToken = extractToken(mail.text);
    await agent
      .post('/api/v1/auth/verify-email')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', token)
      .send({ token: verifyToken })
      .expect(204);
    await agent
      .post('/api/v1/auth/verify-email')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', token)
      .send({ token: verifyToken })
      .expect(400);
  });

  it('does not create a session before email verification', async () => {
    const agent = request.agent(app.getHttpServer());
    const emailAddress = email('unverified');
    const token = await csrf(agent);
    await agent
      .post('/api/v1/auth/register')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', token)
      .send({ email: emailAddress, password: PASSWORD, displayName: 'Unverified', locale: 'fa' })
      .expect(202);

    await agent
      .post('/api/v1/auth/login')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', token)
      .send({ email: emailAddress, password: PASSWORD })
      .expect(401);
  });

  it('resets a password, revokes sessions and accepts only the new password', async () => {
    const agent = request.agent(app.getHttpServer());
    const emailAddress = email('reset');
    await registerAndVerify(agent, emailAddress);

    const loginToken = await csrf(agent);
    await agent
      .post('/api/v1/auth/login')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', loginToken)
      .send({ email: emailAddress, password: PASSWORD })
      .expect(200);
    const sessionCsrf = await csrf(agent);

    await agent
      .post('/api/v1/auth/forgot-password')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', sessionCsrf)
      .send({ email: emailAddress, locale: 'fa' })
      .expect(202);

    const mail = await waitForMessage(emailAddress);
    const resetToken = extractToken(mail.text);
    const newPassword = 'A different secure password 456!';

    await agent
      .post('/api/v1/auth/reset-password')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', sessionCsrf)
      .send({ token: resetToken, password: newPassword })
      .expect(204);

    await agent.get('/api/v1/me').expect(401);

    const freshCsrf = await csrf(agent);
    await agent
      .post('/api/v1/auth/login')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', freshCsrf)
      .send({ email: emailAddress, password: PASSWORD })
      .expect(401);
    await agent
      .post('/api/v1/auth/login')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', freshCsrf)
      .send({ email: emailAddress, password: newPassword })
      .expect(200);
  });

  it('throttles repeated failed logins', async () => {
    const agent = request.agent(app.getHttpServer());
    const emailAddress = email('throttle');
    await registerAndVerify(agent, emailAddress);
    const token = await csrf(agent);

    for (let attempt = 0; attempt < 5; attempt += 1) {
      await agent
        .post('/api/v1/auth/login')
        .set('Origin', ORIGIN)
        .set('X-CSRF-Token', token)
        .send({ email: emailAddress, password: 'wrong-password-123' })
        .expect(401);
    }

    await agent
      .post('/api/v1/auth/login')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', token)
      .send({ email: emailAddress, password: 'wrong-password-123' })
      .expect(429);
  });
});
