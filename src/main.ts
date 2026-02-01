import { ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import basicAuth from 'express-basic-auth';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const APP_ROUTE_PREFIX = 'api';

  //? CORS
  app.enableCors({
    origin: [`http://localhost:${process.env.PORT ?? 4000}`],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Authorization'],
    credentials: true,
  });

  //? Versioning
  app
    .enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
    })
    .setGlobalPrefix(APP_ROUTE_PREFIX);

  //? Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  //? Swagger Global

  const options = new DocumentBuilder()
    .setTitle('Library Management APIs')
    .setDescription('API documentation for Library Management application')
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', in: 'header' },
      'access_token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, options);
  const swaggerURL = `/${APP_ROUTE_PREFIX}/:version/docs`;

  // To have in swagger ui place to enter auth tokens
  app.use(
    swaggerURL,
    basicAuth({
      challenge: true,
      users: {
        admin: process.env.SWAGGER_URL_PASSWORD ?? 'admin',
      },
    }),
  );
  SwaggerModule.setup(swaggerURL, app, document);

  await app.listen(process.env.PORT ?? 4000);
}
void bootstrap();
