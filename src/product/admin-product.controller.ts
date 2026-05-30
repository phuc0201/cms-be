import {
  BadRequestException,
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductService } from './product.service';

@ApiTags('Admin - Products')
@ApiBearerAuth('JWT-auth')
@Controller('admin/products')
@UseGuards(JwtAuthGuard)
export class AdminProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new draft product' })
  @ApiResponse({
    status: 201,
    description: 'Product draft created successfully',
  })
  create() {
    return this.productService.createDraft();
  }

  @Get()
  @ApiOperation({ summary: 'Get all products (admin view with drafts)' })
  @ApiQuery({
    name: 'cateId',
    required: false,
    description: 'Filter by category ID',
  })
  @ApiQuery({
    name: 'categoryId',
    required: false,
    description: 'Filter by category ID (alternative)',
  })
  @ApiQuery({
    name: 'offset',
    required: false,
    description: 'Pagination offset',
    example: 0,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Pagination limit',
    example: 20,
  })
  @ApiQuery({ name: 'q', required: false, description: 'Search query' })
  @ApiResponse({ status: 200, description: 'Products retrieved successfully' })
  findAll(
    @Query('categoryId') categoryId?: string,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
    @Query('q') q?: string,
  ) {
    const rawCategoryId = categoryId ?? undefined;
    const parsedCategoryId = parseCategoryId(rawCategoryId);

    return this.productService.findAll(
      parsedCategoryId,
      offset,
      limit,
      true,
      q || undefined,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single product by ID (admin view)' })
  @ApiResponse({ status: 200, description: 'Product retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOne(id, true);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a product by ID' })
  @ApiResponse({ status: 200, description: 'Product updated successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.productService.update(id, updateProductDto);
  }

  @Post('pin/:id')
  @ApiOperation({ summary: 'Toggle pin status for a product' })
  @ApiResponse({
    status: 200,
    description: 'Product pin status updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Product not found' })
  updatePin(@Param('id', ParseIntPipe) id: number) {
    return this.productService.updatePin(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a product by ID' })
  @ApiResponse({ status: 200, description: 'Product deleted successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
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
