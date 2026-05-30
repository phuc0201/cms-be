import { UseInterceptors, applyDecorators } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  FileValidationOptions,
  UploadDestinationPolicy,
  multerConfig,
} from './upload.config';

export function UseUpload(
  fieldName = 'file',
  destination: UploadDestinationPolicy = './public/uploads',
  validationOptions?: FileValidationOptions,
) {
  return applyDecorators(
    UseInterceptors(
      FileInterceptor(fieldName, multerConfig(destination, validationOptions)),
    ),
  );
}

export function UseUploads(
  fieldName = 'files',
  maxCount = 10,
  destination: UploadDestinationPolicy = './public/uploads',
  validationOptions?: FileValidationOptions,
) {
  return applyDecorators(
    UseInterceptors(
      FilesInterceptor(
        fieldName,
        maxCount,
        multerConfig(destination, validationOptions),
      ),
    ),
  );
}
