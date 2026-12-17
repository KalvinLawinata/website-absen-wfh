import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Auth service tidak punya database. Data karyawan diminta ke employee-service lewat TCP.
    ClientsModule.registerAsync([
      {
        name: 'EMPLOYEE_SERVICE',
        inject: [ConfigService],
        useFactory: (c: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: c.get<string>('EMPLOYEE_HOST') || '127.0.0.1',
            port: Number(c.get<string>('EMPLOYEE_PORT') || 4001),
          },
        }),
      },
    ]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({
        secret: c.get<string>('JWT_SECRET') || 'secret',
        signOptions: { expiresIn: (c.get<string>('JWT_EXPIRES') || '1d') as any },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AppModule {}
