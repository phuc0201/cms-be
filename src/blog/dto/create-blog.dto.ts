import { IsString, MaxLength } from 'class-validator';

export class CreateBlogDto {
  @IsString()
  @MaxLength(255)
  title: string;

  @IsString()
  content: string;
}
