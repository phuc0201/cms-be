import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CreateContactDto } from './dto/create-contact.dto';
import { CreateManuStepDto } from './dto/create-manu-step.dto';
import { CreateTopBarDto } from './dto/create-top-bar.dto';
import { CreateWhyNotDto } from './dto/create-why-not.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { UpdateManuStepDto } from './dto/update-manu-step.dto';
import { UpdateTopBarDto } from './dto/update-top-bar.dto';
import { UpdateWhyNotDto } from './dto/update-why-not.dto';
import { UpsertAboutDto } from './dto/upsert-about.dto';
import { UpsertManuDto } from './dto/upsert-manu.dto';
import { UpsertSiteConfigDto } from './dto/upsert-site-config.dto';
import { SiteConfigType } from './entities/site-config.entity';
import { normalizeSiteConfigType } from './site-config.constants';
import { SiteConfigService } from './site-config.service';

@Controller('admin/site-configs')
@UseGuards(JwtAuthGuard)
export class SiteConfigController {
  constructor(private readonly siteConfigService: SiteConfigService) { }

  @Get()
  findAll() {
    return this.siteConfigService.findAll();
  }

  @Get('about')
  findAbout() {
    return this.siteConfigService.getAboutConfig();
  }

  @Get('manu')
  findManu() {
    return this.siteConfigService.getManuConfig();
  }

  @Post('about/upsert')
  upsertAbout(@Body() aboutDto: UpsertAboutDto) {
    return this.siteConfigService.upsertAbout(aboutDto);
  }

  @Post('manu/upsert')
  upsertManu(@Body() manuDto: UpsertManuDto) {
    return this.siteConfigService.upsertManu(manuDto);
  }

  @Post('manu-step')
  createManuStep(@Body() createDto: CreateManuStepDto) {
    return this.siteConfigService.createManuStep(createDto);
  }

  @Put('manu-step/:id')
  updateManuStep(
    @Param('id') id: string,
    @Body() updateDto: UpdateManuStepDto,
  ) {
    return this.siteConfigService.updateManuStep(id, updateDto);
  }

  @Post('topbar')
  createTopBar(@Body() createDto: CreateTopBarDto) {
    return this.siteConfigService.createTopBar(createDto);
  }

  @Post('contact')
  createContact(@Body() createDto: CreateContactDto) {
    return this.siteConfigService.createContact(createDto);
  }

  @Post('whynot')
  createWhyNot(@Body() createDto: CreateWhyNotDto) {
    return this.siteConfigService.createWhyNot(createDto);
  }

  @Put('topbar/:id')
  updateTopBar(@Param('id') id: string, @Body() updateDto: UpdateTopBarDto) {
    return this.siteConfigService.updateTopBar(id, updateDto);
  }

  @Put('contact/:id')
  updateContact(@Param('id') id: string, @Body() updateDto: UpdateContactDto) {
    return this.siteConfigService.updateContact(id, updateDto);
  }

  @Put('whynot/:id')
  updateWhyNot(@Param('id') id: string, @Body() updateDto: UpdateWhyNotDto) {
    return this.siteConfigService.updateWhyNot(id, updateDto);
  }

  @Delete(':id')
  removeById(@Param('id') id: string) {
    return this.siteConfigService.remove(id);
  }

  @Post(':type/upsert')
  upsertByType(
    @Param('type') typeParam: string,
    @Body() upsertDto: UpsertSiteConfigDto,
  ) {
    const normalizedType = normalizeSiteConfigType(typeParam);

    if (!normalizedType) {
      throw new BadRequestException(`Invalid site config type: ${typeParam}`);
    }

    const excludedTypes = [
      SiteConfigType.TopBar,
      SiteConfigType.Contact,
      SiteConfigType.WhyNot,
      SiteConfigType.AboutCoreValue,
      SiteConfigType.AboutIntro,
      SiteConfigType.AboutVision,
      SiteConfigType.AboutMission,
      SiteConfigType.ManuProcess,
      SiteConfigType.ManuProcessStep,
    ];

    if (excludedTypes.includes(normalizedType)) {
      throw new BadRequestException(
        `Cannot upsert type ${normalizedType}. Use dedicated endpoints for this type.`,
      );
    }

    upsertDto.type = normalizedType;
    return this.siteConfigService.upsertByType(upsertDto);
  }
}
