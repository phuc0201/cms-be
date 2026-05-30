import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationService } from './notification.service';

@Controller()
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post('notifications')
  @HttpCode(HttpStatus.OK)
  async create(@Body() dto: CreateNotificationDto) {
    await this.notificationService.sendNotification(dto);
    return { message: 'Gửi thông báo thành công' };
  }
}
