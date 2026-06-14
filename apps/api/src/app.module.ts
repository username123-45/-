import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { ConsultationsModule } from './consultations/consultations.module';
import { MedicalRecordsModule } from './medical-records/medical-records.module';
import { DocumentsModule } from './documents/documents.module';
import { ChatModule } from './chat/chat.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AdminModule } from './admin/admin.module';
import { AuditModule } from './audit/audit.module';
import { WebRtcModule } from './webrtc/webrtc.module';
import { SpecialtiesModule } from './specialties/specialties.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    SpecialtiesModule,
    AppointmentsModule,
    ConsultationsModule,
    MedicalRecordsModule,
    DocumentsModule,
    ChatModule,
    NotificationsModule,
    AdminModule,
    AuditModule,
    WebRtcModule,
  ],
})
export class AppModule {}
