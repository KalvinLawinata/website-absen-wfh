import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AttendanceService } from './attendance.service';

@Controller()
export class AttendanceController {
  constructor(private svc: AttendanceService) {}

  @MessagePattern('attendance.checkIn')
  checkIn(@Payload() d: { employeeId: number; photoPath: string;}) { return this.svc.checkIn(d); }

  @MessagePattern('attendance.mine')
  mine(@Payload() employeeId: number) { return this.svc.mine(employeeId); }

  @MessagePattern('attendance.list')
  list(@Payload() q: { from?: string; to?: string; employeeId?: number }) { return this.svc.list(q); }

  @MessagePattern('attendance.checkOut')
  checkOut(@Payload() d: {employeeId: number; photoPathCheckOut: string; note?: string}) {return this.svc.checkOut(d);}

  @MessagePattern('attendance.deleteByEmployee')
  deleteByEmployee(@Payload() employeeId: number) { return this.svc.removeByEmployee(employeeId); }
}
