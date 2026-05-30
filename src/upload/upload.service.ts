import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import { parse } from 'path';

export function normalizeUploadPath(file: Express.Multer.File): string {
  const normalizedPath = file.path.replace(/\\/g, '/');
  const publicPathMatch = normalizedPath.match(/(?:^|.*\/)public\/(.+)$/);

  let urlPath = '';
  if (publicPathMatch?.[1]) {
    urlPath = `/public/${publicPathMatch[1]}`;
  } else {
    urlPath = normalizedPath.replace(/^\.\//, '');
    urlPath = urlPath.startsWith('/') ? urlPath : `/${urlPath}`;
  }

  // Remove file extension
  return parse(urlPath).dir + '/' + parse(urlPath).name;
}

export function extractUploadId(file: Express.Multer.File): string {
  const filename = file.filename ?? parse(file.path).base;
  return parse(filename).name;
}

@Injectable()
export class UploadService {
  constructor() {}

  normalizeUploadPath(file: Express.Multer.File): string {
    return normalizeUploadPath(file);
  }

  extractUploadId(file: Express.Multer.File): string {
    return extractUploadId(file);
  }

  deleteFile(filePath: string) {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
}
