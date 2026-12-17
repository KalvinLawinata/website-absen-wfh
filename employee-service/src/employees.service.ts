import { Injectable, OnModuleInit } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { In, Repository } from 'typeorm';
import { Employee } from './employee.entity';

// Di microservice, error dilempar dengan RpcException (bukan HttpException).
// API gateway yang nanti mengubahnya menjadi respons HTTP.
const fail = (statusCode: number, message: string) => new RpcException({ statusCode, message });

@Injectable()
export class EmployeesService implements OnModuleInit {
  constructor(@InjectRepository(Employee) private repo: Repository<Employee>) {}

  async onModuleInit() {
    if (await this.repo.count({ where: { role: 'ADMIN' } })) return;
    await this.repo.save(
      this.repo.create({
        name: 'Admin HRD',
        email: 'admin@dexa.com',
        password: await bcrypt.hash('admin123', 10),
        position: 'HRD',
        role: 'ADMIN',
      }),
    );
    console.log('[employee-service] seed admin: admin@dexa.com / admin123');
  }

  findAll() {
    return this.repo.find({ order: { id: 'DESC' } });
  }

  async findOne(id: number) {
    const e = await this.repo.findOneBy({ id });
    if (!e) throw fail(404, 'Karyawan tidak ditemukan');
    return e;
  }

  async findByIds(ids: number[]) : Promise<Employee[]>{
    return ids?.length ? this.repo.find({ where: { id: In(ids) } }) : [];
  }

  async findByEmailWithPassword(email: string) {
    const e = await this.repo.createQueryBuilder('e').addSelect('e.password').where('e.email = :email', { email }).getOne();
    return e || null; // null (bukan undefined) agar tetap terkirim lewat TCP
  }

  async create(dto: Partial<Employee>) {
    if (await this.repo.findOneBy({ email: dto.email })) throw fail(409, 'Email sudah terdaftar');
    const saved = await this.repo.save(this.repo.create({ ...dto, password: await bcrypt.hash(dto.password, 10) }));
    return this.findOne(saved.id);
  }

  async update(id: number, dto: Partial<Employee>) {
    const e = await this.findOne(id);
    if (dto.email && dto.email !== e.email && (await this.repo.findOneBy({ email: dto.email })))
      throw fail(409, 'Email sudah terdaftar');
    const { password, ...rest } = dto;
    Object.assign(e, rest);
    if (password) e.password = await bcrypt.hash(password, 10);
    await this.repo.save(e);
    return this.findOne(id);
  }

  async delete(id:number){

    await this.findOne(id);
    await this.repo.delete(id);
    return { message: 'Karyawan dihapus' };
  }
}
