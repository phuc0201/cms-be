import { IsArray, IsString } from 'class-validator';

export class UpsertAboutDto {
  @IsString()
  intro: string;

  @IsString()
  vision: string;

  @IsString()
  mission: string;

  @IsArray()
  @IsString({ each: true })
  core_values: string[];
}
