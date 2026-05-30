import { SiteConfigType } from './entities/site-config.entity';

export const SITE_CONFIG_COLLECTION_TYPES = [
  SiteConfigType.TopBar,
  SiteConfigType.Contact,
  SiteConfigType.WhyNot,
  SiteConfigType.AboutCoreValue,
  SiteConfigType.ManuProcessStep,
] as const;

export const SITE_CONFIG_SEED_TYPES = [
  SiteConfigType.Favicon,
  SiteConfigType.MainLogo,
  SiteConfigType.SubLogo,
  SiteConfigType.Contact,
  SiteConfigType.CompanyName,
  SiteConfigType.CompanyAddress,
  SiteConfigType.CompanyTaxCode,
  SiteConfigType.CompanyPhoneNumber,
  SiteConfigType.CompanyEmail,
  SiteConfigType.CompanyLng,
  SiteConfigType.CompanyLat,
  SiteConfigType.SectionHome,
  SiteConfigType.SectionAbout,
  SiteConfigType.SectionManuProcess,
  SiteConfigType.ColorPrimary,
  SiteConfigType.ColorSecondary,
  SiteConfigType.BannerHome,
] as const;

export const SITE_CONFIG_LEGACY_TYPE_MAP: Record<string, SiteConfigType> = {
  favicon: SiteConfigType.Favicon,
  mainLogo: SiteConfigType.MainLogo,
  main_logo: SiteConfigType.MainLogo,
  subLogo: SiteConfigType.SubLogo,
  sub_logo: SiteConfigType.SubLogo,
  topbar: SiteConfigType.TopBar,
  top_bar: SiteConfigType.TopBar,
  contact: SiteConfigType.Contact,
  companyName: SiteConfigType.CompanyName,
  company_name: SiteConfigType.CompanyName,
  companyAddress: SiteConfigType.CompanyAddress,
  company_address: SiteConfigType.CompanyAddress,
  companyTax: SiteConfigType.CompanyTaxCode,
  company_tax: SiteConfigType.CompanyTaxCode,
  company_tax_code: SiteConfigType.CompanyTaxCode,
  companyPhone: SiteConfigType.CompanyPhoneNumber,
  company_phone: SiteConfigType.CompanyPhoneNumber,
  company_phone_number: SiteConfigType.CompanyPhoneNumber,
  companyEmail: SiteConfigType.CompanyEmail,
  company_email: SiteConfigType.CompanyEmail,
  companyLng: SiteConfigType.CompanyLng,
  companyLog: SiteConfigType.CompanyLng,
  company_lng: SiteConfigType.CompanyLng,
  companyLat: SiteConfigType.CompanyLat,
  company_lat: SiteConfigType.CompanyLat,
  'section-home': SiteConfigType.SectionHome,
  section_home: SiteConfigType.SectionHome,
  'section-about': SiteConfigType.SectionAbout,
  section_about: SiteConfigType.SectionAbout,
  'section-manu-process': SiteConfigType.SectionManuProcess,
  'secion-manu-process': SiteConfigType.SectionManuProcess,
  secion_manu_process: SiteConfigType.SectionManuProcess,
  section_manu_process: SiteConfigType.SectionManuProcess,
  whynot: SiteConfigType.WhyNot,
  why_not: SiteConfigType.WhyNot,
  'why-not': SiteConfigType.WhyNot,
  colorPrimary: SiteConfigType.ColorPrimary,
  color_primary: SiteConfigType.ColorPrimary,
  colorSecondary: SiteConfigType.ColorSecondary,
  color_secondary: SiteConfigType.ColorSecondary,
  about_intro: SiteConfigType.AboutIntro,
  about_vision: SiteConfigType.AboutVision,
  about_mission: SiteConfigType.AboutMission,
  about_core_value: SiteConfigType.AboutCoreValue,
  manu_process_title: SiteConfigType.ManuProcess,
  manu_process_step: SiteConfigType.ManuProcessStep,
  banner_home: SiteConfigType.BannerHome,
};

export function normalizeSiteConfigType(
  type: string | null | undefined,
): SiteConfigType | null {
  if (!type) {
    return null;
  }

  return SITE_CONFIG_LEGACY_TYPE_MAP[type] ?? null;
}
