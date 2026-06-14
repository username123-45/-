import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { QueueStatus, Role } from '@prisma/client';
import { AppointmentsService } from './appointments.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';

class CreateAppointmentDto {
  @IsUUID()
  doctorId: string;

  @IsDateString()
  scheduledAt: string;

  @IsOptional()
  @IsString()
  complaint?: string;
}

class UpdateQueueDto {
  @IsEnum(QueueStatus)
  queueStatus: QueueStatus;
}

@ApiTags('appointments')
@Controller('appointments')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AppointmentsController {
  constructor(private service: AppointmentsService) {}

  @Post()
  @Roles(Role.PATIENT)
  async create(@CurrentUser('id') userId: string, @Body() dto: CreateAppointmentDto) {
    const data = await this.service.create(userId, dto);
    return { success: true, data };
  }

  @Get('my')
  @Roles(Role.PATIENT)
  async my(@CurrentUser('id') userId: string) {
    const data = await this.service.findMyAppointments(userId);
    return { success: true, data };
  }

  @Get('doctor')
  @Roles(Role.DOCTOR)
  async doctor(
    @CurrentUser('id') userId: string,
    @Query('queueStatus') queueStatus?: QueueStatus,
  ) {
    const data = await this.service.findDoctorAppointments(userId, queueStatus);
    return { success: true, data };
  }

  @Get(':id')
  async one(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: Role,
  ) {
    const data = await this.service.findOne(id, userId, role);
    return { success: true, data };
  }

  @Patch(':id/queue-status')
  @Roles(Role.DOCTOR, Role.ADMIN)
  async updateQueue(@Param('id') id: string, @Body() dto: UpdateQueueDto, @CurrentUser('id') userId: string) {
    const data = await this.service.updateQueueStatus(id, dto.queueStatus, userId);
    return { success: true, data };
  }

  @Delete(':id')
  @Roles(Role.PATIENT)
  async cancel(@Param('id') id: string, @CurrentUser('id') userId: string) {
    const data = await this.service.cancel(id, userId);
    return { success: true, data };
  }
}
