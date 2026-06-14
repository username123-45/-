import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SpecialtiesService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.specialty.findMany({ orderBy: { name: 'asc' } });
  }
}
