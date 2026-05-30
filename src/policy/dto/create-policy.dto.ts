import { IsString, MaxLength } from 'class-validator';

export class CreatePolicyDto {
  @IsString()
  @MaxLength(255)
  title: string;

  @IsString()
  content: string;
}
