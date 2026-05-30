import { Controller, Get } from '@nestjs/common';
import { SiteConfigService } from './site-config.service';

@Controller('site-configs')
export class PublicSiteConfigController {
  constructor(private readonly siteConfigService: SiteConfigService) {}

  @Get()
  getConfig() {
    return this.siteConfigService.getPublicSiteConfig();
  }

  @Get('about')
  getAbout() {
    return this.siteConfigService.getAboutConfig();
  }

  @Get('manu')
  getManu() {
    return this.siteConfigService.getManuConfig();
  }
}
