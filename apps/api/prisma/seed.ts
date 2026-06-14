import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding TeleMed Cloud...');

  const specialties = [
    { name: 'Терапевт', slug: 'therapist' },
    { name: 'Кардиолог', slug: 'cardiologist' },
    { name: 'Невролог', slug: 'neurologist' },
    { name: 'Эндокринолог', slug: 'endocrinologist' },
    { name: 'Педиатр', slug: 'pediatrician' },
  ];

  for (const s of specialties) {
    await prisma.specialty.upsert({
      where: { slug: s.slug },
      update: {},
      create: s,
    });
  }

  const therapist = await prisma.specialty.findUnique({ where: { slug: 'therapist' } });
  const cardiologist = await prisma.specialty.findUnique({ where: { slug: 'cardiologist' } });

  const adminHash = await bcrypt.hash('Admin123!', 12);
  const doctorHash = await bcrypt.hash('Doctor123!', 12);
  const patientHash = await bcrypt.hash('Patient123!', 12);

  await prisma.user.upsert({
    where: { email: 'admin@telemed.cloud' },
    update: {},
    create: {
      email: 'admin@telemed.cloud',
      passwordHash: adminHash,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: 'doctor@telemed.cloud' },
    update: {},
    create: {
      email: 'doctor@telemed.cloud',
      passwordHash: doctorHash,
      role: Role.DOCTOR,
      doctorProfile: {
        create: {
          firstName: 'Алексей',
          lastName: 'Петров',
          specialtyId: therapist!.id,
          licenseNumber: 'MED-123456',
          bio: 'Врач-терапевт, стаж 15 лет',
          isOnline: true,
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: 'doctor2@telemed.cloud' },
    update: {},
    create: {
      email: 'doctor2@telemed.cloud',
      passwordHash: doctorHash,
      role: Role.DOCTOR,
      doctorProfile: {
        create: {
          firstName: 'Мария',
          lastName: 'Иванова',
          specialtyId: cardiologist!.id,
          licenseNumber: 'MED-789012',
          bio: 'Кардиолог высшей категории',
          isOnline: false,
        },
      },
    },
  });

  const patient = await prisma.user.upsert({
    where: { email: 'patient@telemed.cloud' },
    update: {},
    create: {
      email: 'patient@telemed.cloud',
      passwordHash: patientHash,
      role: Role.PATIENT,
      patientProfile: {
        create: {
          firstName: 'Иван',
          lastName: 'Сидоров',
          dateOfBirth: new Date('1985-05-15'),
          phone: '+7 (999) 123-45-67',
        },
      },
    },
    include: { patientProfile: true },
  });

  const doctor = await prisma.doctorProfile.findFirst({
    where: { user: { email: 'doctor@telemed.cloud' } },
  });

  if (patient.patientProfile && doctor) {
    const appointment = await prisma.appointment.create({
      data: {
        patientId: patient.patientProfile.id,
        doctorId: doctor.id,
        scheduledAt: new Date(Date.now() + 3600000),
        complaint: 'Головная боль, повышенное давление',
        queuePosition: 1,
        queueStatus: 'WAITING',
      },
    });

    await prisma.consultation.create({
      data: {
        appointmentId: appointment.id,
        status: 'PENDING',
      },
    });
  }

  console.log('Seed completed!');
  console.log('Admin: admin@telemed.cloud / Admin123!');
  console.log('Doctor: doctor@telemed.cloud / Doctor123!');
  console.log('Patient: patient@telemed.cloud / Patient123!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
