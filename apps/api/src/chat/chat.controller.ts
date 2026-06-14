import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';
import { Role } from '@prisma/client';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';

class SendMessageDto {
  @IsString()
  @MinLength(1)
  content: string;
}

@ApiTags('chat')
@Controller('chat')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ChatController {
  constructor(private service: ChatService) {}

  @Get(':consultationId/messages')
  @Roles(Role.PATIENT, Role.DOCTOR)
  async messages(@Param('consultationId') consultationId: string) {
    const data = await this.service.getMessages(consultationId);
    return { success: true, data };
  }

  @Post(':consultationId/messages')
  @Roles(Role.PATIENT, Role.DOCTOR)
  async send(
    @Param('consultationId') consultationId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: SendMessageDto,
  ) {
    const data = await this.service.sendMessage(consultationId, userId, dto.content);
    return { success: true, data };
  }
}
