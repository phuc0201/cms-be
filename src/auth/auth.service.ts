import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AppConfig } from '../common/config';

interface AuthenticatedAdmin {
  userId: number;
  email: string;
}

@Injectable()
export class AuthService {
  private adminEmail: string;
  private adminPassword: string;
  constructor(
    private jwtService: JwtService,
    private config: ConfigService,
  ) {
    this.adminEmail = this.config.getOrThrow<string>(AppConfig.admin.email);
    this.adminPassword = this.config.getOrThrow<string>(
      AppConfig.admin.password,
    );
  }

  async validateAdmin(
    email: string,
    password: string,
  ): Promise<AuthenticatedAdmin | null> {
    if (email === this.adminEmail && password === this.adminPassword) {
      return { userId: 1, email };
    }

    return null;
  }

  async login(user: AuthenticatedAdmin) {
    const payload = { email: user.email, sub: user.userId };
    return {
      accessToken: this.jwtService.sign(payload),
      tokenType: 'Bearer',
    };
  }
}
