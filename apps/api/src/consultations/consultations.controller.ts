import { Controller, Get, Post, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { MediaMode, Role } from '@prisma/client';
import { ConsultationsService } from './consultations.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';

class MediaModeDto {
  @IsEnum(MediaMode)
  mediaMode: MediaMode;
}

@ApiTags('consultations')
@Controller('consultations')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ConsultationsController {
  constructor(private service: ConsultationsService) {}

  @Post('start/:appointmentId')
  @Roles(Role.DOCTOR)
  async start(@Param('appointmentId') appointmentId: string, @CurrentUser('id') userId: string) {
    const data = await this.service.start(appointmentId, userId);
    return { success: true, data };
  }

  @Post(':id/end')
  @Roles(Role.DOCTOR)
  async end(@Param('id') id: string, @CurrentUser('id') userId: string) {
    const data = await this.service.end(id, userId);
    return { success: true, data };
  }

  @Get('history')
  @Roles(Role.PATIENT)
  async history(@CurrentUser('id') userId: string) {
    const data = await this.service.getHistory(userId);
    return { success: true, data };
  }

  @Get(':id')
  @Roles(Role.PATIENT, Role.DOCTOR)
  async one(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: Role,
  ) {
    const data = await this.service.findOne(id, userId, role);
    return { success: true, data };
  }

  @Patch(':id/media-mode')
  @Roles(Role.PATIENT, Role.DOCTOR)
  async mediaMode(
    @Param('id') id: string,
    @Body() dto: MediaModeDto,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: Role,
  ) {
    const data = await this.service.updateMediaMode(id, dto.mediaMode, userId, role);
    return { success: true, data };
  }
}
