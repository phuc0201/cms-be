import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Blog } from '../blog/entities/blog.entity';
import { Policy } from '../policy/entities/policy.entity';
import { Product } from '../product/entities/product.entity';
import { SiteConfig } from '../site-config/entities/site-config.entity';
import { UploadModule } from '../upload/upload.module';
import { Image } from './entities/image.entity';
import { ImageController } from './image.controller';
import { ImageService } from './image.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Image, Product, Blog, Policy, SiteConfig]),
    UploadModule,
  ],
  controllers: [ImageController],
  providers: [ImageService],
  exports: [ImageService],
})
export class ImageModule {}
