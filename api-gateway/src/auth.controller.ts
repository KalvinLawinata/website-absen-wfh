import { Body, Controller, Get, Inject, Post, Req, UseGuards } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { call } from './common/call';
import { JwtAuthGuard } from './common/jwt-auth.guard';
import { LoginDto } from './dto';

@Controller('auth')
export class AuthController {
  constructor(
    @Inject('AUTH_SERVICE') private auth: ClientProxy,
    @Inject('EMPLOYEE_SERVICE') private employees: ClientProxy,
  ) {}

  @Post('login')
  login(@Body() dto: LoginDto) { return call(this.auth.send('auth.login', dto)); }

  @UseGuards(JwtAuthGuard) @Get('me')
  me(@Req() req: any) { return call(this.employees.send('employee.get', req.user.id)); }
}
