import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { In, Repository } from 'typeorm';
import { Blog } from '../blog/entities/blog.entity';
import { Policy } from '../policy/entities/policy.entity';
import { Product } from '../product/entities/product.entity';
import { SiteConfig } from '../site-config/entities/site-config.entity';
import {
  extractUploadId,
  normalizeUploadPath,
  UploadService,
} from '../upload/upload.service';
import { CreateImageDto } from './dto/create-image.dto';
import { UpdateImageDto } from './dto/update-image.dto';
import { Image } from './entities/image.entity';

type ImageUploadType =
  | 'product'
  | 'prod-thumb'
  | 'prod-desc'
  | 'site-config'
  | 'blog'
  | 'blog-thumb'
  | 'manu-process'
  | 'policy';
type ImageScopeFilter = ImageUploadType | undefined;

@Injectable()
export class ImageService {
  constructor(
    @InjectRepository(Image)
    private readonly imageRepository: Repository<Image>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Blog)
    private readonly blogRepository: Repository<Blog>,
    @InjectRepository(Policy)
    private readonly policyRepository: Repository<Policy>,
    @InjectRepository(SiteConfig)
    private readonly siteConfigRepository: Repository<SiteConfig>,
    private readonly uploadService: UploadService,
  ) {}

  async create(createImageDto: CreateImageDto) {
    const image = this.imageRepository.create({
      ...createImageDto,
      scope: createImageDto.scope ?? this.inferScope(createImageDto),
      alt: createImageDto.alt ?? null,
      index: createImageDto.index ?? null,
      active: createImageDto.active ?? true,
      deleted: createImageDto.deleted ?? false,
      productId: createImageDto.productId ?? null,
      siteConfigId: createImageDto.siteConfigId ?? null,
      blogId: createImageDto.blogId ?? null,
      policyId: createImageDto.policyId ?? null,
    });

    return this.imageRepository.save(image);
  }

  findAll(scope?: ImageScopeFilter, ownerId?: string) {
    const where: {
      scope?: ImageUploadType;
      productId?: number;
      blogId?: number;
      policyId?: number;
      siteConfigId?: string;
    } = {};

    if (scope) {
      where.scope = scope;
    }

    if (ownerId !== undefined) {
      if (!scope) {
        throw new BadRequestException(
          'type is required when ownerId is provided',
        );
      }

      if (this.isProductUploadType(scope)) {
        where.productId = this.parseOwnerNumber(ownerId, 'product ownerId');
      } else if (scope === 'blog' || scope === 'blog-thumb') {
        where.blogId = this.parseOwnerNumber(ownerId, 'blog ownerId');
      } else if (scope === 'policy') {
        where.policyId = this.parseOwnerNumber(ownerId, 'policy ownerId');
      } else {
        if (!ownerId.trim()) {
          throw new BadRequestException(
            'Invalid site-config/manu-process ownerId',
          );
        }
        where.siteConfigId = ownerId;
      }
    }

    return this.imageRepository.find({
      where,
      order: {
        index: 'ASC',
        id: 'DESC',
      },
    });
  }

  findByBlogId(blogId: number) {
    return this.imageRepository.find({
      where: [
        { blogId, scope: 'blog-thumb' },
        { blogId, scope: 'blog' },
      ],
      order: {
        index: 'ASC',
        id: 'DESC',
      },
    });
  }

  async findOne(id: string) {
    const image = await this.imageRepository.findOne({ where: { id } });

    if (!image) {
      throw new NotFoundException(`Image #${id} not found`);
    }

    return image;
  }

  async update(id: string, updateImageDto: UpdateImageDto) {
    const image = await this.findOne(id);
    Object.assign(image, updateImageDto);

    return this.imageRepository.save(image);
  }

  async createUploadImages(
    files: Express.Multer.File[],
    type: ImageUploadType,
    ownerId?: string,
  ) {
    if (!ownerId) {
      throw new BadRequestException(
        'ownerId is required for product, prod-thumb, prod-desc, blog, blog-thumb, site-config, manu-process, and policy uploads',
      );
    }

    const parsedProductId = this.isProductUploadType(type)
      ? this.parseOwnerNumber(ownerId, 'product ownerId')
      : null;
    const parsedBlogId =
      type === 'blog' || type === 'blog-thumb'
        ? this.parseOwnerNumber(ownerId, 'blog ownerId')
        : null;
    const parsedPolicyId =
      type === 'policy'
        ? this.parseOwnerNumber(ownerId, 'policy ownerId')
        : null;
    const parsedSiteConfigId =
      type === 'site-config' || type === 'manu-process'
        ? (ownerId ?? null)
        : null;

    await this.assertUploadOwnerExists(
      type,
      parsedProductId,
      parsedBlogId,
      parsedPolicyId,
      parsedSiteConfigId,
    );
    const startingIndex = await this.getNextUploadIndex(
      type,
      parsedProductId,
      parsedBlogId,
      parsedPolicyId,
      parsedSiteConfigId,
    );

    const images = files.map((file, offset) =>
      this.imageRepository.create({
        id: extractUploadId(file),
        url: normalizeUploadPath(file),
        filePath: file.path,
        scope: type,
        productId: parsedProductId,
        blogId: parsedBlogId,
        policyId: parsedPolicyId,
        siteConfigId: parsedSiteConfigId,
        index: startingIndex + offset,
        deleted: false,
        active: true,
      }),
    );

    const saved = await this.imageRepository.save(images);

    if (type === 'prod-thumb' && parsedProductId !== null && saved.length > 0) {
      await this.replaceProductThumbnail(parsedProductId, saved[0]);
    }

    if (type === 'blog-thumb' && parsedBlogId !== null && saved.length > 0) {
      await this.replaceBlogThumbnail(parsedBlogId, saved[0]);
    }

    return saved;
  }

  async assignImagesToProduct(productId: number, imageIds: string[]) {
    const images = await this.imageRepository.find({
      where: { id: In(imageIds) },
    });

    if (images.length !== imageIds.length) {
      const foundIds = new Set(images.map((image) => image.id));
      const missingIds = imageIds.filter((id) => !foundIds.has(id));
      throw new BadRequestException(
        `Images not found: ${missingIds.join(', ')}`,
      );
    }

    const invalidImages = images.filter(
      (image) =>
        image.scope !== 'product' ||
        (image.productId !== null && image.productId !== productId),
    );
    if (invalidImages.length > 0) {
      throw new BadRequestException(
        `Images are not valid product gallery images for product #${productId}: ${invalidImages.map((image) => image.id).join(', ')}`,
      );
    }

    const existingImages = await this.imageRepository.find({
      where: { productId, scope: 'product' },
    });
    const requestedImageIds = new Set(imageIds);
    const imagesToRemove = existingImages.filter(
      (image) => !requestedImageIds.has(image.id),
    );
    for (const image of imagesToRemove) {
      this.deleteFileIfExists(image.filePath);
    }
    if (imagesToRemove.length > 0) {
      await this.imageRepository.remove(imagesToRemove);
    }

    const imageById = new Map(images.map((image) => [image.id, image]));
    const orderedImages = imageIds.map((id, index) => {
      const image = imageById.get(id)!;
      image.productId = productId;
      image.blogId = null;
      image.policyId = null;
      image.siteConfigId = null;
      image.scope = 'product';
      image.index = index + 1;
      return image;
    });

    return this.imageRepository.save(orderedImages);
  }

  async updateProductImageIndexes(
    productId: number,
    updates: Array<{ id: string; index: number }>,
  ) {
    const uniqueIndexes = new Set<number>();
    const uniqueImageIds = new Set<string>();

    for (const update of updates) {
      if (update.index < 1) {
        throw new BadRequestException(
          'Image index must be greater than or equal to 1',
        );
      }

      if (uniqueIndexes.has(update.index)) {
        throw new BadRequestException('Image indexes must be unique');
      }

      if (uniqueImageIds.has(update.id)) {
        throw new BadRequestException('Image ids must be unique');
      }

      uniqueIndexes.add(update.index);
      uniqueImageIds.add(update.id);
    }

    const existingImages = await this.imageRepository.find({
      where: { productId, scope: 'product' },
      order: {
        index: 'ASC',
        id: 'DESC',
      },
    });

    if (existingImages.length === 0) {
      throw new NotFoundException(`Product #${productId} has no images`);
    }

    if (existingImages.length !== updates.length) {
      throw new BadRequestException(
        'Image reorder payload must include all product images',
      );
    }

    const existingImageIds = new Set(existingImages.map((image) => image.id));

    for (const update of updates) {
      if (!existingImageIds.has(update.id)) {
        throw new BadRequestException(
          `Image #${update.id} does not belong to product #${productId}`,
        );
      }
    }

    const imageById = new Map(existingImages.map((image) => [image.id, image]));

    for (const update of updates) {
      const image = imageById.get(update.id);
      if (image) {
        image.index = update.index;
      }
    }

    await this.imageRepository.save(existingImages);

    const sorted = await this.imageRepository.find({
      where: { productId, scope: 'product' },
      order: {
        index: 'ASC',
        id: 'DESC',
      },
    });

    return sorted;
  }

  async createProductImages(productId: number, files: Express.Multer.File[]) {
    const existingImages = await this.imageRepository.find({
      where: { productId, scope: 'product' },
      select: {
        index: true,
      },
      order: {
        index: 'DESC',
      },
    });
    const maxIndex = existingImages.reduce((currentMax, image) => {
      return image.index !== null && image.index > currentMax
        ? image.index
        : currentMax;
    }, 0);

    const images = files.map((file, offset) =>
      this.imageRepository.create({
        id: extractUploadId(file),
        url: normalizeUploadPath(file),
        filePath: file.path,
        scope: 'product',
        productId,
        blogId: null,
        siteConfigId: null,
        index: maxIndex + offset + 1,
        deleted: false,
        active: true,
      }),
    );

    return this.imageRepository.save(images);
  }

  async bindImageToSiteConfig(
    imageId: string | null | undefined,
    siteConfigId: string,
  ) {
    if (!imageId) {
      return null;
    }

    const image = await this.findOne(imageId);
    if (image.siteConfigId && image.siteConfigId !== siteConfigId) {
      throw new BadRequestException(
        `Image #${image.id} does not belong to site config #${siteConfigId}`,
      );
    }
    image.siteConfigId = siteConfigId;
    image.productId = null;
    image.blogId = null;
    image.policyId = null;
    image.scope = 'site-config';
    image.index = null;

    return this.imageRepository.save(image);
  }

  async unbindSiteConfigImages(siteConfigId: string) {
    const images = await this.imageRepository.find({ where: { siteConfigId } });
    for (const image of images) {
      this.deleteFileIfExists(image.filePath);
    }
    if (images.length > 0) {
      await this.imageRepository.remove(images);
    }
  }

  async removeBySiteConfigId(siteConfigId: string) {
    const images = await this.imageRepository.find({ where: { siteConfigId } });
    for (const image of images) {
      this.deleteFileIfExists(image.filePath);
    }
    if (images.length > 0) {
      await this.imageRepository.remove(images);
    }
  }

  async createSiteConfigImage(
    siteConfigId: string,
    file: Express.Multer.File,
    index?: number,
  ) {
    return this.create({
      id: extractUploadId(file),
      url: normalizeUploadPath(file),
      filePath: file.path,
      scope: 'site-config',
      siteConfigId,
      productId: null,
      blogId: null,
      policyId: null,
      index: index ?? null,
      deleted: false,
      active: true,
    });
  }

  async removeByProductId(productId: number) {
    const images = await this.imageRepository.find({ where: { productId } });
    for (const image of images) {
      this.deleteFileIfExists(image.filePath);
    }
    if (images.length > 0) {
      await this.imageRepository.remove(images);
    }
  }

  async removeByBlogId(blogId: number) {
    const images = await this.imageRepository.find({ where: { blogId } });
    for (const image of images) {
      this.deleteFileIfExists(image.filePath);
    }
    if (images.length > 0) {
      await this.imageRepository.remove(images);
    }

    await this.syncBlogThumbnail(blogId);
  }

  async deleteByIds(ids: string[]) {
    const success: string[] = [];
    const failed: Array<{ id: string; reason: string }> = [];

    for (const id of ids) {
      try {
        const image = await this.imageRepository.findOne({ where: { id } });
        if (!image) {
          failed.push({ id, reason: 'Image not found' });
          continue;
        }

        const blogId = image.blogId;
        const productId = image.productId;
        const scope = image.scope;
        this.deleteFileIfExists(image.filePath);
        await this.imageRepository.remove(image);
        if (blogId !== null && scope === 'blog-thumb') {
          await this.syncBlogThumbnail(blogId);
        }
        if (productId !== null && scope === 'prod-thumb') {
          await this.syncProductThumbnail(productId);
        }
        success.push(id);
      } catch (error) {
        failed.push({
          id,
          reason: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return { success, failed };
  }

  async deleteById(id: string) {
    const image = await this.findOne(id);
    const blogId = image.blogId;
    const productId = image.productId;
    const scope = image.scope;
    this.deleteFileIfExists(image.filePath);
    await this.imageRepository.remove(image);
    if (blogId !== null && scope === 'blog-thumb') {
      await this.syncBlogThumbnail(blogId);
    }
    if (productId !== null && scope === 'prod-thumb') {
      await this.syncProductThumbnail(productId);
    }

    return { success: true, id };
  }

  private isProductUploadType(
    type: ImageUploadType,
  ): type is 'product' | 'prod-thumb' | 'prod-desc' {
    return type === 'product' || type === 'prod-thumb' || type === 'prod-desc';
  }

  private deleteFileIfExists(filePath: string) {
    if (!filePath) {
      return;
    }

    const absolutePath = path.isAbsolute(filePath)
      ? filePath
      : path.resolve(filePath);
    if (fs.existsSync(absolutePath)) {
      this.uploadService.deleteFile(absolutePath);
      return;
    }

    if (fs.existsSync(filePath)) {
      this.uploadService.deleteFile(filePath);
    }
  }

  private parseOwnerNumber(value: string | undefined, label: string) {
    const parsed = Number.parseInt(value ?? '', 10);

    if (!Number.isInteger(parsed) || parsed < 1) {
      throw new BadRequestException(`Invalid ${label}`);
    }

    return parsed;
  }

  private async assertUploadOwnerExists(
    type: ImageUploadType,
    productId: number | null,
    blogId: number | null,
    policyId: number | null,
    siteConfigId: string | null,
  ) {
    if (this.isProductUploadType(type)) {
      if (productId === null) {
        throw new BadRequestException('Invalid product ownerId');
      }

      const product = await this.productRepository.findOne({
        where: { id: productId },
        select: { id: true },
      });

      if (!product) {
        throw new NotFoundException(`Product #${productId} not found`);
      }
    }

    if (type === 'blog' || type === 'blog-thumb') {
      if (blogId === null) {
        throw new BadRequestException('Invalid blog ownerId');
      }

      const blog = await this.blogRepository.findOne({
        where: { id: blogId },
        select: { id: true },
      });

      if (!blog) {
        throw new NotFoundException(`Blog #${blogId} not found`);
      }
    }

    if (type === 'policy') {
      if (policyId === null) {
        throw new BadRequestException('Invalid policy ownerId');
      }

      const policy = await this.policyRepository.findOne({
        where: { id: policyId },
        select: { id: true },
      });

      if (!policy) {
        throw new NotFoundException(`Policy #${policyId} not found`);
      }
    }

    if (type === 'site-config' || type === 'manu-process') {
      if (!siteConfigId) {
        throw new BadRequestException(
          'Invalid site-config/manu-process ownerId',
        );
      }

      const siteConfig = await this.siteConfigRepository.findOne({
        where: { id: siteConfigId },
        select: { id: true },
      });

      if (!siteConfig) {
        throw new NotFoundException(`SiteConfig #${siteConfigId} not found`);
      }
    }
  }

  private async getNextUploadIndex(
    type: ImageUploadType,
    productId: number | null,
    blogId: number | null,
    policyId: number | null,
    siteConfigId: string | null,
  ) {
    let existingImages: Image[] = [];

    if (this.isProductUploadType(type)) {
      if (productId === null) {
        throw new BadRequestException('Invalid product ownerId');
      }

      existingImages = await this.imageRepository.find({
        where: { scope: type, productId },
        select: {
          index: true,
        },
        order: {
          index: 'DESC',
        },
      });
    } else if (type === 'blog' || type === 'blog-thumb') {
      if (blogId === null) {
        throw new BadRequestException('Invalid blog ownerId');
      }

      existingImages = await this.imageRepository.find({
        where: { scope: type, blogId },
        select: {
          index: true,
        },
        order: {
          index: 'DESC',
        },
      });
    } else if (type === 'policy') {
      if (policyId === null) {
        throw new BadRequestException('Invalid policy ownerId');
      }

      existingImages = await this.imageRepository.find({
        where: { scope: type, policyId },
        select: {
          index: true,
        },
        order: {
          index: 'DESC',
        },
      });
    } else {
      existingImages = await this.imageRepository.find({
        where: { scope: type, siteConfigId: siteConfigId ?? '' },
        select: {
          index: true,
        },
        order: {
          index: 'DESC',
        },
      });
    }

    const maxIndex = existingImages.reduce((currentMax, image) => {
      return image.index !== null && image.index > currentMax
        ? image.index
        : currentMax;
    }, 0);

    return maxIndex + 1;
  }

  private inferScope(createImageDto: CreateImageDto): Image['scope'] {
    if (createImageDto.productId != null) {
      return 'product';
    }

    if (createImageDto.blogId != null) {
      return 'blog';
    }

    if (createImageDto.policyId != null) {
      return 'policy';
    }

    if (createImageDto.siteConfigId != null) {
      return 'site-config';
    }

    return 'product';
  }

  private async syncBlogThumbnail(blogId: number) {
    const firstImage = await this.imageRepository.findOne({
      where: { blogId, scope: 'blog-thumb' },
      select: {
        id: true,
        url: true,
        index: true,
      },
      order: {
        index: 'ASC',
        id: 'ASC',
      },
    });

    await this.updateBlogThumbnail(blogId, firstImage?.url ?? null);
  }

  private async replaceProductThumbnail(productId: number, thumbnail: Image) {
    const oldThumbnails = await this.imageRepository.find({
      where: { productId, scope: 'prod-thumb' },
    });
    const thumbnailsToRemove = oldThumbnails.filter(
      (image) => image.id !== thumbnail.id,
    );

    for (const image of thumbnailsToRemove) {
      this.deleteFileIfExists(image.filePath);
    }
    if (thumbnailsToRemove.length > 0) {
      await this.imageRepository.remove(thumbnailsToRemove);
    }

    await this.updateProductThumbnail(productId, thumbnail.url);
  }

  private async replaceBlogThumbnail(blogId: number, thumbnail: Image) {
    const oldThumbnails = await this.imageRepository.find({
      where: { blogId, scope: 'blog-thumb' },
    });
    const thumbnailsToRemove = oldThumbnails.filter(
      (image) => image.id !== thumbnail.id,
    );

    for (const image of thumbnailsToRemove) {
      this.deleteFileIfExists(image.filePath);
    }
    if (thumbnailsToRemove.length > 0) {
      await this.imageRepository.remove(thumbnailsToRemove);
    }

    await this.updateBlogThumbnail(blogId, thumbnail.url);
  }

  private async syncProductThumbnail(productId: number) {
    const firstImage = await this.imageRepository.findOne({
      where: { productId, scope: 'prod-thumb' },
      select: {
        id: true,
        url: true,
        index: true,
      },
      order: {
        index: 'ASC',
        id: 'ASC',
      },
    });

    await this.updateProductThumbnail(productId, firstImage?.url ?? null);
  }

  private async updateProductThumbnail(
    productId: number,
    thumbnailUrl: string | null,
  ) {
    const product = await this.productRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      return;
    }

    product.thumbnailUrl = thumbnailUrl;
    await this.productRepository.save(product);
  }

  private async updateBlogThumbnail(
    blogId: number,
    thumbnailUrl: string | null,
  ) {
    const blog = await this.blogRepository.findOne({ where: { id: blogId } });

    if (!blog) {
      return;
    }

    blog.thumbnailUrl = thumbnailUrl;
    await this.blogRepository.save(blog);
  }
}
