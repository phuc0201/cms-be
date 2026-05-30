import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ImageService } from '../image/image.service';
import { Product } from './entities/product.entity';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;

  const repository = {
    create: jest.fn(),
    save: jest.fn(),
    findAndCount: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  const imageService = {
    assignImagesToProduct: jest.fn(),
    removeByProductId: jest.fn(),
  };

  beforeEach(async () => {
    Object.values(repository).forEach((fn) => fn.mockReset());
    Object.values(imageService).forEach((fn) => fn.mockReset());

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        {
          provide: getRepositoryToken(Product),
          useValue: repository,
        },
        {
          provide: ImageService,
          useValue: imageService,
        },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
  });

  it('creates product with nullable media defaults', async () => {
    let storedProduct = {
      id: 1,
      name: 'Phone X',
      slug: 'phone-x',
      description: 'Smartphone',
      price: 1000,
      salePrice: null,
      summary: null,
      categoryId: 10,
      thumbnailUrl: null,
      images: [],
    };

    repository.create.mockImplementation((value) => value);
    repository.save.mockImplementation(async (value) => {
      storedProduct = { ...storedProduct, ...value };
      return storedProduct;
    });
    repository.findOne.mockImplementation(async ({ where }) => {
      if ('slug' in where) {
        return null;
      }

      if (where.id === 1) {
        return storedProduct;
      }

      return null;
    });

    const result = await service.create({
      name: 'Phone X',
      description: 'Smartphone',
      price: 1000,
      categoryId: 10,
    } as any);

    expect(repository.create).toHaveBeenCalledWith({
      name: 'Phone X',
      slug: 'phone-x',
      description: 'Smartphone',
      price: 1000,
      thumbnailUrl: null,
      salePrice: null,
      summary: null,
      categoryId: 10,
    });
    expect(result).toEqual(
      expect.objectContaining({ id: 1, slug: 'phone-x', thumbnailUrl: null }),
    );
  });

  it('creates product with suffixed slug when generated slug already exists', async () => {
    let storedProduct = {
      id: 1,
      name: 'Phone X',
      slug: 'phone-x-1',
      description: 'Smartphone',
      price: 1000,
      salePrice: null,
      summary: null,
      categoryId: 10,
      thumbnailUrl: null,
      images: [],
    };

    repository.create.mockImplementation((value) => value);
    repository.save.mockImplementation(async (value) => {
      storedProduct = { ...storedProduct, ...value };
      return storedProduct;
    });
    repository.findOne.mockImplementation(async ({ where }) => {
      if ('slug' in where) {
        return where.slug === 'phone-x' ? { id: 9, slug: 'phone-x' } : null;
      }

      if (where.id === 1) {
        return storedProduct;
      }

      return null;
    });

    const result = await service.create({
      name: 'Phone X',
      description: 'Smartphone',
      price: 1000,
      categoryId: 10,
    } as any);

    expect(result.slug).toBe('phone-x-1');
  });

  it('filters list by category when provided', async () => {
    repository.findAndCount.mockResolvedValue([
      [{ id: 1, categoryId: 10, images: [] }],
      11,
    ]);

    const result = await service.findAll(10);

    expect(repository.findAndCount).toHaveBeenCalledWith({
      where: { categoryId: 10, isDraft: false },
      order: { id: 'DESC' },
      skip: 0,
      take: 20,
    });
    expect(result.pagination).toEqual({
      page: 1,
      totalPages: 1,
      pageSize: 20,
      totalItems: 11,
    });
    expect(result.items[0]).toEqual(
      expect.objectContaining({ id: 1, thumbnailUrl: null }),
    );
  });

  it('returns all products when category is not provided', async () => {
    repository.findAndCount.mockResolvedValue([
      [
        { id: 1, images: [] },
        { id: 2, images: [] },
      ],
      2,
    ]);

    const result = await service.findAll();

    expect(repository.findAndCount).toHaveBeenCalledWith({
      where: { isDraft: false },
      order: { id: 'DESC' },
      skip: 0,
      take: 20,
    });
    expect(result.items).toHaveLength(2);
    expect(result.items[0]).toEqual(
      expect.objectContaining({ id: 1, thumbnailUrl: null }),
    );
  });

  it('uses stored thumbnailUrl and hides prod-thumb from product images', async () => {
    repository.findOne.mockResolvedValue({
      id: 1,
      name: 'Phone X',
      thumbnailUrl: '/public/prod-thumb/1/thumb',
      isDraft: false,
      images: [
        {
          id: 'thumb',
          scope: 'prod-thumb',
          url: '/public/prod-thumb/1/thumb',
          index: 1,
        },
        {
          id: 'gallery',
          scope: 'product',
          url: '/public/products/1/gallery',
          index: 2,
        },
      ],
    });

    const result = await service.findOne(1);

    expect(result.thumbnailUrl).toBe('/public/prod-thumb/1/thumb');
    expect(result.images).toEqual([
      expect.objectContaining({ id: 'gallery', scope: 'product' }),
    ]);
  });

  it('falls back to the first product gallery image when thumbnailUrl is empty', async () => {
    repository.findOne.mockResolvedValue({
      id: 1,
      name: 'Phone X',
      thumbnailUrl: null,
      isDraft: false,
      images: [
        {
          id: 'second',
          scope: 'product',
          url: '/public/products/1/second',
          index: 2,
        },
        {
          id: 'first',
          scope: 'product',
          url: '/public/products/1/first',
          index: 1,
        },
        {
          id: 'description',
          scope: 'prod-desc',
          url: '/public/prod-desc/1/description',
          index: 1,
        },
      ],
    });

    const result = await service.findOne(1);

    expect(result.thumbnailUrl).toBe('/public/products/1/first');
    expect(result.images).toEqual([
      expect.objectContaining({ id: 'first' }),
      expect.objectContaining({ id: 'second' }),
    ]);
  });

  it('throws NotFoundException when product does not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('updates existing product', async () => {
    let storedProduct = {
      id: 1,
      name: 'Old Name',
      slug: 'old-name',
      description: 'Old',
      price: 100,
      salePrice: null,
      summary: null,
      categoryId: 10,
      thumbnailUrl: null,
      images: [],
    };

    repository.save.mockImplementation(async (value) => {
      storedProduct = { ...storedProduct, ...value };
      return storedProduct;
    });
    repository.findOne.mockImplementation(async ({ where }) => {
      if ('slug' in where) {
        return where.slug === 'new-name' ? null : null;
      }

      if (where.id === 1) {
        return storedProduct;
      }

      return null;
    });

    const result = await service.update(1, { name: 'New Name' } as any);

    expect(result).toEqual(
      expect.objectContaining({ name: 'New Name', slug: 'new-name' }),
    );
  });

  it('keeps slug when name is not updated', async () => {
    let storedProduct = {
      id: 1,
      name: 'Old Name',
      slug: 'old-name',
      description: 'Old',
      price: 100,
      salePrice: null,
      summary: null,
      categoryId: 10,
      thumbnailUrl: null,
      images: [],
    };

    repository.save.mockImplementation(async (value) => {
      storedProduct = { ...storedProduct, ...value };
      return storedProduct;
    });
    repository.findOne.mockImplementation(async ({ where }) => {
      if ('slug' in where) {
        return null;
      }

      if (where.id === 1) {
        return storedProduct;
      }

      return null;
    });

    const result = await service.update(1, { summary: 'Fresh summary' } as any);

    expect(result).toEqual(
      expect.objectContaining({ slug: 'old-name', summary: 'Fresh summary' }),
    );
  });

  it('rejects invalid category updates', async () => {
    repository.findOne.mockResolvedValue({
      id: 1,
      name: 'Old Name',
      slug: 'old-name',
      description: 'Old',
      price: 100,
      salePrice: null,
      summary: null,
      categoryId: 10,
      thumbnailUrl: null,
      images: [],
    });

    await expect(service.update(1, { categoryId: 0 } as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('removes existing product and returns success payload', async () => {
    repository.findOne.mockResolvedValue({
      id: 1,
      name: 'Phone X',
      slug: 'phone-x',
      description: 'Smartphone',
      price: 1000,
      thumbnailUrl: null,
      images: [],
    });
    repository.remove.mockResolvedValue({ id: 1 });

    const result = await service.remove(1);

    expect(imageService.removeByProductId).toHaveBeenCalledWith(1);
    expect(result).toEqual({ success: true, id: 1 });
  });
});
