import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

// Perhatikan: TIDAK ada relasi (foreign key) ke tabel employees.
// Karena database karyawan ada di service lain, employeeId hanya angka biasa.
@Entity('attendances')
@Unique(['employeeId', 'date'])
export class Attendance {
  @PrimaryGeneratedColumn() id: number;
  @Column() employeeId: number;
  @Column({ type: 'date' }) date: string;
  @Column({ type: 'datetime' }) checkInAt: Date;
  @Column() photoPath: string;
  @Column({ type: 'text', nullable: true }) note: string;
  @Column({ type: 'datetime', nullable: true }) checkOutAt: Date;
  @Column({ type: 'varchar', nullable: true }) photoPathCheckOut: string;
}
