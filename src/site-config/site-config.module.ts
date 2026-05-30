import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Image } from '../image/entities/image.entity';
import { ImageModule } from '../image/image.module';
import { SiteConfig } from './entities/site-config.entity';
import { PublicSiteConfigController } from './public-site-config.controller';
import { SiteConfigController } from './site-config.controller';
import { SiteConfigService } from './site-config.service';

@Module({
  imports: [TypeOrmModule.forFeature([SiteConfig, Image]), ImageModule],
  controllers: [SiteConfigController, PublicSiteConfigController],
  providers: [SiteConfigService],
})
export class SiteConfigModule {}
