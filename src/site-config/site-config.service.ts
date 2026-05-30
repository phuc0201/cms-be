import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Image } from '../image/entities/image.entity';
import { ImageService } from '../image/image.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { CreateManuStepDto } from './dto/create-manu-step.dto';
import { CreateSiteConfigDto } from './dto/create-site-config.dto';
import { CreateTopBarDto } from './dto/create-top-bar.dto';
import { CreateWhyNotDto } from './dto/create-why-not.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { UpdateManuStepDto } from './dto/update-manu-step.dto';
import { UpdateSiteConfigDto } from './dto/update-site-config.dto';
import { UpdateTopBarDto } from './dto/update-top-bar.dto';
import { UpdateWhyNotDto } from './dto/update-why-not.dto';
import { UpsertAboutDto } from './dto/upsert-about.dto';
import { UpsertManuDto } from './dto/upsert-manu.dto';
import { UpsertSiteConfigDto } from './dto/upsert-site-config.dto';
import { SiteConfig, SiteConfigType } from './entities/site-config.entity';
import {
  normalizeSiteConfigType,
  SITE_CONFIG_COLLECTION_TYPES,
  SITE_CONFIG_SEED_TYPES,
} from './site-config.constants';

type SerializedImage = {
  id: string;
  url: string;
  filePath: string;
  scope: Image['scope'];
  productId: number | null;
  blogId: number | null;
  policyId: number | null;
  siteConfigId: string | null;
  alt: string | null;
  index: number | null;
  active: boolean;
  deleted: boolean;
};

type SerializedSiteConfig = {
  id: string;
  type: string;
  text: string | null;
  title: string | null;
  content: string | null;
  link: string | null;
  images: SerializedImage[];
  active: boolean;
  index: number | null;
};

@Injectable()
export class SiteConfigService implements OnModuleInit {
  private cachedPublicConfig: any = null;

  constructor(
    @InjectRepository(SiteConfig)
    private readonly siteConfigRepository: Repository<SiteConfig>,
    @InjectRepository(Image)
    private readonly imageRepository: Repository<Image>,
    private readonly imageService: ImageService,
  ) { }

  async onModuleInit() {
    await this.normalizeLegacyTypes();
    await this.ensureDefaultConfigs();
  }

  async create(createSiteConfigDto: CreateSiteConfigDto) {
    await this.ensureSingletonTypeAvailable(createSiteConfigDto.type);

    if (
      this.isCollectionType(createSiteConfigDto.type) &&
      createSiteConfigDto.index == null
    ) {
      throw new BadRequestException(
        'Collection site-config types require index',
      );
    }

    const siteConfig = this.siteConfigRepository.create({
      type: createSiteConfigDto.type,
      title: createSiteConfigDto.title ?? null,
      content: createSiteConfigDto.content ?? createSiteConfigDto.text ?? null,
      text: createSiteConfigDto.text ?? createSiteConfigDto.content ?? null,
      link: createSiteConfigDto.link ?? null,
      active: createSiteConfigDto.active ?? true,
      index: createSiteConfigDto.index ?? null,
    });

    const saved = await this.siteConfigRepository.save(siteConfig);
    this.clearPublicConfigCache();
    return this.findOneById(saved.id);
  }

  async findAll() {
    const items = await this.siteConfigRepository.find({
      order: {
        index: 'ASC',
        type: 'ASC',
      },
    });

    const imagesBySiteConfigId = await this.getOwnedSiteConfigImages(items);
    return items.map((item) =>
      this.serializeSiteConfig(item, imagesBySiteConfigId.get(item.id) ?? []),
    );
  }

  async findOneById(id: string) {
    const siteConfig = await this.siteConfigRepository.findOne({
      where: { id },
    });

    if (!siteConfig) {
      throw new NotFoundException(`SiteConfig #${id} not found`);
    }

    const imagesBySiteConfigId = await this.getOwnedSiteConfigImages([
      siteConfig,
    ]);
    return this.serializeSiteConfig(
      siteConfig,
      imagesBySiteConfigId.get(siteConfig.id) ?? [],
    );
  }

