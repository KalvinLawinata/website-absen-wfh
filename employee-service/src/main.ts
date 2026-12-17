import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';

async function bootstrap() {
  const port = Number(process.env.PORT || 4001);
  // Bukan server HTTP: service ini hanya menerima pesan lewat TCP dari service lain
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.TCP,
    options: { host: '127.0.0.1', port },
  });
  await app.listen();
  console.log(`[employee-service] siap menerima pesan TCP di port ${port}`);
}
bootstrap();
