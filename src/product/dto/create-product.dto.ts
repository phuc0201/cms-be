import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @ApiProperty({
    description: 'Product name',
    example: 'Premium Wireless Headphones',
    maxLength: 255,
  })
  @IsString()
  @MaxLength(255)
  name: string;

  @ApiProperty({
    description: 'Detailed product description',
    example: 'High-quality wireless headphones with noise cancellation',
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Product price in cents',
    example: 29990,
    minimum: 0,
  })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  price: number;

  @ApiPropertyOptional({
    description: 'Sale price in cents (optional)',
    example: 24990,
    minimum: 0,
    nullable: true,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  salePrice?: number | null;

  @ApiProperty({
    description: 'Category ID that this product belongs to',
    example: 1,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  categoryId: number;

  @ApiPropertyOptional({
    description: 'Array of image URLs for the product',
    example: ['https://example.com/image1.jpg', 'https://example.com/image2.jpg'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  img?: string[];

  @ApiPropertyOptional({
    description: 'Thumbnail image URL for the product',
    example: 'https://example.com/thumbnail.jpg',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  thumbnailUrl?: string | null;

  @ApiPropertyOptional({
    description: 'Short summary of the product',
    example: 'Best-selling wireless headphones with premium sound quality',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  summary?: string | null;

  @ApiPropertyOptional({
    description: 'Pin this product to featured section',
    example: false,
    nullable: true,
  })
  @IsOptional()
  @IsBoolean()
  pin?: boolean | null;
}
