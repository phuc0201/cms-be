import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateProductPinDto {
  @ApiProperty({
    description: 'Pin or unpin the product from featured section',
    example: true,
  })
  @IsBoolean()
  pin: boolean;
}
