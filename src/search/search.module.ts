import { Module } from '@nestjs/common';
import { BlogModule } from '../blog/blog.module';
import { ProductModule } from '../product/product.module';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';

@Module({
  imports: [ProductModule, BlogModule],
  controllers: [SearchController],
  providers: [SearchService],
})
export class SearchModule {}
