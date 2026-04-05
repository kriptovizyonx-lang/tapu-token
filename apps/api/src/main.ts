import 'reflect-metadata';
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  app.enableCors() // 🔥 BUNU EKLE

  await app.listen(3000)
}
bootstrap()