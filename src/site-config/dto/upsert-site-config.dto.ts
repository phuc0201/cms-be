import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { SiteConfigType } from '../entities/site-config.entity';

// Custom validator for type-specific fields
@ValidatorConstraint({ name: 'isValidForType', async: false })
export class IsValidForTypeConstraint implements ValidatorConstraintInterface {
  validate(_value: unknown, args: ValidationArguments): boolean {
    const obj = args.object as Record<string, any>;
    const type = obj.type;

    // Define required fields for each type
    const typeRequirements: Record<string, string[]> = {
      favicon: [],
      main_logo: [],
      sub_logo: [],
      top_bar: ['text'],
      contact: ['title', 'content', 'link'],
      company_name: ['text'],
      company_address: ['text'],
      company_tax_code: ['text'],
      company_phone_number: ['text'],
      company_email: ['text'],
      company_lng: ['text'],
      company_lat: ['text'],
      section_home: ['text'],
      section_about: ['text'],
      section_manu_process: ['text'],
      color_primary: ['text'],
      color_secondary: ['text'],
      about_intro: ['text'],
      about_vision: ['text'],
      about_mission: ['text'],
      manu_process_title: ['title', 'content'],
    };

    if (!typeRequirements[type]) {
      return true;
    }

    // Check if required fields are present
    const required = typeRequirements[type];
    return required.every(
      (field) =>
        obj[field] !== undefined && obj[field] !== null && obj[field] !== '',
    );
  }

  defaultMessage(args: ValidationArguments): string {
    const obj = args.object as Record<string, any>;
    const type = obj.type;
    const typeRequirements: Record<string, string[]> = {
      favicon: [],
      main_logo: [],
      sub_logo: [],
      top_bar: ['text'],
      contact: ['title', 'content', 'link'],
      company_name: ['text'],
      company_address: ['text'],
      company_tax_code: ['text'],
      company_phone_number: ['text'],
      company_email: ['text'],
      company_lng: ['text'],
      company_lat: ['text'],
      section_home: ['text'],
      section_about: ['text'],
      section_manu_process: ['text'],
      color_primary: ['text'],
      color_secondary: ['text'],
      about_intro: ['text'],
      about_vision: ['text'],
      about_mission: ['text'],
      manu_process_title: ['title', 'content'],
    };

    const required = typeRequirements[type] || [];
    return `Missing required fields for type ${type}: ${required.join(', ')}`;
  }
}

export class UpsertSiteConfigDto {
  @IsOptional()
  @IsEnum(SiteConfigType)
  type?: SiteConfigType;

  @IsOptional()
  @IsString()
  text?: string | null;

  @IsOptional()
  @IsString()
  title?: string | null;

  @IsOptional()
  @IsString()
  content?: string | null;

  @IsOptional()
  @IsString()
  link?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  index?: number | null;

  @Validate(IsValidForTypeConstraint)
  private readonly _typeValidation?: never;
}
