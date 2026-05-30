import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateManuStepDto {
  @IsString()
  title: string;

  @IsString()
  content: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  index?: number;
}
