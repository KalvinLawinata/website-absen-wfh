import {
  CanActivate, ExecutionContext, Inject, Injectable,
  ServiceUnavailableException, UnauthorizedException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

// Gateway tidak memeriksa token sendiri. Ia bertanya ke auth-service: "token ini valid?"
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(@Inject('AUTH_SERVICE') private auth: ClientProxy) {}

  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const header: string = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw new UnauthorizedException('Token tidak ditemukan');
    try {
      const payload = await firstValueFrom(this.auth.send('auth.verify', token));
      req.user = { id: payload.sub, role: payload.role };
      return true;
    } catch (e: any) {
      if (e?.statusCode === 401) throw new UnauthorizedException(e.message);
      throw new ServiceUnavailableException('Auth service tidak tersedia');
    }
  }
}
