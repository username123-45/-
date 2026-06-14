import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';

@ApiTags('admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@ApiBearerAuth()
export class AdminController {
  constructor(private service: AdminService) {}

  @Get('kpi')
  async kpi() {
    const data = await this.service.getKpi();
    return { success: true, data };
  }

  @Get('charts/consultations-by-day')
  async consultationsByDay(@Query('days') days?: string) {
    const data = await this.service.consultationsByDay(days ? parseInt(days) : 7);
    return { success: true, data };
  }

  @Get('charts/doctor-load')
  async doctorLoad() {
    const data = await this.service.doctorLoad();
    return { success: true, data };
  }

  @Get('charts/avg-duration')
  async avgDuration() {
    const data = await this.service.avgDuration();
    return { success: true, data };
  }

  @Get('audit-logs')
  async auditLogs(@Query('page') page?: string, @Query('limit') limit?: string) {
    const data = await this.service.getAuditLogs(page ? parseInt(page) : 1, limit ? parseInt(limit) : 50);
    return { success: true, data };
  }
}
