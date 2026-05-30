import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ImageService } from '../image/image.service';
import { BlogService } from './blog.service';
import { Blog } from './entities/blog.entity';

describe('BlogService', () => {
  let service: BlogService;

  const repository = {
    create: jest.fn(),
    save: jest.fn(),
    findAndCount: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  const imageService = {
    findByBlogId: jest.fn(),
    removeByBlogId: jest.fn(),
  };

  beforeEach(async () => {
    Object.values(repository).forEach((fn) => fn.mockReset());
    Object.values(imageService).forEach((fn) => fn.mockReset());

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BlogService,
        {
          provide: getRepositoryToken(Blog),
          useValue: repository,
        },
        {
          provide: ImageService,
          useValue: imageService,
        },
      ],
    }).compile();

    service = module.get<BlogService>(BlogService);
  });

  it('returns paginated blog list payload', async () => {
    repository.findAndCount.mockResolvedValue([[{ id: 1 }, { id: 2 }], 5]);

    const result = await service.findAll(0, 2);

    expect(repository.findAndCount).toHaveBeenCalledWith({
      where: { isDraft: false },
      order: { createdAt: 'DESC' },
      skip: 0,
      take: 2,
    });
    expect(result).toEqual({
      items: [{ id: 1 }, { id: 2 }],
      pagination: {
        page: 1,
        totalPages: 3,
        pageSize: 2,
        totalItems: 5,
      },
    });
  });

  it('throws NotFoundException when blog not found', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('returns blog detail with related images', async () => {
    repository.findOne.mockResolvedValue({
      id: 10,
      title: 'Blog',
      isDraft: false,
    });
    imageService.findByBlogId.mockResolvedValue([
      { id: 'thumb-1', blogId: 10, scope: 'blog-thumb' },
      { id: 'img-1', blogId: 10, scope: 'blog' },
    ]);

    const result = await service.findOne(10);

    expect(imageService.findByBlogId).toHaveBeenCalledWith(10);
    expect(result).toEqual({
      id: 10,
      title: 'Blog',
      isDraft: false,
      images: [
        { id: 'thumb-1', blogId: 10, scope: 'blog-thumb' },
        { id: 'img-1', blogId: 10, scope: 'blog' },
      ],
    });
  });

  it('cleans up blog images before removing a blog', async () => {
    repository.findOne.mockResolvedValue({ id: 1, title: 'Blog' });
    repository.remove.mockResolvedValue({ id: 1 });

    const result = await service.remove(1);

    expect(imageService.removeByBlogId).toHaveBeenCalledWith(1);
    expect(result).toEqual({ success: true, id: 1 });
  });
});
