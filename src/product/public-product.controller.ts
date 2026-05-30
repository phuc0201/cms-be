import {
  BadRequestException,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ProductService } from './product.service';

@Controller()
export class PublicProductController {
  constructor(private readonly productService: ProductService) { }

  @Get('products/popular')
  findPopularProducts(
    @Query('limit', new DefaultValuePipe(8), ParseIntPipe) limit: number,
  ) {
    return this.productService.findPopular(limit);
  }

  @Get('popular-products')
  findPopular(
    @Query('limit', new DefaultValuePipe(8), ParseIntPipe) limit: number,
  ) {
    return this.productService.findPopular(limit);
  }

  @Get('products')
  findAll(
    @Query('cateId') cateId?: string,
    @Query('categoryId') categoryId?: string,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
    @Query('q') q?: string,
  ) {
    const rawCategoryId = categoryId ?? cateId;
    const parsedCategoryId = parseCategoryId(rawCategoryId);

    return this.productService.findAll(parsedCategoryId, offset, limit, false, q || undefined);
  }

  @Get('products/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOne(id, false);
  }
}

function parseCategoryId(value?: string) {
  if (value === undefined) {
    return undefined;
  }

  const parsed = Number.parseInt(value, 10);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new BadRequestException(
      'cateId/categoryId must be a positive integer',
    );
  }

  return parsed;
}
