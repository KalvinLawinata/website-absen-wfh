import { Body, Controller, Delete, Get, Inject, Param, ParseIntPipe, Post, Put, UseGuards , Req} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { call } from './common/call';
import { JwtAuthGuard } from './common/jwt-auth.guard';
import { Roles, RolesGuard } from './common/roles.guard';
import { CreateEmployeeDto, UpdateEmployeeDto } from './dto';
import { BadRequestException } from '@nestjs/common';
import { unlink } from 'fs/promises';
import { join } from 'path';

// Gateway hanya: cek akses + validasi + teruskan ke employee-service.
@Controller('employees')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class EmployeesController {
  constructor(
    @Inject('EMPLOYEE_SERVICE') private employees: ClientProxy,
    @Inject('ATTENDANCE_SERVICE') private attendance: ClientProxy
  ) {}

  @Get() list() { return call(this.employees.send('employee.list', {})); }

  @Get(':id') get(@Param('id', ParseIntPipe) id: number) { return call(this.employees.send('employee.get', id)); }

  @Post() create(@Body() dto: CreateEmployeeDto) { return call(this.employees.send('employee.create', dto)); }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEmployeeDto) {
    return call(this.employees.send('employee.update', { id, dto }));
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    if (req.user.id === id) throw new BadRequestException('Tidak bisa menghapus akun sendiri');

    await call(this.employees.send('employee.delete', id));      

    try {
      const photos: string[] = await call(this.attendance.send('attendance.deleteByEmployee', id));  
      await Promise.all(photos.map((p) => unlink(join(process.cwd(), p)).catch(() => {})));        
    } catch {
      return { message: 'Karyawan dihapus, tetapi data absensinya gagal dihapus' };
    }
    return { message: 'Karyawan dan data absensinya dihapus' };
  }
}
