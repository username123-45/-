import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        patientProfile: true,
        doctorProfile: { include: { specialty: true } },
      },
    });
    if (!user) throw new NotFoundException('User not found');
    const { passwordHash, ...rest } = user;
    return rest;
  }

  async updateProfile(userId: string, data: Record<string, unknown>) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { patientProfile: true, doctorProfile: true },
    });
    if (!user) throw new NotFoundException('User not found');

    if (user.patientProfile) {
      await this.prisma.patientProfile.update({
        where: { userId },
        data: {
          firstName: data.firstName as string,
          lastName: data.lastName as string,
          phone: data.phone as string,
          address: data.address as string,
        },
      });
    }

    if (user.doctorProfile) {
      await this.prisma.doctorProfile.update({
        where: { userId },
        data: {
          firstName: data.firstName as string,
          lastName: data.lastName as string,
          bio: data.bio as string,
        },
      });
    }

    return this.getProfile(userId);
  }

  async findDoctors(specialtyId?: string) {
    return this.prisma.doctorProfile.findMany({
      where: specialtyId ? { specialtyId } : undefined,
      include: {
        specialty: true,
        user: { select: { email: true, isActive: true } },
      },
    });
  }

  async findDoctor(id: string) {
    const doctor = await this.prisma.doctorProfile.findUnique({
      where: { id },
      include: { specialty: true, user: { select: { email: true } } },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');
    return doctor;
  }

  async getPatientCard(patientId: string) {
    const patient = await this.prisma.patientProfile.findUnique({
      where: { id: patientId },
      include: {
        user: { select: { email: true } },
        documents: { orderBy: { uploadedAt: 'desc' }, take: 20 },
        appointments: {
          orderBy: { scheduledAt: 'desc' },
          take: 10,
          include: {
            doctor: { include: { specialty: true } },
            consultation: { include: { medicalRecord: true } },
          },
        },
      },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }
}
