import { Controller, Get, Post, Patch, Param, Body, Res, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { Role } from '@prisma/client';
import { MedicalRecordsService } from './medical-records.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('medical-records')
@Controller('medical-records')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class MedicalRecordsController {
  constructor(private service: MedicalRecordsService) {}

  @Post()
  @Roles(Role.DOCTOR)
  async create(@CurrentUser('id') userId: string, @Body() body: Record<string, unknown>) {
    const data = await this.service.create(userId, body as any);
    return { success: true, data };
  }

  @Patch(':id')
  @Roles(Role.DOCTOR)
  async update(@Param('id') id: string, @CurrentUser('id') userId: string, @Body() body: Record<string, unknown>) {
    const data = await this.service.update(id, userId, body);
    return { success: true, data };
  }

  @Get(':id')
  @Roles(Role.PATIENT, Role.DOCTOR)
  async one(@Param('id') id: string) {
    const data = await this.service.findOne(id);
    return { success: true, data };
  }

  @Get(':id/pdf')
  @Roles(Role.PATIENT, Role.DOCTOR)
  async pdf(@Param('id') id: string, @Res() res: Response) {
    const buffer = await this.service.generatePdf(id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=conclusion-${id}.pdf`,
    });
    res.send(buffer);
  }
}
