import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async getKpi() {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [totalConsultations, activeDoctors, activePatients, waitingAppointments] = await Promise.all([
      this.prisma.consultation.count({ where: { status: 'COMPLETED' } }),
      this.prisma.doctorProfile.count({ where: { isOnline: true } }),
      this.prisma.patientProfile.count(),
      this.prisma.appointment.findMany({
        where: {
          queueStatus: 'WAITING',
          createdAt: { gte: weekAgo },
        },
        select: { createdAt: true, updatedAt: true },
      }),
    ]);

    let avgWaitMinutes = 0;
    if (waitingAppointments.length) {
      const total = waitingAppointments.reduce(
        (sum, a) => sum + (a.updatedAt.getTime() - a.createdAt.getTime()) / 60000,
        0,
      );
      avgWaitMinutes = Math.round(total / waitingAppointments.length);
    }

    return {
      totalConsultations,
      avgWaitMinutes,
      activeDoctors,
      activePatients,
    };
  }

  async consultationsByDay(days = 7) {
    const start = new Date();
    start.setDate(start.getDate() - days);

    const consultations = await this.prisma.consultation.findMany({
      where: { createdAt: { gte: start }, status: 'COMPLETED' },
      select: { createdAt: true },
    });

    const byDay: Record<string, number> = {};
    consultations.forEach((c) => {
      const key = c.createdAt.toISOString().split('T')[0];
      byDay[key] = (byDay[key] || 0) + 1;
    });

    return Object.entries(byDay).map(([date, count]) => ({ date, count }));
  }

  async doctorLoad() {
    const doctors = await this.prisma.doctorProfile.findMany({
      include: {
        _count: { select: { appointments: true } },
        specialty: true,
      },
    });

    return doctors.map((d) => ({
      id: d.id,
      name: `${d.lastName} ${d.firstName}`,
      specialty: d.specialty.name,
      appointments: d._count.appointments,
      isOnline: d.isOnline,
    }));
  }

  async avgDuration() {
    const result = await this.prisma.consultation.aggregate({
      where: { status: 'COMPLETED', durationMinutes: { not: null } },
      _avg: { durationMinutes: true },
    });
    return { avgDurationMinutes: Math.round(result._avg.durationMinutes || 0) };
  }

  getAuditLogs(page = 1, limit = 50) {
    return this.audit.findAll(page, limit);
  }
}
