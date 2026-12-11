import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';

export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api/v1');
  app.use(cookieParser());
  app.use(helmet());
  app.enableShutdownHooks();

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Diyarpooy API')
    .setDescription(
      'Implemented public catalog and auth API. The canonical target contract is docs/06-architecture/openapi.json; runtime Swagger describes only implemented routes.',
    )
    .setVersion('0.1.0')
    .addServer('http://localhost:3000', 'Local Caddy origin')
    .addCookieAuth('diyarpooy_session')
    .addTag('health')
    .addTag('catalog')
    .addTag('auth')
    .addTag('me')
    .addTag('media')
    .addTag('admin-catalog')
    .addTag('admin-media')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/v1/docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });
}
