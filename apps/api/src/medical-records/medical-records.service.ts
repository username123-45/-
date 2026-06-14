import { Injectable, NotFoundException } from '@nestjs/common';
import * as PDFDocument from 'pdfkit';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class MedicalRecordsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async create(doctorUserId: string, dto: {
    consultationId: string;
    complaints?: string;
    anamnesis?: string;
    diagnosis?: string;
    quickTags?: string[];
    conclusion?: string;
  }) {
    const record = await this.prisma.medicalRecord.upsert({
      where: { consultationId: dto.consultationId },
      create: {
        consultationId: dto.consultationId,
        complaints: dto.complaints,
        anamnesis: dto.anamnesis,
        diagnosis: dto.diagnosis,
        quickTags: dto.quickTags ?? [],
        conclusion: dto.conclusion,
      },
      update: {
        complaints: dto.complaints,
        anamnesis: dto.anamnesis,
        diagnosis: dto.diagnosis,
        quickTags: dto.quickTags ?? [],
        conclusion: dto.conclusion,
      },
    });

    await this.audit.create({
      userId: doctorUserId,
      action: 'CREATE',
      entity: 'MedicalRecord',
      entityId: record.id,
    });

    return record;
  }

  async update(id: string, doctorUserId: string, dto: Record<string, unknown>) {
    const record = await this.prisma.medicalRecord.update({
      where: { id },
      data: {
        complaints: dto.complaints as string,
        anamnesis: dto.anamnesis as string,
        diagnosis: dto.diagnosis as string,
        quickTags: (dto.quickTags as string[]) ?? undefined,
        conclusion: dto.conclusion as string,
      },
    });

    await this.audit.create({
      userId: doctorUserId,
      action: 'UPDATE',
      entity: 'MedicalRecord',
      entityId: id,
    });

    return record;
  }

  async findOne(id: string) {
    const record = await this.prisma.medicalRecord.findUnique({
      where: { id },
      include: {
        consultation: {
          include: {
            appointment: {
              include: {
                patient: true,
                doctor: { include: { specialty: true } },
              },
            },
          },
        },
      },
    });
    if (!record) throw new NotFoundException('Medical record not found');
    return record;
  }

  async generatePdf(id: string): Promise<Buffer> {
    const record = await this.findOne(id);
    const patient = record.consultation.appointment.patient;
    const doctor = record.consultation.appointment.doctor;

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(20).text('TeleMed Cloud — Медицинское заключение', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12);
      doc.text(`Пациент: ${patient.lastName} ${patient.firstName}`);
      doc.text(`Врач: ${doctor.lastName} ${doctor.firstName}, ${doctor.specialty.name}`);
      doc.text(`Дата: ${new Date().toLocaleDateString('ru-RU')}`);
      doc.moveDown();
      doc.text(`Жалобы: ${record.complaints || '—'}`);
      doc.text(`Анамнез: ${record.anamnesis || '—'}`);
      doc.text(`Диагноз: ${record.diagnosis || '—'}`);
      doc.moveDown();
      doc.text(`Заключение: ${record.conclusion || '—'}`);
      doc.end();
    });
  }
}
