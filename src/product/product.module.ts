import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ImageModule } from '../image/image.module';
import { AdminProductController } from './admin-product.controller';
import { Product } from './entities/product.entity';
import { ProductService } from './product.service';
import { PublicProductController } from './public-product.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Product]), ImageModule],
  controllers: [PublicProductController, AdminProductController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}
