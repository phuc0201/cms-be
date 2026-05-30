import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum SiteConfigType {
  Favicon = 'favicon',
  MainLogo = 'main_logo',
  SubLogo = 'sub_logo',
  TopBar = 'top_bar', // text
  Contact = 'contact', // title + content + link
  CompanyName = 'company_name', // text
  CompanyAddress = 'company_address', // text
  CompanyTaxCode = 'company_tax_code', // text
  CompanyPhoneNumber = 'company_phone_number', // text
  CompanyEmail = 'company_email', // text
  CompanyLng = 'company_lng', // text
  CompanyLat = 'company_lat', // text
  SectionHome = 'section_home', // text
  SectionAbout = 'section_about', // text
  SectionManuProcess = 'section_manu_process', // text
  WhyNot = 'why_not', // index + title + content
  ColorPrimary = 'color_primary', // text
  ColorSecondary = 'color_secondary', // text
  AboutIntro = 'about_intro', // text
  AboutVision = 'about_vision', // text
  AboutMission = 'about_mission', // text
  AboutCoreValue = 'about_core_value', //index + text
  ManuProcess = 'manu_process_title', // title + content
  ManuProcessStep = 'manu_process_step', //index + title + content
  BannerHome = 'banner_home', // 
}

@Entity({ name: 'site_configs' })
export class SiteConfig {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  type: string;

  @Column('text', { nullable: true })
  text: string | null;

  @Column('varchar', { nullable: true })
  title: string | null;

  @Column('text', { nullable: true })
  content: string | null;

  @Column('varchar', { nullable: true })
  link: string | null;

  @Column({ default: true })
  active: boolean;

  @Column('int', { nullable: true })
  index: number | null;
}
