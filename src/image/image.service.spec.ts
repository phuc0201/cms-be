import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Blog } from '../blog/entities/blog.entity';
import { Policy } from '../policy/entities/policy.entity';
import { Product } from '../product/entities/product.entity';
import { SiteConfig } from '../site-config/entities/site-config.entity';
import { UploadService } from '../upload/upload.service';
import { Image } from './entities/image.entity';
import { ImageService } from './image.service';

describe('ImageService', () => {
  let service: ImageService;

  const imageRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
    update: jest.fn(),
  };

  const productRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
  };

  const blogRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
  };

  const policyRepository = {
    findOne: jest.fn(),
  };

  const siteConfigRepository = {
    findOne: jest.fn(),
  };

  const uploadService = {
    deleteFile: jest.fn(),
  };

  beforeEach(async () => {
    Object.values(imageRepository).forEach((fn) => fn.mockReset());
    Object.values(productRepository).forEach((fn) => fn.mockReset());
    Object.values(blogRepository).forEach((fn) => fn.mockReset());
    Object.values(policyRepository).forEach((fn) => fn.mockReset());
    Object.values(siteConfigRepository).forEach((fn) => fn.mockReset());
    Object.values(uploadService).forEach((fn) => fn.mockReset());

    productRepository.findOne.mockResolvedValue(null);
    blogRepository.findOne.mockResolvedValue(null);
    policyRepository.findOne.mockResolvedValue(null);
    siteConfigRepository.findOne.mockResolvedValue(null);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ImageService,
        { provide: getRepositoryToken(Image), useValue: imageRepository },
        { provide: getRepositoryToken(Product), useValue: productRepository },
        { provide: getRepositoryToken(Blog), useValue: blogRepository },
        { provide: getRepositoryToken(Policy), useValue: policyRepository },
        {
          provide: getRepositoryToken(SiteConfig),
          useValue: siteConfigRepository,
        },
        { provide: UploadService, useValue: uploadService },
      ],
    }).compile();

    service = module.get<ImageService>(ImageService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates product images with sequential indexes after existing images', async () => {
    const files = [
      { filename: 'image-1.png', path: './public/products/42/image-1.png' },
      { filename: 'image-2.png', path: './public/products/42/image-2.png' },
    ] as Express.Multer.File[];

    const createdImages = [
      {
        id: 'image-1',
        url: '/public/products/42/image-1',
        filePath: './public/products/42/image-1.png',
        scope: 'product',
        productId: 42,
        index: 4,
        deleted: false,
        active: true,
      },
      {
        id: 'image-2',
        url: '/public/products/42/image-2',
        filePath: './public/products/42/image-2.png',
        scope: 'product',
        productId: 42,
        index: 5,
        deleted: false,
        active: true,
      },
    ];

    imageRepository.find.mockResolvedValue([{ index: 3 }, { index: null }]);
    imageRepository.create
      .mockReturnValueOnce(createdImages[0])
      .mockReturnValueOnce(createdImages[1]);
    imageRepository.save.mockResolvedValue(createdImages);

    const result = await service.createProductImages(42, files);

    expect(imageRepository.find).toHaveBeenCalledWith({
      where: { productId: 42, scope: 'product' },
      select: { index: true },
      order: { index: 'DESC' },
    });
    expect(imageRepository.create).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        id: 'image-1',
        productId: 42,
        index: 4,
        scope: 'product',
        url: '/public/products/42/image-1',
      }),
    );
    expect(imageRepository.create).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        id: 'image-2',
        productId: 42,
        index: 5,
        scope: 'product',
        url: '/public/products/42/image-2',
      }),
    );
    expect(result).toEqual(createdImages);
  });

  it('creates owner-bound product upload images with the uploaded filename id', async () => {
    const createdImage = {
      id: 'upload-image-id',
      url: '/public/products/42/upload-image-id',
      filePath: './public/products/42/upload-image-id',
      scope: 'product',
      deleted: false,
      active: true,
      alt: null,
      index: 1,
      productId: 42,
      siteConfigId: null,
      blogId: null,
    };

    productRepository.findOne
      .mockResolvedValueOnce({ id: 42 })
      .mockResolvedValueOnce(null);
    imageRepository.find.mockResolvedValue([]);
    imageRepository.create.mockReturnValue(createdImage);
    imageRepository.save.mockResolvedValue([createdImage]);

    const result = await service.createUploadImages(
      [
        {
          filename: 'upload-image-id',
          path: './public/products/42/upload-image-id',
        } as Express.Multer.File,
      ],
      'product',
      '42',
    );

    expect(imageRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'upload-image-id',
        url: '/public/products/42/upload-image-id',
        filePath: './public/products/42/upload-image-id',
        productId: 42,
        scope: 'product',
      }),
    );
    expect(result).toEqual([createdImage]);
  });

  it('creates prod-desc upload images under the product owner with prod-desc scope', async () => {
    const createdImage = {
      id: 'prod-desc-image-id',
      url: '/public/prod-desc/42/prod-desc-image-id',
      filePath: './public/prod-desc/42/prod-desc-image-id',
      scope: 'prod-desc',
      deleted: false,
      active: true,
      alt: null,
      index: 1,
      productId: 42,
      siteConfigId: null,
      blogId: null,
      policyId: null,
    };

    productRepository.findOne.mockResolvedValue({ id: 42 });
    imageRepository.find.mockResolvedValue([]);
    imageRepository.create.mockReturnValue(createdImage);
    imageRepository.save.mockResolvedValue([createdImage]);

    const result = await service.createUploadImages(
      [
        {
          filename: 'prod-desc-image-id',
          path: './public/prod-desc/42/prod-desc-image-id',
        } as Express.Multer.File,
      ],
      'prod-desc',
      '42',
    );

    expect(imageRepository.find).toHaveBeenCalledWith({
      where: { scope: 'prod-desc', productId: 42 },
      select: { index: true },
      order: { index: 'DESC' },
    });
    expect(imageRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'prod-desc-image-id',
        url: '/public/prod-desc/42/prod-desc-image-id',
        filePath: './public/prod-desc/42/prod-desc-image-id',
        productId: 42,
        scope: 'prod-desc',
      }),
    );
    expect(result).toEqual([createdImage]);
  });

  it('creates prod-thumb upload images and updates the product thumbnail', async () => {
    const createdImage = {
      id: 'prod-thumb-image-id',
      url: '/public/prod-thumb/42/prod-thumb-image-id',
      filePath: './public/prod-thumb/42/prod-thumb-image-id',
      scope: 'prod-thumb',
      deleted: false,
      active: true,
      alt: null,
      index: 1,
      productId: 42,
      siteConfigId: null,
      blogId: null,
      policyId: null,
    };
    const oldThumbnail = {
      id: 'old-prod-thumb-image-id',
      filePath: './public/prod-thumb/42/old-prod-thumb-image-id',
      scope: 'prod-thumb',
      productId: 42,
    };
    const product = { id: 42, thumbnailUrl: null };

    productRepository.findOne.mockResolvedValue(product);
    imageRepository.find
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([oldThumbnail, createdImage]);
    imageRepository.create.mockReturnValue(createdImage);
    imageRepository.save.mockResolvedValue([createdImage]);
    imageRepository.remove.mockResolvedValue([oldThumbnail]);
    productRepository.save.mockResolvedValue({
      ...product,
      thumbnailUrl: createdImage.url,
    });

    const result = await service.createUploadImages(
      [
        {
          filename: 'prod-thumb-image-id',
          path: './public/prod-thumb/42/prod-thumb-image-id',
        } as Express.Multer.File,
      ],
      'prod-thumb',
      '42',
    );

    expect(imageRepository.find).toHaveBeenNthCalledWith(1, {
      where: { scope: 'prod-thumb', productId: 42 },
      select: { index: true },
      order: { index: 'DESC' },
    });
    expect(imageRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'prod-thumb-image-id',
        url: '/public/prod-thumb/42/prod-thumb-image-id',
        filePath: './public/prod-thumb/42/prod-thumb-image-id',
        productId: 42,
        scope: 'prod-thumb',
      }),
    );
    expect(imageRepository.remove).toHaveBeenCalledWith([oldThumbnail]);
    expect(productRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 42,
        thumbnailUrl: '/public/prod-thumb/42/prod-thumb-image-id',
      }),
    );
    expect(result).toEqual([createdImage]);
  });

  it('creates policy upload images bound to the policy owner', async () => {
    const createdImage = {
      id: 'policy-image-id',
      url: '/public/policies/7/policy-image-id',
      filePath: './public/policies/7/policy-image-id',
      scope: 'policy',
      deleted: false,
      active: true,
      alt: null,
      index: 1,
      productId: null,
      siteConfigId: null,
      blogId: null,
      policyId: 7,
    };

    policyRepository.findOne.mockResolvedValue({ id: 7 });
    imageRepository.find.mockResolvedValue([]);
    imageRepository.create.mockReturnValue(createdImage);
    imageRepository.save.mockResolvedValue([createdImage]);

    const result = await service.createUploadImages(
      [
        {
          filename: 'policy-image-id',
          path: './public/policies/7/policy-image-id',
        } as Express.Multer.File,
      ],
      'policy',
      '7',
    );

    expect(imageRepository.find).toHaveBeenCalledWith({
      where: { scope: 'policy', policyId: 7 },
      select: { index: true },
      order: { index: 'DESC' },
    });
    expect(imageRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'policy-image-id',
        url: '/public/policies/7/policy-image-id',
        filePath: './public/policies/7/policy-image-id',
        policyId: 7,
        scope: 'policy',
      }),
    );
    expect(result).toEqual([createdImage]);
  });

  it('rejects policy uploads when the owner policy does not exist', async () => {
    policyRepository.findOne.mockResolvedValue(null);

    await expect(
      service.createUploadImages(
        [
          {
            filename: 'policy-image-id',
            path: './public/policies/7/policy-image-id',
          } as Express.Multer.File,
        ],
        'policy',
        '7',
      ),
    ).rejects.toThrow(NotFoundException);
  });

  it('syncs blog thumbnail after deleting a single blog-thumb image', async () => {
    const image = {
      id: 'blog-image-1',
      filePath: '',
      blogId: 5,
      scope: 'blog-thumb',
    };
    const blog = { id: 5, thumbnailUrl: null };

    imageRepository.findOne
      .mockResolvedValueOnce(image)
      .mockResolvedValueOnce(null);
    imageRepository.remove.mockResolvedValue(image);
    blogRepository.findOne.mockResolvedValue(blog);
    blogRepository.save.mockResolvedValue(blog);
    uploadService.deleteFile.mockImplementation(() => undefined);

    const result = await service.deleteById('blog-image-1');

    expect(result).toEqual({ success: true, id: 'blog-image-1' });
    expect(blogRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ id: 5, thumbnailUrl: null }),
    );
  });

  it('syncs product thumbnail after deleting a prod-thumb image', async () => {
    const image = {
      id: 'prod-thumb-image-1',
      filePath: '',
      productId: 42,
      blogId: null,
      scope: 'prod-thumb',
    };
    const product = { id: 42, thumbnailUrl: '/public/prod-thumb/42/image-1' };

    imageRepository.findOne
      .mockResolvedValueOnce(image)
      .mockResolvedValueOnce(null);
    imageRepository.remove.mockResolvedValue(image);
    productRepository.findOne.mockResolvedValue(product);
    productRepository.save.mockResolvedValue({
      ...product,
      thumbnailUrl: null,
    });

    const result = await service.deleteById('prod-thumb-image-1');

    expect(result).toEqual({ success: true, id: 'prod-thumb-image-1' });
    expect(productRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ id: 42, thumbnailUrl: null }),
    );
  });

  it('sets blog thumbnailUrl directly when uploading blog-thumb images', async () => {
    const createdImage = {
      id: 'blog-thumb-image-id',
      url: '/public/blogs/5/blog-thumb-image-id',
      filePath: './public/blogs/5/blog-thumb-image-id',
      scope: 'blog-thumb',
      deleted: false,
      active: true,
      alt: null,
      index: 1,
      productId: null,
      siteConfigId: null,
      blogId: 5,
      policyId: null,
    };
    const blog = { id: 5, thumbnailUrl: null };

    blogRepository.findOne
      .mockResolvedValueOnce({ id: 5 })
      .mockResolvedValueOnce(blog);
    imageRepository.find.mockResolvedValue([]);
    imageRepository.create.mockReturnValue(createdImage);
    imageRepository.save.mockResolvedValue([createdImage]);
    blogRepository.save.mockResolvedValue({
      ...blog,
      thumbnailUrl: createdImage.url,
    });

    const result = await service.createUploadImages(
      [
        {
          filename: 'blog-thumb-image-id',
          path: './public/blogs/5/blog-thumb-image-id',
        } as Express.Multer.File,
      ],
      'blog-thumb',
      '5',
    );

    expect(result).toEqual([createdImage]);
    expect(blogRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 5,
        thumbnailUrl: '/public/blogs/5/blog-thumb-image-id',
      }),
    );
  });

  it('removes older blog-thumb images when uploading a new blog-thumb image', async () => {
    const createdImage = {
      id: 'blog-thumb-image-new',
      url: '/public/blogs/5/blog-thumb-image-new',
      filePath: './public/blogs/5/blog-thumb-image-new',
      scope: 'blog-thumb',
      deleted: false,
      active: true,
      alt: null,
      index: 2,
      productId: null,
      siteConfigId: null,
      blogId: 5,
      policyId: null,
    };
    const oldImage = {
      id: 'blog-thumb-image-old',
      url: '/public/blogs/5/blog-thumb-image-old',
      filePath: './public/blogs/5/blog-thumb-image-old',
      scope: 'blog-thumb',
      blogId: 5,
    };
    const blog = { id: 5, thumbnailUrl: null };

    blogRepository.findOne
      .mockResolvedValueOnce({ id: 5 })
      .mockResolvedValueOnce(blog);
    imageRepository.find
      .mockResolvedValueOnce([{ index: 1 }])
      .mockResolvedValueOnce([oldImage, createdImage]);
    imageRepository.create.mockReturnValue(createdImage);
    imageRepository.save.mockResolvedValue([createdImage]);
    imageRepository.remove.mockResolvedValue([oldImage]);
    blogRepository.save.mockResolvedValue({
      ...blog,
      thumbnailUrl: createdImage.url,
    });

    const result = await service.createUploadImages(
      [
        {
          filename: 'blog-thumb-image-new',
          path: './public/blogs/5/blog-thumb-image-new',
        } as Express.Multer.File,
      ],
      'blog-thumb',
      '5',
    );

    expect(imageRepository.remove).toHaveBeenCalledWith([oldImage]);
    expect(blogRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 5,
        thumbnailUrl: '/public/blogs/5/blog-thumb-image-new',
      }),
    );
    expect(result).toEqual([createdImage]);
  });

  it('reorders product images and returns them sorted by index', async () => {
    const existingImages = [
      { id: 'image-1', productId: 42, index: 1 },
      { id: 'image-2', productId: 42, index: 2 },
    ];
    const reorderedImages = [
      { id: 'image-1', productId: 42, index: 1 },
      { id: 'image-2', productId: 42, index: 2 },
    ];

    imageRepository.find
      .mockResolvedValueOnce(existingImages)
      .mockResolvedValueOnce(reorderedImages);
    imageRepository.save.mockResolvedValue(existingImages);

    const result = await service.updateProductImageIndexes(42, [
      { id: 'image-1', index: 1 },
      { id: 'image-2', index: 2 },
    ]);

    expect(imageRepository.find).toHaveBeenNthCalledWith(1, {
      where: { productId: 42, scope: 'product' },
      order: { index: 'ASC', id: 'DESC' },
    });
    expect(imageRepository.find).toHaveBeenNthCalledWith(2, {
      where: { productId: 42, scope: 'product' },
      order: { index: 'ASC', id: 'DESC' },
    });
    expect(result).toEqual(reorderedImages);
  });

  it('rejects product image reorder with negative indexes', async () => {
    await expect(
      service.updateProductImageIndexes(42, [{ id: 'image-1', index: -1 }]),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects product image reorder with duplicate indexes', async () => {
    await expect(
      service.updateProductImageIndexes(42, [
        { id: 'image-1', index: 1 },
        { id: 'image-2', index: 1 },
      ]),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects product image reorder when payload is missing product images', async () => {
    imageRepository.find.mockResolvedValue([
      { id: 'image-1', productId: 42, index: 1 },
      { id: 'image-2', productId: 42, index: 2 },
    ]);

    await expect(
      service.updateProductImageIndexes(42, [{ id: 'image-1', index: 1 }]),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects product image reorder when an image does not belong to the product', async () => {
    imageRepository.find.mockResolvedValue([
      { id: 'image-1', productId: 42, index: 1 },
    ]);

    await expect(
      service.updateProductImageIndexes(42, [{ id: 'image-2', index: 1 }]),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws when reordering images for a product without images', async () => {
    imageRepository.find.mockResolvedValue([]);

    await expect(
      service.updateProductImageIndexes(42, [{ id: 'image-1', index: 1 }]),
    ).rejects.toThrow(NotFoundException);
  });
});
