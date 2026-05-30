import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class CreateContactDto {
    @IsString()
    title: string;

    @IsString()
    content: string;

    @IsString()
    link: string;

    @IsOptional()
    @IsBoolean()
    active?: boolean;
}
