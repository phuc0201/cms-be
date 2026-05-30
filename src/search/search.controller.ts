import {
  BadRequestException,
  Controller,
  DefaultValuePipe,
  Get,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { SearchService } from './search.service';

@Controller()
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('search')
  search(
    @Query('q') q: string,
    @Query('productOffset', new DefaultValuePipe(0), ParseIntPipe) productOffset?: number,
    @Query('productLimit', new DefaultValuePipe(20), ParseIntPipe) productLimit?: number,
    @Query('blogOffset', new DefaultValuePipe(0), ParseIntPipe) blogOffset?: number,
    @Query('blogLimit', new DefaultValuePipe(20), ParseIntPipe) blogLimit?: number,
  ) {
    if (!q?.trim()) {
      throw new BadRequestException('Query parameter "q" is required');
    }

    return this.searchService.search(q.trim(), productOffset, productLimit, blogOffset, blogLimit, false);
  }

  @Get('admin/search')
  @UseGuards(JwtAuthGuard)
  searchAdmin(
    @Query('q') q: string,
    @Query('productOffset', new DefaultValuePipe(0), ParseIntPipe) productOffset?: number,
    @Query('productLimit', new DefaultValuePipe(20), ParseIntPipe) productLimit?: number,
    @Query('blogOffset', new DefaultValuePipe(0), ParseIntPipe) blogOffset?: number,
    @Query('blogLimit', new DefaultValuePipe(20), ParseIntPipe) blogLimit?: number,
  ) {
    if (!q?.trim()) {
      throw new BadRequestException('Query parameter "q" is required');
    }

    return this.searchService.search(q.trim(), productOffset, productLimit, blogOffset, blogLimit, true);
  }
}
