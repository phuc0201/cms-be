import {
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
import { BlogService } from './blog.service';
import { UpdateBlogDto } from './dto/update-blog.dto';

@Controller()
export class BlogController {
  constructor(private readonly blogService: BlogService) { }

  @Get('blogs')
  findAll(
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
    @Query('q') q?: string,
  ) {
    return this.blogService.findAll(offset, limit, false, q || undefined);
  }

  @Get('blogs/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.blogService.findOne(id, false);
  }

  @Get('admin/blogs')
  @UseGuards(JwtAuthGuard)
  findAllAdmin(
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
    @Query('q') q?: string,
  ) {
    return this.blogService.findAll(offset, limit, true, q || undefined);
  }

  @Get('admin/blogs/:id')
  @UseGuards(JwtAuthGuard)
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.blogService.findOne(id, true);
  }

  @Post('admin/blogs')
  @UseGuards(JwtAuthGuard)
  create() {
    return this.blogService.createDraft();
  }

  @Put('admin/blogs/:id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBlogDto) {
    return this.blogService.update(id, dto);
  }

  @Delete('admin/blogs/:id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.blogService.remove(id);
  }
}
