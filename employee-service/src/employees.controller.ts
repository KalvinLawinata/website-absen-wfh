import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { Employee } from './employee.entity';
import { EmployeesService } from './employees.service';

// @MessagePattern = "nomor ekstensi": service ini menjawab pesan dengan nama tertentu.
// (Di monolith ini setara dengan @Get/@Post di controller HTTP.)
@Controller()
export class EmployeesController {
  constructor(private svc: EmployeesService) {}

  @MessagePattern('employee.list') list() { return this.svc.findAll(); }
  @MessagePattern('employee.get') get(@Payload() id: number) { return this.svc.findOne(id); }
  @MessagePattern('employee.byIds') byIds(@Payload() ids: number[]) { return this.svc.findByIds(ids); }
  @MessagePattern('employee.byEmail') byEmail(@Payload() email: string) { return this.svc.findByEmailWithPassword(email); }
  @MessagePattern('employee.create') create(@Payload() dto: Partial<Employee>) { return this.svc.create(dto); }
  @MessagePattern('employee.update') update(@Payload() p: { id: number; dto: Partial<Employee> }) { return this.svc.update(p.id, p.dto); }
  @MessagePattern('employee.delete') delete(@Payload() id: number){return this.svc.delete(id);};
}
