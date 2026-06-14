import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { ConsultationStatus, MediaMode, QueueStatus, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class ConsultationsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async start(appointmentId: string, doctorUserId: string) {
    const doctor = await this.prisma.doctorProfile.findUnique({ where: { userId: doctorUserId } });
    const appointment = await this.prisma.appointment.findUnique({ where: { id: appointmentId } });
    if (!appointment || appointment.doctorId !== doctor?.id) throw new ForbiddenException();

    const consultation = await this.prisma.consultation.upsert({
      where: { appointmentId },
      create: {
        appointmentId,
        status: ConsultationStatus.IN_PROGRESS,
        startedAt: new Date(),
        mediaMode: MediaMode.VIDEO,
      },
      update: {
        status: ConsultationStatus.IN_PROGRESS,
        startedAt: new Date(),
      },
    });

    await this.prisma.appointment.update({
      where: { id: appointmentId },
      data: { queueStatus: QueueStatus.IN_PROGRESS },
    });

    await this.audit.create({
      userId: doctorUserId,
      action: 'START',
      entity: 'Consultation',
      entityId: consultation.id,
    });

    return consultation;
  }

  async end(id: string, doctorUserId: string) {
    const consultation = await this.findWithAccess(id, doctorUserId, Role.DOCTOR);
    const endedAt = new Date();
    const durationMinutes = consultation.startedAt
      ? Math.round((endedAt.getTime() - consultation.startedAt.getTime()) / 60000)
      : 0;

    const updated = await this.prisma.consultation.update({
      where: { id },
      data: {
        status: ConsultationStatus.COMPLETED,
        endedAt,
        durationMinutes,
      },
    });

    await this.prisma.appointment.update({
      where: { id: consultation.appointmentId },
      data: { queueStatus: QueueStatus.COMPLETED, status: 'COMPLETED' },
    });

    return updated;
  }

  async findOne(id: string, userId: string, role: Role) {
    return this.findWithAccess(id, userId, role);
  }

  async getHistory(patientUserId: string) {
    const patient = await this.prisma.patientProfile.findUnique({ where: { userId: patientUserId } });
    if (!patient) throw new NotFoundException('Patient not found');

    return this.prisma.consultation.findMany({
      where: {
        appointment: { patientId: patient.id },
        status: ConsultationStatus.COMPLETED,
      },
      orderBy: { endedAt: 'desc' },
      include: {
        appointment: { include: { doctor: { include: { specialty: true } } } },
        medicalRecord: true,
      },
    });
  }

  async updateMediaMode(id: string, mediaMode: MediaMode, userId: string, role: Role) {
    await this.findWithAccess(id, userId, role);
    return this.prisma.consultation.update({
      where: { id },
      data: { mediaMode },
    });
  }

  private async findWithAccess(id: string, userId: string, role: Role) {
    const consultation = await this.prisma.consultation.findUnique({
      where: { id },
      include: {
        appointment: { include: { patient: true, doctor: { include: { specialty: true } } } },
        medicalRecord: true,
        chatMessages: { orderBy: { sentAt: 'asc' }, take: 100 },
      },
    });
    if (!consultation) throw new NotFoundException('Consultation not found');

    if (role === Role.PATIENT) {
      const patient = await this.prisma.patientProfile.findUnique({ where: { userId } });
      if (patient?.id !== consultation.appointment.patientId) throw new ForbiddenException();
    }
    if (role === Role.DOCTOR) {
      const doctor = await this.prisma.doctorProfile.findUnique({ where: { userId } });
      if (doctor?.id !== consultation.appointment.doctorId) throw new ForbiddenException();
    }

    return consultation;
  }
}
