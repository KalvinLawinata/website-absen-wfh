import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attendance } from './attendance.entity';

const pad = (n: number) => String(n).padStart(2, '0');
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

@Injectable()
export class AttendanceService {
  constructor(@InjectRepository(Attendance) private repo: Repository<Attendance>) {}

  async checkIn(d: { employeeId: number; photoPath: string}) {
    const date = today();
    if (await this.repo.findOneBy({ employeeId: d.employeeId, date }))
      throw new RpcException({ statusCode: 409, message: 'Anda sudah absen hari ini' });
    // Waktu dicatat oleh server agar tidak bisa dimanipulasi client
    return this.repo.save(
      this.repo.create({ employeeId: d.employeeId, date, checkInAt: new Date(), photoPath: d.photoPath}),
    );
  }

  mine(employeeId: number) {
    return this.repo.find({ where: { employeeId }, order: { checkInAt: 'DESC' } });
  }

  list(q: { from?: string; to?: string; employeeId?: number }) {
    const qb = this.repo.createQueryBuilder('a').orderBy('a.checkInAt', 'DESC');
    if (q.from) qb.andWhere('a.date >= :from', { from: q.from });
    if (q.to) qb.andWhere('a.date <= :to', { to: q.to });
    if (q.employeeId) qb.andWhere('a.employeeId = :eid', { eid: q.employeeId });
    return qb.getMany();
  }

  async checkOut(d: { employeeId: number; photoPathCheckOut: string; note?: string }) {
    const date = today();
    const row = await this.repo.findOneBy({ employeeId: d.employeeId, date });

    if (!row) throw new RpcException({ statusCode: 404, message: 'Anda belum check in hari ini' });
    if (row.checkOutAt) throw new RpcException({ statusCode: 409, message: 'Anda sudah check out hari ini' });

    row.checkOutAt = new Date();                    
    row.photoPathCheckOut = d.photoPathCheckOut;
    row.note = d.note;
    return this.repo.save(row);                    
  }

  async removeByEmployee(employeeId: number): Promise<string[]> {
    const rows = await this.repo.find({ where: { employeeId } });
    const photos = rows.flatMap((r) => [r.photoPath, r.photoPathCheckOut]).filter(Boolean);
    await this.repo.delete({ employeeId });
    return photos;                      
  }
}
