import { Type } from 'class-transformer';
import { IsInt, IsString, Min } from 'class-validator';

export class CreateWhyNotDto {
    @IsString()
    title: string;

    @IsString()
    content: string;

    @Type(() => Number)
    @IsInt()
    @Min(1)
    index: number;
}
