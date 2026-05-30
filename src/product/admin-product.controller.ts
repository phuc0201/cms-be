import {
  BadRequestException,
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe, Post,
  Put,
  Query,
  UseGuards
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductService } from './product.service';

@Controller('admin/products')
@UseGuards(JwtAuthGuard)
export class AdminProductController {
  constructor(private readonly productService: ProductService) { }

  @Post()
  create() {
    return this.productService.createDraft();
  }

  @Get()
  findAll(
    @Query('cateId') cateId?: string,
    @Query('categoryId') categoryId?: string,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
    @Query('q') q?: string,
  ) {
    const rawCategoryId = categoryId ?? cateId;
    const parsedCategoryId = parseCategoryId(rawCategoryId);

    return this.productService.findAll(parsedCategoryId, offset, limit, true, q || undefined);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOne(id, true);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.productService.update(id, updateProductDto);
  }

  @Post('pin/:id')
  updatePin(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.productService.updatePin(id);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productService.remove(id);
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
