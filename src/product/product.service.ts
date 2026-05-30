import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { ImageService } from '../image/image.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly imageService: ImageService,
  ) { }

  private readonly DRAFT_PRODUCT_NAME = 'Untitled Product Draft';

  async create(createProductDto: CreateProductDto) {
    const slug = await this.generateUniqueSlug(createProductDto.name);

    const product = this.productRepository.create({
      name: createProductDto.name,
      slug,
      description: createProductDto.description,
      price: createProductDto.price,
      thumbnailUrl: null,
      salePrice: createProductDto.salePrice ?? null,
      summary: createProductDto.summary ?? null,
      categoryId: createProductDto.categoryId,
    });

    const saved = await this.productRepository.save(product);

    if (createProductDto.img?.length) {
      await this.imageService.assignImagesToProduct(
        saved.id,
        createProductDto.img,
      );
      return this.findOne(saved.id);
    }

    return this.findOne(saved.id);
  }

  async createDraft() {
    const temporarySlug = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const product = this.productRepository.create({
      name: this.DRAFT_PRODUCT_NAME,
      slug: temporarySlug,
      description: '',
      price: 0,
      salePrice: null,
      summary: null,
      categoryId: null,
      thumbnailUrl: null,
      isDraft: true,
    });

    const saved = await this.productRepository.save(product);
    return { id: saved.id };
  }

  async findAll(
    categoryId?: number,
    offset = 0,
    limit = 20,
    includeDraft = false,
    keyword?: string,
  ) {
    const baseWhere: { categoryId?: number; isDraft?: boolean } = {};
    if (categoryId !== undefined) {
      baseWhere.categoryId = categoryId;
    }
    if (!includeDraft) {
      baseWhere.isDraft = false;
    }
    const safeOffset = Math.max(offset, 0);
    const safeLimit = Math.max(limit, 1);

    const where = keyword
      ? [
        { ...baseWhere, name: Like(`%${keyword}%`) },
        { ...baseWhere, description: Like(`%${keyword}%`) },
        { ...baseWhere, summary: Like(`%${keyword}%`) },
      ]
      : baseWhere;

    const [items, totalItems] = await this.productRepository.findAndCount({
      where,
      order: {
        id: 'DESC',
      },
      skip: safeOffset,
      take: safeLimit,
    });

    const page = Math.floor(safeOffset / safeLimit) + 1;
    const totalPages = totalItems > 0 ? Math.ceil(totalItems / safeLimit) : 0;

    return {
      items: items.map((item) => this.applyThumbnailFromImages(item)),
      pagination: {
        page,
        totalPages,
        pageSize: safeLimit,
        totalItems,
      },
    };
  }

  async findPopular(limit = 8) {
    const products = await this.productRepository.find({
      where: {
        isDraft: false,
        pin: true,
      },
      order: {
        id: 'DESC',
      },
      take: Math.max(limit, 1),
    });

    return products.map((product) => ({
      id: product.id,
      name: product.name,
      price: product.price,
      salePrice: product.salePrice,
      thumbnailUrl: this.resolveThumbnailUrl(product),
    }));
  }

  async findOne(id: number, includeDraft = false) {
    const product = await this.findProductEntity(id, includeDraft);
    return this.applyThumbnailFromImages(product);
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    const product = await this.findProductEntity(id, true);
    const currentName = product.name;
    const nextName = updateProductDto.name?.trim();
    if (updateProductDto.name !== undefined) {
      product.name = nextName ?? updateProductDto.name;
    }
    if (updateProductDto.description !== undefined) {
      product.description = updateProductDto.description;
    }
    if (updateProductDto.price !== undefined) {
      product.price = updateProductDto.price;
    }
    if (updateProductDto.salePrice !== undefined) {
      product.salePrice = updateProductDto.salePrice;
    }
    if (updateProductDto.summary !== undefined) {
      product.summary = updateProductDto.summary;
    }
    if (updateProductDto.categoryId !== undefined) {
      if (
        !Number.isInteger(updateProductDto.categoryId) ||
        updateProductDto.categoryId < 1
      ) {
        throw new BadRequestException('category must be a positive integer');
      }

      product.categoryId = updateProductDto.categoryId;
    }

    if (updateProductDto.isDraft !== undefined) {
      product.isDraft = updateProductDto.isDraft;
    }

    if (nextName && nextName !== currentName) {
      product.slug = await this.generateUniqueSlug(nextName, product.id);
    }

    if (updateProductDto.pin !== undefined && updateProductDto.pin !== null) {
      product.pin = updateProductDto.pin;
    }

    const saved = await this.productRepository.save(product);

    if (updateProductDto.img !== undefined) {
      await this.imageService.assignImagesToProduct(id, updateProductDto.img);
      return this.findOne(id, true);
    }

    return this.findOne(saved.id, true);
  }

  async updatePin(id: number) {
    const product = await this.findProductEntity(id, true);
    product.pin = !product.pin;

    const saved = await this.productRepository.save(product);
    return this.findOne(saved.id, true);
  }

  async remove(id: number) {
    await this.imageService.removeByProductId(id);
    const product = await this.findProductEntity(id, true);
    await this.productRepository.remove(product);

    return { success: true, id };
  }

  private async generateUniqueSlug(name: string, excludeProductId?: number) {
    const baseSlug = this.slugify(name);
    let slug = baseSlug;
    let suffix = 1;

    while (await this.slugExists(slug, excludeProductId)) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    return slug;
  }

  private async slugExists(slug: string, excludeProductId?: number) {
    const existingProduct = await this.productRepository.findOne({
      where: { slug },
      select: {
        id: true,
      },
    });

    if (!existingProduct) {
      return false;
    }

    return (
      excludeProductId === undefined || existingProduct.id !== excludeProductId
    );
  }

  private slugify(value: string) {
    const normalized = value
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/-{2,}/g, '-');

    return normalized || 'product';
  }

  private resolveThumbnailUrl(product: Product) {
    const orderedImages = this.getGalleryImages(product.images);
    return product.thumbnailUrl ?? orderedImages[0]?.url ?? null;
  }

  private async findProductEntity(id: number, includeDraft = false) {
    const product = await this.productRepository.findOne({ where: { id } });

    if (!product || (!includeDraft && product.isDraft)) {
      throw new NotFoundException(`Product #${id} not found`);
    }

    return product;
  }

  private applyThumbnailFromImages(product: Product) {
    product.images = this.getGalleryImages(product.images);
    product.thumbnailUrl = this.resolveThumbnailUrl(product);
    return product;
  }

  private getGalleryImages(images: Product['images']) {
    return (images ?? [])
      .filter((image) => image.scope === 'product')
      .slice()
      .sort((left, right) => {
        const leftIndex = left.index ?? Number.MAX_SAFE_INTEGER;
        const rightIndex = right.index ?? Number.MAX_SAFE_INTEGER;

        if (leftIndex === rightIndex) {
          return left.id.localeCompare(right.id);
        }

        return leftIndex - rightIndex;
      });
  }
}
