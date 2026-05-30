import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UploadedFiles,
  UseGuards,
} from '@nestjs/common';
import * as fs from 'fs';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  resolveBlogUploadDestination,
  resolveManuProcessUploadDestination,
  resolvePolicyUploadDestination,
  resolveProductDescriptionUploadDestination,
  resolveProductThumbnailUploadDestination,
  resolveProductUploadDestination,
  resolveSiteConfigUploadDestination,
} from '../upload/upload.config';
import { UseUploads } from '../upload/upload.interceptor';
import { DeleteImagesDto } from './dto/delete-images.dto';
import { UploadImagesDto } from './dto/upload-images.dto';
import { ImageService } from './image.service';

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class ImageController {
  constructor(private readonly imageService: ImageService) {}

  @Get('uploads')
  findAll(
    @Query('type')
    type?:
      | 'product'
      | 'prod-thumb'
      | 'prod-desc'
      | 'site-config'
      | 'blog'
      | 'blog-thumb'
      | 'manu-process'
      | 'policy',
    @Query('ownerId') ownerId?: string,
  ) {
    return this.imageService.findAll(type, ownerId);
  }

  /**
   * Upload multiple images to /public
   * @param files - Array of files with key 'files'
   * @returns Array of uploaded file info with id and url
   */
  @Post('uploads')
  @UseUploads(
    'files',
    20,
    (req) => {
      const type = req.body?.type;
      const ownerId = req.body?.ownerId;

      if (!type) {
        throw new BadRequestException('type is required');
      }

      if (type === 'product') {
        if (!ownerId) {
          throw new BadRequestException(
            'ownerId is required for product uploads',
          );
        }
        return resolveProductUploadDestination(ownerId);
      }

      if (type === 'prod-thumb') {
        if (!ownerId) {
          throw new BadRequestException(
            'ownerId is required for prod-thumb uploads',
          );
        }
        return resolveProductThumbnailUploadDestination(ownerId);
      }

      if (type === 'prod-desc') {
        if (!ownerId) {
          throw new BadRequestException(
            'ownerId is required for prod-desc uploads',
          );
        }
        return resolveProductDescriptionUploadDestination(ownerId);
      }

      if (type === 'site-config') {
        if (!ownerId) {
          throw new BadRequestException(
            'ownerId is required for site-config uploads',
          );
        }
        return resolveSiteConfigUploadDestination(ownerId);
      }

      if (type === 'blog' || type === 'blog-thumb') {
        if (!ownerId) {
          throw new BadRequestException(
            'ownerId is required for blog/blog-thumb uploads',
          );
        }
        return resolveBlogUploadDestination(ownerId);
      }

      if (type === 'manu-process') {
        if (!ownerId) {
          throw new BadRequestException(
            'ownerId is required for manu-process uploads',
          );
        }
        return resolveManuProcessUploadDestination(ownerId);
      }

      if (type === 'policy') {
        if (!ownerId) {
          throw new BadRequestException(
            'ownerId is required for policy uploads',
          );
        }
        return resolvePolicyUploadDestination(ownerId);
      }

      throw new BadRequestException(
        'Invalid type. Allowed: product, prod-thumb, prod-desc, site-config, blog, blog-thumb, manu-process, policy',
      );
    },
    {
      allowedExtensions: ['png', 'jpg', 'jpeg', 'gif', 'webp'],
    },
  )
  async uploadImages(
    @Body() uploadDto: UploadImagesDto,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files uploaded');
    }

    if (!uploadDto?.type) {
      cleanupUploadedFiles(files);
      throw new BadRequestException('type is required');
    }

    if (!uploadDto.ownerId) {
      cleanupUploadedFiles(files);
      throw new BadRequestException(
        `ownerId is required for ${uploadDto.type} uploads`,
      );
    }

    try {
      return await this.imageService.createUploadImages(
        files,
        uploadDto.type,
        uploadDto.ownerId,
      );
    } catch (error) {
      cleanupUploadedFiles(files);
      throw error;
    }
  }

  /**
   * Delete multiple images by ids
   * @param deleteDto - Object containing array of file ids to delete
   * @returns Object with success and failed deletion results
   */
  @Delete('uploads')
  async deleteImages(@Body() deleteDto: DeleteImagesDto) {
    return this.imageService.deleteByIds(deleteDto.ids);
  }

  @Delete('uploads/:id')
  deleteImage(@Param('id') id: string) {
    return this.imageService.deleteById(id);
  }
}

function cleanupUploadedFiles(files: Express.Multer.File[]) {
  for (const file of files) {
    if (file?.path && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
  }
}
