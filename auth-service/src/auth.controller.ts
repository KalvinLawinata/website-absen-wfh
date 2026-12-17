import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AuthService } from './auth.service';

@Controller()
export class AuthController {
  constructor(private auth: AuthService) {}

  @MessagePattern('auth.login')
  login(@Payload() d: { email: string; password: string }) { return this.auth.login(d.email, d.password); }

  @MessagePattern('auth.verify')
  verify(@Payload() token: string) { return this.auth.verify(token); }
}