  async update(id: string, updateSiteConfigDto: UpdateSiteConfigDto) {
    const siteConfig = await this.siteConfigRepository.findOne({
      where: { id },
    });

    if (!siteConfig) {
      throw new NotFoundException(`SiteConfig #${id} not found`);
    }

    const nextType = updateSiteConfigDto.type ?? siteConfig.type;
    await this.ensureSingletonTypeAvailable(nextType, id);

    if (this.isCollectionType(nextType) && updateSiteConfigDto.index === null) {
      throw new BadRequestException(
        'Collection site-config types require index',
      );
    }

    if (updateSiteConfigDto.content !== undefined) {
      siteConfig.content = updateSiteConfigDto.content;
      siteConfig.text = updateSiteConfigDto.content;
    }

    if (updateSiteConfigDto.text !== undefined) {
      siteConfig.text = updateSiteConfigDto.text;
      siteConfig.content = updateSiteConfigDto.text;
    }

    Object.assign(siteConfig, updateSiteConfigDto);

    const saved = await this.siteConfigRepository.save(siteConfig);
    this.clearPublicConfigCache();
    return this.findOneById(saved.id);
  }

  async remove(id: string) {
    const siteConfig = await this.siteConfigRepository.findOne({
      where: { id },
    });

    if (!siteConfig) {
      throw new NotFoundException(`SiteConfig #${id} not found`);
    }

    await this.imageService.removeBySiteConfigId(id);
    await this.siteConfigRepository.remove(siteConfig);
    this.clearPublicConfigCache();

    return { success: true, id };
  }

  async getAboutConfig() {
    const items = await this.siteConfigRepository.find({
      where: {
        type: In([
          SiteConfigType.AboutIntro,
          SiteConfigType.AboutVision,
          SiteConfigType.AboutMission,
          SiteConfigType.AboutCoreValue,
        ]),
      },
      order: {
        index: 'ASC',
        id: 'ASC',
      },
    });

    const getSingleValue = (type: SiteConfigType) => {
      const item = items.find(
        (entry) => normalizeSiteConfigType(entry.type) === type,
      );
      return item?.text ?? item?.content ?? '';
    };

    const coreValues = items
      .filter(
        (entry) =>
          normalizeSiteConfigType(entry.type) === SiteConfigType.AboutCoreValue,
      )
      .map((entry) => entry.text ?? entry.content ?? '')
      .filter((value) => value !== '');

    return {
      intro: getSingleValue(SiteConfigType.AboutIntro),
      vision: getSingleValue(SiteConfigType.AboutVision),
      mission: getSingleValue(SiteConfigType.AboutMission),
      core_values: coreValues,
    };
  }

  async getManuConfig() {
    const items = await this.siteConfigRepository.find({
      where: {
        type: In([SiteConfigType.ManuProcess, SiteConfigType.ManuProcessStep]),
      },
      order: {
        index: 'ASC',
        id: 'ASC',
      },
    });

    const imagesBySiteConfigId = await this.getOwnedSiteConfigImages(items, [
      'site-config',
      'manu-process',
    ]);

    const manuProcess = items.find(
      (entry) =>
        normalizeSiteConfigType(entry.type) === SiteConfigType.ManuProcess,
    );

    const steps = items
      .filter(
        (entry) =>
          normalizeSiteConfigType(entry.type) ===
          SiteConfigType.ManuProcessStep,
      )
      .sort((a, b) => {
        const left = a.index ?? Number.MAX_SAFE_INTEGER;
        const right = b.index ?? Number.MAX_SAFE_INTEGER;
        if (left !== right) {
          return left - right;
        }
        return a.id.localeCompare(b.id);
      })
      .map((entry) =>
        this.serializeManuStep(entry, imagesBySiteConfigId.get(entry.id) ?? []),
      );

    return {
      id: manuProcess?.id ?? null,
      title: manuProcess?.title ?? '',
      intro: manuProcess?.content ?? manuProcess?.text ?? '',
      steps,
    };
  }

  async upsertByType(upsertDto: UpsertSiteConfigDto) {
    if (!upsertDto.type) {
      throw new BadRequestException('Type is required for upsert operation');
    }

    const existing = await this.siteConfigRepository.findOne({
      where: { type: upsertDto.type },
    });

    if (existing) {
      return this.update(existing.id, upsertDto as UpdateSiteConfigDto);
    }

    return this.create(upsertDto as CreateSiteConfigDto);
  }

  upsertByTypeWithImage(type: SiteConfigType, file: Express.Multer.File) {
    void type;
    void file;
    throw new Error(
      'Method deprecated. Upload image via POST /admin/uploads first using ownerId = site-config id.',
    );
  }

