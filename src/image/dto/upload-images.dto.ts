import { IsIn, IsOptional, IsString } from 'class-validator';

export class UploadImagesDto {
  @IsIn([
    'product',
    'prod-thumb',
    'prod-desc',
    'site-config',
    'blog',
    'blog-thumb',
    'manu-process',
    'policy',
  ])
  type:
    | 'product'
    | 'prod-thumb'
    | 'prod-desc'
    | 'site-config'
    | 'blog'
    | 'blog-thumb'
    | 'manu-process'
    | 'policy';

  @IsOptional()
  @IsString()
  ownerId?: string;
}
