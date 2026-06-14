import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { QueueStatus, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class AppointmentsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
    private notifications: NotificationsService,
  ) {}

  async create(patientUserId: string, dto: { doctorId: string; scheduledAt: string; complaint?: string }) {
    const patient = await this.prisma.patientProfile.findUnique({ where: { userId: patientUserId } });
    if (!patient) throw new NotFoundException('Patient profile not found');

    const queueCount = await this.prisma.appointment.count({
      where: { doctorId: dto.doctorId, queueStatus: { in: [QueueStatus.WAITING, QueueStatus.SOON] } },
    });

    const appointment = await this.prisma.appointment.create({
      data: {
        patientId: patient.id,
        doctorId: dto.doctorId,
        scheduledAt: new Date(dto.scheduledAt),
        complaint: dto.complaint,
        queuePosition: queueCount + 1,
      },
      include: {
        doctor: { include: { specialty: true } },
        patient: true,
      },
    });

    const doctor = await this.prisma.doctorProfile.findUnique({
      where: { id: dto.doctorId },
      select: { userId: true },
    });

    if (doctor) {
      await this.notifications.create(doctor.userId, 'Новая запись', `Новый пациент в очереди`, 'APPOINTMENT');
    }

    await this.audit.create({
      userId: patientUserId,
      action: 'CREATE',
      entity: 'Appointment',
      entityId: appointment.id,
    });

    return appointment;
  }

  async findMyAppointments(patientUserId: string) {
    const patient = await this.prisma.patientProfile.findUnique({ where: { userId: patientUserId } });
    if (!patient) throw new NotFoundException('Patient profile not found');

    return this.prisma.appointment.findMany({
      where: { patientId: patient.id },
      orderBy: { scheduledAt: 'desc' },
      include: {
        doctor: { include: { specialty: true } },
        consultation: { include: { medicalRecord: true } },
      },
    });
  }

  async findDoctorAppointments(doctorUserId: string, queueStatus?: QueueStatus) {
    const doctor = await this.prisma.doctorProfile.findUnique({ where: { userId: doctorUserId } });
    if (!doctor) throw new NotFoundException('Doctor profile not found');

    return this.prisma.appointment.findMany({
      where: {
        doctorId: doctor.id,
        ...(queueStatus ? { queueStatus } : {}),
      },
      orderBy: [{ queueStatus: 'asc' }, { scheduledAt: 'asc' }],
      include: {
        patient: true,
        consultation: true,
      },
    });
  }

  async findOne(id: string, userId: string, role: Role) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: { include: { specialty: true } },
        consultation: { include: { medicalRecord: true } },
      },
    });
    if (!appointment) throw new NotFoundException('Appointment not found');

    if (role === Role.PATIENT) {
      const patient = await this.prisma.patientProfile.findUnique({ where: { userId } });
      if (patient?.id !== appointment.patientId) throw new ForbiddenException();
    }
    if (role === Role.DOCTOR) {
      const doctor = await this.prisma.doctorProfile.findUnique({ where: { userId } });
      if (doctor?.id !== appointment.doctorId) throw new ForbiddenException();
    }

    return appointment;
  }

  async updateQueueStatus(id: string, queueStatus: QueueStatus, userId: string) {
    const appointment = await this.prisma.appointment.update({
      where: { id },
      data: { queueStatus },
      include: { patient: true },
    });

    const patientUser = await this.prisma.patientProfile.findUnique({
      where: { id: appointment.patientId },
      select: { userId: true },
    });

    if (patientUser) {
      const statusText: Record<QueueStatus, string> = {
        WAITING: 'Ожидает',
        SOON: 'Скоро приём',
        IN_PROGRESS: 'Идёт приём',
        COMPLETED: 'Завершено',
      };
      await this.notifications.create(
        patientUser.userId,
        'Обновление очереди',
        `Статус: ${statusText[queueStatus]}`,
        'QUEUE',
      );
    }

    await this.audit.create({
      userId,
      action: 'UPDATE_QUEUE_STATUS',
      entity: 'Appointment',
      entityId: id,
      metadata: { queueStatus },
    });

    return appointment;
  }

  async cancel(id: string, patientUserId: string) {
    const patient = await this.prisma.patientProfile.findUnique({ where: { userId: patientUserId } });
    const appointment = await this.prisma.appointment.findUnique({ where: { id } });
    if (!appointment || appointment.patientId !== patient?.id) throw new ForbiddenException();

    return this.prisma.appointment.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });
  }
}
