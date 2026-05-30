import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { SiteConfigType } from '../entities/site-config.entity';

export class CreateSiteConfigDto {
  @IsString()
  @IsEnum(SiteConfigType)
  @MaxLength(100)
  type: SiteConfigType;

  @IsOptional()
  @IsString()
  title?: string | null;

  @IsOptional()
  @Transform(({ value, obj }) => value ?? obj.text ?? null)
  @IsString()
  content?: string | null;

  @IsOptional()
  @IsString()
  link?: string | null;

  @IsOptional()
  @IsString()
  text?: string | null;

  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  index?: number | null;
}
