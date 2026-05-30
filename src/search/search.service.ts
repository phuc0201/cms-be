import { Injectable } from '@nestjs/common';
import { BlogService } from '../blog/blog.service';
import { ProductService } from '../product/product.service';

@Injectable()
export class SearchService {
  constructor(
    private readonly productService: ProductService,
    private readonly blogService: BlogService,
  ) {}

  async search(
    keyword: string,
    productOffset = 0,
    productLimit = 20,
    blogOffset = 0,
    blogLimit = 20,
    includeDraft = false,
  ) {
    const [products, blogs] = await Promise.all([
      this.productService.findAll(
        undefined,
        productOffset,
        productLimit,
        includeDraft,
        keyword,
      ),
      this.blogService.findAll(blogOffset, blogLimit, includeDraft, keyword),
    ]);

    return { products, blogs };
  }
}