  async upsertAbout(aboutDto: UpsertAboutDto) {
    await this.upsertByType({
      type: SiteConfigType.AboutIntro,
      text: aboutDto.intro,
    });

    await this.upsertByType({
      type: SiteConfigType.AboutVision,
      text: aboutDto.vision,
    });

    await this.upsertByType({
      type: SiteConfigType.AboutMission,
      text: aboutDto.mission,
    });

    await this.siteConfigRepository.delete({
      type: SiteConfigType.AboutCoreValue,
    });

    for (let i = 0; i < aboutDto.core_values.length; i += 1) {
      await this.create({
        type: SiteConfigType.AboutCoreValue,
        text: aboutDto.core_values[i],
        index: i + 1,
      } as CreateSiteConfigDto);
    }

    this.clearPublicConfigCache();
    return this.getAboutConfig();
  }

  async upsertManu(manuDto: UpsertManuDto) {
    await this.upsertByType({
      type: SiteConfigType.ManuProcess,
      title: manuDto.title,
      content: manuDto.intro,
    });

    this.clearPublicConfigCache();
    return this.getManuConfig();
  }

  async createManuStep(createDto: CreateManuStepDto) {
    const index = createDto.index ?? (await this.getNextManuStepIndex());

    const created = await this.create({
      type: SiteConfigType.ManuProcessStep,
      title: createDto.title,
      content: createDto.content,
      index,
    });

    return this.toManuStepFromSerialized(created);
  }

  async createTopBar(createDto: CreateTopBarDto) {
    const index = createDto.index ?? (await this.getNextIndexForType(SiteConfigType.TopBar));

    return this.create({
      type: SiteConfigType.TopBar,
      text: createDto.text,
      index,
      active: createDto.active,
    });
  }

  async createContact(createDto: CreateContactDto) {
    return this.create({
      type: SiteConfigType.Contact,
      title: createDto.title,
      content: createDto.content,
      link: createDto.link,
      active: createDto.active,
      index: 0
    });
  }

  async createWhyNot(createDto: CreateWhyNotDto) {
    return this.create({
      type: SiteConfigType.WhyNot,
      title: createDto.title,
      content: createDto.content,
      index: createDto.index,
    });
  }

