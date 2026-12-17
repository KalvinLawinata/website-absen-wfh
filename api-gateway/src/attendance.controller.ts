import {
  BadRequestException, Body, Controller, Get, Inject, Patch, Post, Query, Req,
  UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ClientProxy } from '@nestjs/microservices';
import { unlink } from 'fs/promises';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { call } from './common/call';
import { JwtAuthGuard } from './common/jwt-auth.guard';
import { Roles, RolesGuard } from './common/roles.guard';

// Upload foto ditangani di gateway (pintu HTTP). Service absensi hanya menerima alamat file-nya.
const photoUpload = FileInterceptor('photo', {
  storage: diskStorage({
    destination: join(process.cwd(), 'uploads'),
    filename: (_req, file, cb) =>
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    /^image\/(jpe?g|png|webp)$/.test(file.mimetype)
      ? cb(null, true)
      : cb(new BadRequestException('Foto harus berformat JPG/PNG/WEBP'), false),
});

@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendanceController {
  constructor(
    @Inject('ATTENDANCE_SERVICE') private attendance: ClientProxy,
    @Inject('EMPLOYEE_SERVICE') private employees: ClientProxy,
  ) {}

  @Post() @Roles('EMPLOYEE')
  @UseInterceptors(photoUpload)
  async checkIn(@Req() req: any, @UploadedFile() photo: Express.Multer.File) {
    if (!photo) throw new BadRequestException('Foto bukti wajib diunggah');
    try {
      return await call(
        this.attendance.send('attendance.checkIn', {
          employeeId: req.user.id, // diambil dari token, bukan dari data kiriman
          photoPath: `/uploads/${photo.filename}`,
        }),
      );
    } catch (e) {
      await unlink(photo.path).catch(() => {});// absen gagal (mis. sudah absen): hapus foto yang terlanjur tersimpan
      throw e;
    }
  }

  @Get('me') @Roles('EMPLOYEE')
  mine(@Req() req: any) { return call(this.attendance.send('attendance.mine', req.user.id)); }

  @Get() @Roles('ADMIN')
  async list(@Query('from') from?: string, @Query('to') to?: string, @Query('employeeId') employeeId?: string) {
    const rows: any[] = await call(
      this.attendance.send('attendance.list', { from, to, employeeId: employeeId ? +employeeId : undefined }),
    );
    // Tabel absensi tidak punya data nama karyawan (ada di service lain),
    // jadi gateway menggabungkannya: ambil data karyawan lalu tempelkan ke tiap baris.
    const ids = [...new Set(rows.map((r) => r.employeeId))];
    const emps: any[] = ids.length ? await call(this.employees.send('employee.byIds', ids)) : [];
    const byId = new Map(emps.map((e) => [e.id, e]));
    return rows.map((r) => ({ ...r, employee: byId.get(r.employeeId) || null }));
  }

  @Patch('checkOut') @Roles('EMPLOYEE')
  @UseInterceptors(photoUpload)
  async checkOut(@Req() req: any, @UploadedFile() photo: Express.Multer.File, @Body('note') note?: string) {
    if (!photo) throw new BadRequestException('Foto bukti wajib diunggah');
    try {
      return await call(
        this.attendance.send('attendance.checkOut', {
          employeeId: req.user.id, // diambil dari token, bukan dari data kiriman
          photoPathCheckOut: `/uploads/${photo.filename}`,
          note,
        }),
      );
    } catch (e) {
      await unlink(photo.path).catch(() => {});// absen gagal (mis. sudah absen): hapus foto yang terlanjur tersimpan
      throw e;
    }
  }
}
