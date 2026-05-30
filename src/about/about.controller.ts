import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AboutService } from './about.service';
import { CreateAboutDto } from './dto/create-about.dto';
import { UpdateAboutDto } from './dto/update-about.dto';

@Controller()
export class AboutController {
  constructor(private readonly aboutService: AboutService) { }

  @Get('about')
  getAbout() {
    return this.aboutService.getAbout();
  }

  @Get('admin/about')
  @UseGuards(JwtAuthGuard)
  getAdminAbout() {
    return this.aboutService.getAbout();
  }

  @Put('admin/about')
  @UseGuards(JwtAuthGuard)
  updateAbout(@Body() updateAboutDto: UpdateAboutDto | CreateAboutDto) {
    return this.aboutService.updateAbout(updateAboutDto);
  }
}
