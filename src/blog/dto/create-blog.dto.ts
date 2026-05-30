import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';

export class CreateBlogDto {
  @ApiProperty({
    description: 'Blog post title',
    example: 'How to Build a Modern CMS',
    maxLength: 255,
  })
  @IsString()
  @MaxLength(255)
  title: string;

  @ApiProperty({
    description: 'Blog post content (HTML or markdown)',
    example: '<p>This is the blog content...</p>',
  })
  @IsString()
  content: string;
}
