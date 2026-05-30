import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateImageDto {
  @IsOptional()
  @IsString()
  @MaxLength(36)
  id?: string;

  @IsString()
  url: string;

  @IsString()
  filePath: string;

  @IsOptional()
  @IsString()
  scope?:
    | 'product'
    | 'prod-thumb'
    | 'prod-desc'
    | 'site-config'
    | 'blog'
    | 'blog-thumb'
    | 'manu-process'
    | 'policy';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  productId?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(36)
  siteConfigId?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  blogId?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  policyId?: number | null;

  @IsOptional()
  @IsString()
  alt?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  index?: number | null;

  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @IsOptional()
  @IsBoolean()
  deleted?: boolean;
}
