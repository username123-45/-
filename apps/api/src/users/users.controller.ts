import { Controller, Get, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private service: UsersService) {}

  @Get('profile')
  async profile(@CurrentUser('id') userId: string) {
    const data = await this.service.getProfile(userId);
    return { success: true, data };
  }

  @Patch('profile')
  async updateProfile(@CurrentUser('id') userId: string, @Body() body: Record<string, unknown>) {
    const data = await this.service.updateProfile(userId, body);
    return { success: true, data };
  }

  @Get('doctors')
  @Roles(Role.PATIENT, Role.ADMIN)
  async doctors(@Query('specialtyId') specialtyId?: string) {
    const data = await this.service.findDoctors(specialtyId);
    return { success: true, data };
  }

  @Get('doctors/:id')
  @Roles(Role.PATIENT, Role.ADMIN)
  async doctor(@Param('id') id: string) {
    const data = await this.service.findDoctor(id);
    return { success: true, data };
  }

  @Get('patients/:id')
  @Roles(Role.DOCTOR, Role.ADMIN)
  async patientCard(@Param('id') id: string) {
    const data = await this.service.getPatientCard(id);
    return { success: true, data };
  }
}
