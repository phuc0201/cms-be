import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateContactDto {
    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    content?: string;

    @IsOptional()
    @IsString()
    link?: string;

    @IsOptional()
    @IsBoolean()
    active?: boolean;
}
