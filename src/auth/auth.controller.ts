import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AuthService } from './auth.service';
import { LoginAdminDto } from './dto/login-admin.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() loginAdminDto: LoginAdminDto) {
    const user = await this.authService.validateAdmin(
      loginAdminDto.email,
      loginAdminDto.password,
    );

    if (!user) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    return this.authService.login(user);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@Req() req: Request & { user?: { userId: number; email: string } }) {
    return {
      authenticated: true,
      user: req.user ?? null,
    };
  }
}