  async updateTopBar(id: string, updateDto: UpdateTopBarDto) {
    const existing = await this.siteConfigRepository.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`SiteConfig #${id} not found`);
    }

    if (normalizeSiteConfigType(existing.type) !== SiteConfigType.TopBar) {
      throw new BadRequestException(`SiteConfig #${id} is not a topbar`);
    }

    return this.update(id, {
      text: updateDto.text,
      index: updateDto.index,
      active: updateDto.active,
    });
  }

  async updateContact(id: string, updateDto: UpdateContactDto) {
    const existing = await this.siteConfigRepository.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`SiteConfig #${id} not found`);
    }

    if (normalizeSiteConfigType(existing.type) !== SiteConfigType.Contact) {
      throw new BadRequestException(`SiteConfig #${id} is not a contact`);
    }

    return this.update(id, {
      title: updateDto.title,
      content: updateDto.content,
      link: updateDto.link,
      active: updateDto.active,
    });
  }

  async updateWhyNot(id: string, updateDto: UpdateWhyNotDto) {
    const existing = await this.siteConfigRepository.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`SiteConfig #${id} not found`);
    }

    if (normalizeSiteConfigType(existing.type) !== SiteConfigType.WhyNot) {
      throw new BadRequestException(`SiteConfig #${id} is not a why-not item`);
    }

    return this.update(id, {
      title: updateDto.title,
      content: updateDto.content,
      index: updateDto.index,
    });
  }

  async updateManuStep(id: string, updateDto: UpdateManuStepDto) {
    const existing = await this.siteConfigRepository.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`SiteConfig #${id} not found`);
    }

    if (
      normalizeSiteConfigType(existing.type) !== SiteConfigType.ManuProcessStep
    ) {
      throw new BadRequestException(`SiteConfig #${id} is not a manu step`);
    }

    const updated = await this.update(id, {
      title: updateDto.title,
      content: updateDto.content,
      index: updateDto.index,
    });

    return this.toManuStepFromSerialized(updated);
  }

  async getPublicSiteConfig(): Promise<any> {
    // if (this.cachedPublicConfig) {
    //   return this.cachedPublicConfig;
    // }

    const items = await this.siteConfigRepository.find({
      where: { active: true },
      order: {
        index: 'ASC',
        type: 'ASC',
      },
    });

    const imagesBySiteConfigId = await this.getOwnedSiteConfigImages(items, [
      'site-config',
      'manu-process',
    ]);

    const byType = new Map<SiteConfigType, SiteConfig[]>();
    for (const item of items) {
      const normalizedType = normalizeSiteConfigType(item.type);
      if (!normalizedType) {
        continue;
      }

      const current = byType.get(normalizedType) ?? [];
      current.push(item);
      byType.set(normalizedType, current);
    }

    const firstByType = (type: SiteConfigType) => byType.get(type)?.[0] ?? null;
    const firstImage = (type: SiteConfigType): SerializedImage | null => {
      const item = firstByType(type);
      if (!item) {
        return null;
      }

      const image = imagesBySiteConfigId.get(item.id)?.[0];
      return image ? this.serializeOwnedImage(image) : null;
    };

    const listImages = (type: SiteConfigType): SerializedImage[] => {
      const item = firstByType(type);
      Logger.warn(`Listing images for site config type ${type} with id ${item?.id}`);

      if (!item) {
        return [];
      }

      const images = imagesBySiteConfigId.get(item.id) ?? [];
      return images.map((image) => this.serializeOwnedImage(image));
    }

    const readText = (type: SiteConfigType) => {
      const item = firstByType(type);
      return item?.text ?? item?.content ?? '';
    };

    const sectionPayload = (type: SiteConfigType) => {
      const item = firstByType(type);
      return {
        title: item?.title ?? '',
        content: item?.content ?? item?.text ?? '',
        image: firstImage(type),
      };
    };

    this.cachedPublicConfig = {
      icon: {
        favicon: firstImage(SiteConfigType.Favicon),
        mainLogo: firstImage(SiteConfigType.MainLogo),
        subLogo: firstImage(SiteConfigType.SubLogo),
      },
      topBar: (byType.get(SiteConfigType.TopBar) ?? []).map((item) => ({
        id: item.id,
        content: item.content ?? item.text ?? '',
        index: item.index ?? null,
      })),
      contact: (byType.get(SiteConfigType.Contact) ?? []).map((item) => {
        const itemImages = imagesBySiteConfigId.get(item.id) ?? [];
        const image = itemImages.length > 0 ? this.serializeOwnedImage(itemImages[0]) : null;
        return {
          id: item.id,
          title: item.title ?? '',
          content: item.content ?? '',
          link: item.link ?? '',
          image,
          index: item.index ?? null,
        };
      }),
      bannerHome: listImages(SiteConfigType.BannerHome),
      whyNot: (byType.get(SiteConfigType.WhyNot) ?? []).map((item) => ({
        id: item.id,
        title: item.title ?? '',
        content: item.content ?? '',
        index: item.index ?? null,
      })),
      contactInfor: {
        name: readText(SiteConfigType.CompanyName),
        address: readText(SiteConfigType.CompanyAddress),
        taxCode: readText(SiteConfigType.CompanyTaxCode),
        phoneNumber: readText(SiteConfigType.CompanyPhoneNumber),
        email: readText(SiteConfigType.CompanyEmail),
        lng: this.toNumberOrNull(readText(SiteConfigType.CompanyLng)),
        lat: this.toNumberOrNull(readText(SiteConfigType.CompanyLat)),
      },
      heroSection: {
        home: sectionPayload(SiteConfigType.SectionHome),
        about: sectionPayload(SiteConfigType.SectionAbout),
        manuProcess: sectionPayload(SiteConfigType.SectionManuProcess),
      },
      color: {
        primary: readText(SiteConfigType.ColorPrimary),
        secondary: readText(SiteConfigType.ColorSecondary),
      },
    };

    return this.cachedPublicConfig;
  }

  private clearPublicConfigCache() {
    this.cachedPublicConfig = null;
  }

  private async getNextManuStepIndex() {
    return this.getNextIndexForType(SiteConfigType.ManuProcessStep);
  }

  private async getNextIndexForType(type: SiteConfigType) {
    const steps = await this.siteConfigRepository.find({
      where: { type },
      order: {
        index: 'DESC',
        id: 'DESC',
      },
      take: 1,
    });

    const maxIndex = steps[0]?.index ?? 0;
    return maxIndex + 1;
  }

  private toManuStepFromSerialized(step: SerializedSiteConfig) {
    const firstImage = step.images[0] ?? null;

    return {
      id: step.id,
      title: step.title ?? '',
      content: step.content ?? step.text ?? '',
      index: step.index ?? null,
      imageId: firstImage?.id ?? null,
      image: firstImage,
    };
  }

  private serializeManuStep(siteConfig: SiteConfig, ownedImages: Image[]) {
    const firstImage = ownedImages.length
      ? this.serializeOwnedImage(ownedImages[0])
      : null;

    return {
      id: siteConfig.id,
      title: siteConfig.title ?? '',
      content: siteConfig.content ?? siteConfig.text ?? '',
      index: siteConfig.index ?? null,
      imageId: firstImage?.id ?? null,
      image: firstImage,
    };
  }

  private toNumberOrNull(value: string | null | undefined): number | null {
    if (!value) {
      return null;
    }

    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  private async normalizeLegacyTypes() {
    const items = await this.siteConfigRepository.find();
    const updates = items
      .map((item) => {
        const currentType = item.type;
        const normalizedType = normalizeSiteConfigType(item.type);
        if (
          !normalizedType ||
          normalizedType === currentType
        ) {
          return null;
        }

        item.type = normalizedType;
        return item;
      })
      .filter((item): item is SiteConfig => item !== null);

    if (updates.length > 0) {
      await this.siteConfigRepository.save(updates);
    }
  }

  private async ensureDefaultConfigs() {
    const existingItems = await this.siteConfigRepository.find();
    const existingTypes = new Set(existingItems.map((item) => item.type));
    const missingItems = SITE_CONFIG_SEED_TYPES.filter(
      (type) => !existingTypes.has(type),
    ).map((type) =>
      this.siteConfigRepository.create({
        type,
        title: null,
        content: null,
        text: null,
        link: null,
        active: true,
        index: null,
      }),
    );

    if (missingItems.length > 0) {
      await this.siteConfigRepository.save(missingItems);
      this.clearPublicConfigCache();
    }
  }

  private async ensureSingletonTypeAvailable(type: string, excludeId?: string) {
    if (this.isCollectionType(type)) {
      return;
    }

    const existed = await this.siteConfigRepository.findOne({
      where: { type },
    });

    if (existed && existed.id !== excludeId) {
      throw new BadRequestException(`SiteConfig ${type} already exists`);
    }
  }

  private isCollectionType(type: string) {
    return SITE_CONFIG_COLLECTION_TYPES.includes(
      type as (typeof SITE_CONFIG_COLLECTION_TYPES)[number],
    );
  }

  private async getOwnedSiteConfigImages(
    siteConfigs: SiteConfig[],
    scopes: Array<Image['scope']> = ['site-config'],
  ) {
    const siteConfigIds = siteConfigs.map((item) => item.id);
    if (siteConfigIds.length === 0) {
      return new Map<string, Image[]>();
    }

    const images = await this.imageRepository.find({
      where: {
        scope: In(scopes),
        siteConfigId: In(siteConfigIds),
      },
      order: {
        index: 'ASC',
        id: 'DESC',
      },
    });

    const imagesBySiteConfigId = new Map<string, Image[]>();
    for (const image of images) {
      if (!image.siteConfigId) {
        continue;
      }

      const current = imagesBySiteConfigId.get(image.siteConfigId) ?? [];
      current.push(image);
      imagesBySiteConfigId.set(image.siteConfigId, current);
    }

    return imagesBySiteConfigId;
  }

  private serializeSiteConfig(siteConfig: SiteConfig, ownedImages: Image[]) {
    return {
      id: siteConfig.id,
      type: siteConfig.type,
      text: siteConfig.text ?? null,
      title: siteConfig.title ?? null,
      content: siteConfig.content ?? null,
      link: siteConfig.link ?? null,
      images: ownedImages.map((image) => this.serializeOwnedImage(image)),
      active: siteConfig.active,
      index: siteConfig.index ?? null,
    };
  }

  private serializeOwnedImage(image: Image) {
    return {
      id: image.id,
      url: image.url,
      filePath: image.filePath,
      scope: image.scope,
      productId: image.productId,
      blogId: image.blogId,
      policyId: image.policyId,
      siteConfigId: image.siteConfigId,
      alt: image.alt,
      index: image.index,
      active: image.active,
      deleted: image.deleted,
    };
  }
}
