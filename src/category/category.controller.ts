import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe, Post,
  Put,
  UseGuards
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Controller()
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) { }

  @Get('categories')
  findAllPublic() {
    return this.categoryService.findAll();
  }

  @Get('categories/:id')
  findOnePublic(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.findOne(id);
  }

  @Get('admin/categories')
  @UseGuards(JwtAuthGuard)
  findAllAdmin() {
    return this.categoryService.findAll();
  }

  @Get('admin/categories/:id')
  @UseGuards(JwtAuthGuard)
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.findOne(id);
  }

  @Post('admin/categories')
  @UseGuards(JwtAuthGuard)
  create(@Body() dto: CreateCategoryDto) {
    return this.categoryService.create(dto);
  }

  @Put('admin/categories/:id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.categoryService.update(id, dto);
  }

  @Delete('admin/categories/:id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.remove(id);
  }
}
