import { IsString } from 'class-validator';

export class UpsertManuDto {
  @IsString()
  title: string;

  @IsString()
  intro: string;
}
