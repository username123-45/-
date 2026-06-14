import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async getMessages(consultationId: string) {
    return this.prisma.chatMessage.findMany({
      where: { consultationId },
      orderBy: { sentAt: 'asc' },
      include: { sender: { select: { id: true, email: true, role: true } } },
    });
  }

  async sendMessage(consultationId: string, senderId: string, content: string) {
    return this.prisma.chatMessage.create({
      data: { consultationId, senderId, content },
      include: { sender: { select: { id: true, email: true, role: true } } },
    });
  }
}
