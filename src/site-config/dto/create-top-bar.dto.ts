import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateTopBarDto {
    @IsString()
    text: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    index?: number;

    @IsOptional()
    @IsBoolean()
    active?: boolean;
}
