import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail() email: string;
  @IsString() password: string;
}

export class CreateEmployeeDto {
  @IsString() @MinLength(2) name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(6) password: string;
  @IsOptional() @IsString() position?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsIn(['ADMIN', 'EMPLOYEE']) role?: 'ADMIN' | 'EMPLOYEE';
  @IsOptional() @IsBoolean() isActive?: boolean;
}
export class UpdateEmployeeDto extends PartialType(CreateEmployeeDto) {}
