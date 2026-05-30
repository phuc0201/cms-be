import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { ImageService } from '../image/image.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { Blog } from './entities/blog.entity';

@Injectable()
export class BlogService {
  constructor(
    @InjectRepository(Blog)
    private readonly blogRepository: Repository<Blog>,
    private readonly imageService: ImageService,
  ) {}

  async create(dto: CreateBlogDto) {
    const created = await this.blogRepository.save(
      this.blogRepository.create({
        ...dto,
        thumbnailUrl: null,
        isDraft: false,
      }),
    );

    return { id: created.id };
  }

  async createDraft() {
    const created = await this.blogRepository.save(
      this.blogRepository.create({
        title: 'Untitled Blog Draft',
        content: '',
        thumbnailUrl: null,
        isDraft: true,
      }),
    );

    return { id: created.id };
  }

  findAll(offset = 0, limit = 20, includeDraft = false, keyword?: string) {
    const safeOffset = Math.max(offset, 0);
    const safeLimit = Math.max(limit, 1);
    const baseWhere = includeDraft ? {} : { isDraft: false };

    const where = keyword
      ? [
          { ...baseWhere, title: Like(`%${keyword}%`) },
          { ...baseWhere, content: Like(`%${keyword}%`) },
        ]
      : baseWhere;

    return this.blogRepository
      .findAndCount({
        where,
        order: { createdAt: 'DESC' },
        skip: safeOffset,
        take: safeLimit,
      })
      .then(([items, totalItems]) => {
        const page = Math.floor(safeOffset / safeLimit) + 1;
        const totalPages =
          totalItems > 0 ? Math.ceil(totalItems / safeLimit) : 0;

        return {
          items,
          pagination: {
            page,
            totalPages,
            pageSize: safeLimit,
            totalItems,
          },
        };
      });
  }

  async findOne(id: number, includeDraft = false) {
    const blog = await this.blogRepository.findOne({ where: { id } });
    if (!blog || (!includeDraft && blog.isDraft)) {
      throw new NotFoundException(`Blog #${id} not found`);
    }

    const images = await this.imageService.findByBlogId(id);

    return {
      ...blog,
      images,
    };
  }

  async update(id: number, dto: UpdateBlogDto) {
    const blog = await this.findOne(id, true);
    Object.assign(blog, dto);
    const updated = await this.blogRepository.save(blog);
    return { id: updated.id };
  }

  async updateThumbnail(id: number, url: string) {
    const blog = await this.findOne(id);
    blog.thumbnailUrl = url;
    return this.blogRepository.save(blog);
  }

  async remove(id: number) {
    const blog = await this.findOne(id, true);
    await this.imageService.removeByBlogId(id);
    await this.blogRepository.remove(blog);

    return { success: true, id };
  }
}
