import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AttendanceController } from './attendance.controller';
import { AuthController } from './auth.controller';
import { EmployeesController } from './employees.controller';

// Membuat "klien" TCP: objek yang dipakai gateway untuk mengirim pesan ke tiap service.
const tcp = (name: string, key: string, defaultPort: number) => ({
  name,
  inject: [ConfigService],
  useFactory: (c: ConfigService) => ({
    transport: Transport.TCP as const,
    options: {
      host: c.get<string>(`${key}_HOST`) || '127.0.0.1',
      port: Number(c.get<string>(`${key}_PORT`) || defaultPort),
    },
  }),
});

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ClientsModule.registerAsync([
      tcp('AUTH_SERVICE', 'AUTH', 4002),
      tcp('EMPLOYEE_SERVICE', 'EMPLOYEE', 4001),
      tcp('ATTENDANCE_SERVICE', 'ATTENDANCE', 4003),
    ]),
  ],
  controllers: [AuthController, EmployeesController, AttendanceController],
})
export class AppModule {}
