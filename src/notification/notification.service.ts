import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as fs from 'fs';
import * as nodemailer from 'nodemailer';
import * as path from 'path';
import { CreateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationService {
  private transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  private loadTemplate(dto: CreateNotificationDto): string {
    const templatePath = path.join(
      process.cwd(),
      'mail-template',
      'preview.html',
    );
    let html = fs.readFileSync(templatePath, 'utf-8');

    const receivedAt = new Date().toLocaleString('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    html = html
      .replace(/\{\{name\}\}/g, dto.name)
      .replace(/\{\{phone\}\}/g, dto.phone)
      .replace(/\{\{email\}\}/g, dto.email ?? '(không có)')
      .replace(/\{\{message\}\}/g, dto.message ?? '(không có)')
      .replace(/\{\{received_at\}\}/g, receivedAt);

    return html;
  }

  async sendNotification(dto: CreateNotificationDto): Promise<void> {
    const html = this.loadTemplate(dto);
    // const mailTo = "hoangphuc01022002@gmail.com";
    const mailTo = process.env.MAIL_TO?.trim() || 'pnguyenba23@gmail.com';

    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: mailTo,
        subject: `Tin nhắn mới từ khách hàng: ${dto.name}`,
        html,
      });
    } catch (error) {
      console.error('[Mail Error]', error);
      throw new InternalServerErrorException('Không thể gửi email thông báo');
    }
  }
}
