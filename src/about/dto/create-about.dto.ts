import { IsArray, IsOptional, IsString } from 'class-validator';

export class CreateAboutDto {
  @IsOptional()
  @IsString()
  intro?: string | null;

  @IsOptional()
  @IsString()
  vision?: string | null;

  @IsOptional()
  @IsString()
  mission?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  core_values?: string[];
}
