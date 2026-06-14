import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('documents')
@Controller('documents')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class DocumentsController {
  constructor(private service: DocumentsService) {}

  @Post('upload')
  @Roles(Role.PATIENT)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  async upload(
    @CurrentUser('id') userId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('consultationId') consultationId?: string,
  ) {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!allowed.includes(file.mimetype)) {
      return { success: false, error: 'Only PDF, JPG, PNG allowed' };
    }
    const data = await this.service.upload(userId, file, consultationId);
    return { success: true, data };
  }

  @Get('my')
  @Roles(Role.PATIENT)
  async my(@CurrentUser('id') userId: string) {
    const data = await this.service.findMyDocuments(userId);
    return { success: true, data };
  }

  @Get('patient/:patientId')
  @Roles(Role.DOCTOR, Role.ADMIN)
  async patientDocs(@Param('patientId') patientId: string) {
    const data = await this.service.findPatientDocuments(patientId);
    return { success: true, data };
  }

  @Get(':id/download')
  @Roles(Role.PATIENT, Role.DOCTOR)
  async download(@Param('id') id: string) {
    const data = await this.service.getDownloadUrl(id);
    return { success: true, data };
  }
}
