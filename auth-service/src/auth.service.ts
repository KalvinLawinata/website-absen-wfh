import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import * as bcrypt from 'bcryptjs';
import { firstValueFrom } from 'rxjs';

const fail = (statusCode: number, message: string) => new RpcException({ statusCode, message });

@Injectable()
export class AuthService {
  constructor(@Inject('EMPLOYEE_SERVICE') private employees: ClientProxy, private jwt: JwtService) {}

  async login(email: string, password: string) {
    let e: any;
    try {
      // kirim pesan 'employee.byEmail' ke employee-service, tunggu jawabannya
      e = await firstValueFrom(this.employees.send('employee.byEmail', email));
    } catch {
      throw fail(503, 'Employee service tidak tersedia');
    }
    if (!e || !e.isActive || !(await bcrypt.compare(password, e.password)))
      throw fail(401, 'Email atau password salah');

    const { password: _pw, ...user } = e;
    return { token: this.jwt.sign({ sub: e.id, role: e.role }), user };
  }

  verify(token: string) {
    try {
      return this.jwt.verify(token); // { sub, role, iat, exp }
    } catch {
      throw fail(401, 'Token tidak valid atau kedaluwarsa');
    }
  }
}
