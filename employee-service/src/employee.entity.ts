import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type Role = 'ADMIN' | 'EMPLOYEE';

@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn() id: number;
  @Column() name: string;
  @Column({ unique: true }) email: string;
  @Column({ select: false }) password: string;
  @Column({ nullable: true }) position: string;
  @Column({ nullable: true }) phone: string;
  @Column({ type: 'enum', enum: ['ADMIN', 'EMPLOYEE'], default: 'EMPLOYEE' }) role: Role;
  @Column({ default: true }) isActive: boolean;
  @CreateDateColumn() createdAt: Date;
}
