import { IsBoolean } from 'class-validator';

export class UpdateProductPinDto {
    @IsBoolean()
    pin: boolean;
}
