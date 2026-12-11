import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';

describe('public catalog integration', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('reports live health without touching the database', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/health/live').expect(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('reports ready health against PostgreSQL', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/health/ready').expect(200);
    expect(response.body).toEqual({ status: 'ready' });
  });

  it('serves runtime Swagger documentation for implemented routes', async () => {
    const json = await request(app.getHttpServer()).get('/api/v1/docs-json').expect(200);
    expect(json.body.info.title).toBe('Diyarpooy API');
    expect(json.body.paths['/api/v1/auth/login']).toBeDefined();
    expect(json.body.paths['/api/v1/places/{slug}']).toBeDefined();

    const ui = await request(app.getHttpServer()).get('/api/v1/docs').expect(200);
    expect(ui.text).toContain('Swagger UI');
  });

  it('lists only published destinations with a published place count', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/destinations?locale=fa')
      .expect(200);

    expect(response.body.total).toBe(1);
    expect(response.body.items[0]).toMatchObject({
      slug: 'isfahan',
      name: 'اصفهان',
      placeCount: 5,
      fixture: true,
    });
  });

  it('lists five published places in English and excludes the draft record', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/places?locale=en&pageSize=50')
      .expect(200);

    expect(response.body.total).toBe(5);
    const slugs = response.body.items.map((item: { slug: string }) => item.slug);
    expect(slugs).toContain('naqsh-e-jahan');
    expect(slugs).not.toContain('draft-place');
    expect(response.body.items[0].name).toBeTruthy();
  });

  it('searches published places by normalized Persian name', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/places?locale=fa&q=نقش')
      .expect(200);

    expect(response.body.total).toBe(1);
    expect(response.body.items[0].slug).toBe('naqsh-e-jahan');
  });

  it('returns a published place detail with sources', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/places/naqsh-e-jahan?locale=fa')
      .expect(200);

    expect(response.body).toMatchObject({
      slug: 'naqsh-e-jahan',
      name: 'میدان نقش جهان',
      destination: { slug: 'isfahan' },
      category: { slug: 'history' },
      fixture: true,
    });
    expect(response.body.sources).toHaveLength(1);
  });

  it('returns 404 for a draft-only place', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/places/draft-place?locale=fa')
      .expect(404);

    expect(response.body).toMatchObject({
      code: 'NOT_FOUND',
      messageKey: 'errors.notFound',
    });
    expect(response.body.requestId).toBeTruthy();
  });

  it('rejects an unsupported locale with a localized error key', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/places?locale=de')
      .expect(400);

    expect(response.body).toMatchObject({
      code: 'INVALID_LOCALE',
      messageKey: 'errors.invalidLocale',
    });
  });

  it('returns destination detail with its published places', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/destinations/isfahan?locale=en')
      .expect(200);

    expect(response.body.slug).toBe('isfahan');
    expect(response.body.places).toHaveLength(5);
  });
});
