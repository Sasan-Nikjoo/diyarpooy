import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaClient } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { hashPassword } from '../src/auth/password';

const ORIGIN = 'http://localhost:3002';
const ADMIN_EMAIL = 'admin-integration@example.com';
const ADMIN_PASSWORD = 'Admin integration password 123!';
const DESTINATION_ID = '00000000-0000-4000-8000-000000000001';
const CATEGORY_ID = '00000000-0000-4000-8000-000000000002';

describe('admin catalog and media integration', () => {
  let app: INestApplication;
  let createdCatalogId: string | undefined;
  let createdMediaId: string | undefined;

  beforeAll(async () => {
    const prisma = new PrismaClient();
    await prisma.session.deleteMany();
    await prisma.authToken.deleteMany();
    await prisma.user.deleteMany();
    await prisma.rateLimit.deleteMany();
    await prisma.user.create({
      data: {
        id: randomUUID(),
        emailNormalized: ADMIN_EMAIL,
        passwordHash: await hashPassword(ADMIN_PASSWORD),
        displayName: 'Admin Test',
        locale: 'fa',
        role: 'admin',
        verifiedAt: new Date(),
      },
    });
    await prisma.$disconnect();

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();

    const prisma = new PrismaClient();
    try {
      if (createdCatalogId) {
        const versions = await prisma.catalogVersion.findMany({
          where: { catalogId: createdCatalogId },
          select: { id: true },
        });
        await prisma.catalog.update({
          where: { id: createdCatalogId },
          data: { draftVersionId: null, publishedVersionId: null },
        });
        await prisma.versionMedia.deleteMany({
          where: { versionId: { in: versions.map((version) => version.id) } },
        });
        await prisma.catalogVersion.deleteMany({ where: { catalogId: createdCatalogId } });
        await prisma.catalog.delete({ where: { id: createdCatalogId } });
      }
      if (createdMediaId) {
        await prisma.media.delete({ where: { id: createdMediaId } });
      }
    } finally {
      await prisma.$disconnect();
    }
  });

  async function csrf(agent: ReturnType<typeof request.agent>): Promise<string> {
    const response = await agent.get('/api/v1/auth/csrf').expect(200);
    return response.body.token as string;
  }

  async function adminAgent(): Promise<ReturnType<typeof request.agent>> {
    const agent = request.agent(app.getHttpServer());
    const token = await csrf(agent);
    await agent
      .post('/api/v1/auth/login')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', token)
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
      .expect(200);
    return agent;
  }

  it('requires an authenticated administrator', async () => {
    await request(app.getHttpServer()).get('/api/v1/admin/catalog').expect(401);
  });

  it('creates a draft, uploads licensed media, publishes and serves it publicly', async () => {
    const agent = await adminAgent();
    const sessionCsrf = await csrf(agent);
    const slug = `admin-place-${Date.now()}`;

    const upload = await agent
      .post('/api/v1/admin/media')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', sessionCsrf)
      .field('sourceUrl', 'https://example.com/admin-test-source')
      .field('creator', 'Integration Test')
      .field('license', 'CC0')
      .field('attribution', 'Integration Test fixture')
      .attach(
        'file',
        await sharp({
          create: { width: 4, height: 4, channels: 3, background: '#ffffff' },
        })
          .png()
          .toBuffer(),
        { filename: 'test.png', contentType: 'image/png' },
      )
      .expect(201);

    const mediaId = upload.body.id as string;
    createdMediaId = mediaId;
    expect(upload.body.mime).toBe('image/webp');

    const draft = {
      translations: {
        fa: {
          name: 'مکان آزمون مدیریت',
          description: 'توضیح آزمون مدیریت برای انتشار.',
        },
        en: {
          name: 'Admin Test Place',
          description: 'Admin integration test place for publication.',
        },
      },
      coordinates: { lat: 32.65, lng: 51.67 },
      sources: [
        {
          url: 'https://example.com/admin-test-source',
          title: 'Integration test source',
          checkedAt: '2026-12-11',
        },
      ],
      media: [
        {
          mediaId,
          position: 0,
          altFa: 'تصویر آزمون',
          altEn: 'Integration test image',
        },
      ],
    };

    const create = await agent
      .post('/api/v1/admin/catalog')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', sessionCsrf)
      .send({
        kind: 'place',
        slug,
        destinationId: DESTINATION_ID,
        categoryId: CATEGORY_ID,
        draft,
      })
      .expect(201);

    const catalogId = create.body.id as string;
    createdCatalogId = catalogId;
    expect(create.body.revision).toBe(1);
    expect(create.body.draft.media).toHaveLength(1);

    await request(app.getHttpServer()).get(`/api/v1/places/${slug}?locale=en`).expect(404);
    await request(app.getHttpServer()).get(`/api/v1/media/${mediaId}`).expect(404);

    const published = await agent
      .post(`/api/v1/admin/catalog/${catalogId}/publish`)
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', sessionCsrf)
      .set('If-Match', '"1"')
      .expect(200);

    expect(published.body.revision).toBe(2);
    expect(published.body.published).not.toBeNull();

    const publicPlace = await request(app.getHttpServer())
      .get(`/api/v1/places/${slug}?locale=en`)
      .expect(200);
    expect(publicPlace.body.name).toBe('Admin Test Place');

    const publicMedia = await request(app.getHttpServer())
      .get(`/api/v1/media/${mediaId}`)
      .expect(200);
    expect(publicMedia.headers['content-type']).toContain('image/webp');
  });

  it('rejects a stale draft revision', async () => {
    const agent = await adminAgent();
    const sessionCsrf = await csrf(agent);
    const response = await agent
      .patch('/api/v1/admin/catalog/00000000-0000-4000-8000-000000000001')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', sessionCsrf)
      .set('If-Match', '"99"')
      .send({
        translations: {
          fa: { name: 'اصفهان', description: 'تست revision کهنه' },
          en: { name: 'Isfahan', description: 'Stale revision test' },
        },
        sources: [],
        media: [],
      })
      .expect(409);

    expect(response.body.code).toBe('STALE_REVISION');
  });

  it('rejects unpublishing a destination with published children', async () => {
    const agent = await adminAgent();
    const sessionCsrf = await csrf(agent);
    const response = await agent
      .post(`/api/v1/admin/catalog/${DESTINATION_ID}/unpublish`)
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', sessionCsrf)
      .set('If-Match', '"1"')
      .expect(409);

    expect(response.body.code).toBe('PUBLISHED_CHILDREN');
  });
});
