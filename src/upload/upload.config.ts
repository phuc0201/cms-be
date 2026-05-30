import { BadRequestException } from '@nestjs/common';
import type { Request } from 'express';
import * as fs from 'fs';
import { diskStorage } from 'multer';
import { v4 as uuidv4 } from 'uuid';

export type UploadDestinationResolver = (
  req: Request,
  file: Express.Multer.File,
) => string;

export type UploadDestinationPolicy = string | UploadDestinationResolver;

export interface FileValidationOptions {
  maxSize?: number; // in bytes
  allowedMimes?: string[];
  allowedExtensions?: string[];
}

const SAFE_SEGMENT_PATTERN = /^[a-zA-Z0-9_-]+$/;

export function resolveProductUploadDestination(productId: string): string {
  const safeProductId = normalizeUploadSegment(productId, 'product id');

  return `./public/products/${safeProductId}`;
}

export function resolveProductDescriptionUploadDestination(
  productId: string,
): string {
  const safeProductId = normalizeUploadSegment(productId, 'product id');

  return `./public/prod-desc/${safeProductId}`;
}

export function resolveProductThumbnailUploadDestination(
  productId: string,
): string {
  const safeProductId = normalizeUploadSegment(productId, 'product id');

  return `./public/prod-thumb/${safeProductId}`;
}

export function resolveSiteConfigUploadDestination(
  siteConfigId: string,
): string {
  const safeSiteConfigId = normalizeUploadSegment(
    siteConfigId,
    'site-config id',
  );

  return `./public/site-config/${safeSiteConfigId}`;
}

export function resolveManuProcessUploadDestination(processId: string): string {
  const safeProcessId = normalizeUploadSegment(processId, 'manu-process id');

  return `./public/manu-process/${safeProcessId}`;
}

export function resolveBlogUploadDestination(blogId: string): string {
  const safeBlogId = normalizeUploadSegment(blogId, 'blog id');

  return `./public/blogs/${safeBlogId}`;
}

export function resolvePolicyUploadDestination(policyId: string): string {
  const safePolicyId = normalizeUploadSegment(policyId, 'policy id');

  return `./public/policies/${safePolicyId}`;
}

export function resolveUploadDestination(
  destination: UploadDestinationPolicy,
  req: Request,
  file: Express.Multer.File,
): string {
  return typeof destination === 'function'
    ? destination(req, file)
    : destination;
}

export const ensureUploadPath = (uploadPath: string) => {
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }
};

export function multerConfig(
  destination: UploadDestinationPolicy,
  validationOptions?: FileValidationOptions,
) {
  return {
    storage: diskStorage({
      destination: (req, file, cb) => {
        try {
          const resolvedDestination = resolveUploadDestination(
            destination,
            req,
            file,
          );

          ensureUploadPath(resolvedDestination);
          cb(null, resolvedDestination);
        } catch (error) {
          cb(error as Error, '');
        }
      },
      filename: (req, file, cb) => {
        const id = uuidv4();
        cb(null, id);
      },
    }),
    fileFilter: (req, file, cb) => {
      validateFile(file, validationOptions, cb);
    },
    limits: {
      fileSize: validationOptions?.maxSize || 10 * 1024 * 1024, // 10MB default
    },
  };
}

function validateFile(
  file: Express.Multer.File,
  options?: FileValidationOptions,
  cb?: any,
) {
  if (!file) return cb(new BadRequestException('No file provided'));

  // Validate MIME type
  if (options?.allowedMimes && !options.allowedMimes.includes(file.mimetype)) {
    return cb(
      new BadRequestException(
        `Invalid file type. Allowed: ${options.allowedMimes.join(', ')}`,
      ),
    );
  }

  // Validate extension
  if (options?.allowedExtensions) {
    const ext = getExtension(file.originalname).substring(1);
    if (!options.allowedExtensions.includes(ext)) {
      return cb(
        new BadRequestException(
          `Invalid extension. Allowed: ${options.allowedExtensions.join(', ')}`,
        ),
      );
    }
  }

  cb(null, true);
}

function getExtension(filename: string): string {
  const extensionIndex = filename.lastIndexOf('.');

  if (extensionIndex === -1) {
    return '';
  }

  return filename.substring(extensionIndex);
}

function normalizeUploadSegment(value: string, label: string): string {
  const normalizedValue = value.trim();

  if (!SAFE_SEGMENT_PATTERN.test(normalizedValue)) {
    throw new BadRequestException(`Invalid ${label}`);
  }

  return normalizedValue;
}
