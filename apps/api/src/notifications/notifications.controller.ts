import { Controller, Get, Patch, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('notifications')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotificationsController {
  constructor(private service: NotificationsService) {}

  @Get()
  async all(@CurrentUser('id') userId: string) {
    const data = await this.service.findAll(userId);
    return { success: true, data };
  }

  @Patch(':id/read')
  async read(@Param('id') id: string, @CurrentUser('id') userId: string) {
    await this.service.markRead(id, userId);
    return { success: true };
  }

  @Patch('read-all')
  async readAll(@CurrentUser('id') userId: string) {
    await this.service.markAllRead(userId);
    return { success: true };
  }
}
