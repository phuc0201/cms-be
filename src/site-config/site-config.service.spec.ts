import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ImageService } from '../image/image.service';
import { Image } from '../image/entities/image.entity';
import { SiteConfig } from './entities/site-config.entity';
import { SiteConfigService } from './site-config.service';

describe('SiteConfigService', () => {
  let service: SiteConfigService;

  const repository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
    delete: jest.fn(),
  };

  const imageService = {
    removeBySiteConfigId: jest.fn(),
  };

  const imageRepository = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    Object.values(repository).forEach((fn) => fn.mockReset());
    Object.values(imageService).forEach((fn) => fn.mockReset());
    Object.values(imageRepository).forEach((fn) => fn.mockReset());
    imageRepository.find.mockResolvedValue([]);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SiteConfigService,
        {
          provide: getRepositoryToken(SiteConfig),
          useValue: repository,
        },
        {
          provide: getRepositoryToken(Image),
          useValue: imageRepository,
        },
        {
          provide: ImageService,
          useValue: imageService,
        },
      ],
    }).compile();

    service = module.get<SiteConfigService>(SiteConfigService);
  });

  it('creates site config with nullable field defaults', async () => {
    repository.findOne.mockResolvedValueOnce(null);
    repository.create.mockReturnValue({
      id: 'site-config-id',
      type: 'section_home',
      title: null,
      content: null,
      text: null,
      link: null,
      active: true,
      index: null,
    });
    repository.save.mockResolvedValue({ id: 'site-config-id' });
    repository.findOne.mockResolvedValueOnce({
      id: 'site-config-id',
      type: 'section_home',
      title: null,
      content: null,
      text: null,
      link: null,
      active: true,
      index: null,
    });

    const result = await service.create({ type: 'section_home' } as any);

    expect(repository.create).toHaveBeenCalledWith({
      type: 'section_home',
      title: null,
      content: null,
      text: null,
      link: null,
      active: true,
      index: null,
    });
    expect(result).toEqual({
      id: 'site-config-id',
      type: 'section_home',
      title: null,
      content: null,
      text: null,
      link: null,
      images: [],
      active: true,
      index: null,
    });
  });

  it('rejects duplicate singleton site config types', async () => {
    repository.findOne.mockResolvedValue({
      id: 'existing-id',
      type: 'section_home',
    });

    await expect(
      service.create({ type: 'section_home' } as any),
    ).rejects.toThrow(BadRequestException);
  });

  it('finds a site config by id with resolved image payload', async () => {
    repository.findOne.mockResolvedValue({
      id: 'site-config-id',
      type: 'contact',
      title: 'Contact',
      content: 'Contact us',
      text: null,
      link: 'tel:0123',
      active: true,
      index: null,
    });
    imageRepository.find.mockResolvedValue([
      {
        id: 'img-contact',
        url: '/public/site-config/contact',
        filePath: './public/site-config/contact.png',
        scope: 'site-config',
        productId: null,
        blogId: null,
        policyId: null,
        siteConfigId: 'site-config-id',
        alt: null,
        index: null,
        active: true,
        deleted: false,
      },
    ]);

    const result = await service.findOneById('site-config-id');

    expect(repository.findOne).toHaveBeenCalledWith({
      where: { id: 'site-config-id' },
    });
    expect(result).toEqual({
      id: 'site-config-id',
      type: 'contact',
      title: 'Contact',
      content: 'Contact us',
      text: null,
      link: 'tel:0123',
      images: [
        expect.objectContaining({
          id: 'img-contact',
          filePath: './public/site-config/contact.png',
        }),
      ],
      active: true,
      index: null,
    });
  });

  it('throws NotFoundException when site config id does not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.findOneById('missing')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('removes existing site config and returns success payload', async () => {
    repository.findOne.mockResolvedValue({
      id: 'site-config-id',
      type: 'contact',
      image: null,
    });
    repository.remove.mockResolvedValue({ id: 'site-config-id' });

    const result = await service.remove('site-config-id');

    expect(imageService.removeBySiteConfigId).toHaveBeenCalledWith(
      'site-config-id',
    );
    expect(repository.remove).toHaveBeenCalled();
    expect(result).toEqual({ success: true, id: 'site-config-id' });
  });

  it('maps public config payload with image objects', async () => {
    repository.find.mockResolvedValue([
      {
        id: 'favicon-config',
        type: 'favicon',
        active: true,
        index: 1,
      },
      {
        id: 'main-logo-config',
        type: 'main_logo',
        active: true,
        index: 2,
      },
      {
        id: 'sub-logo-config',
        type: 'sub_logo',
        active: true,
        index: 3,
      },
      {
        type: 'top_bar',
        index: 1,
        content: 'Top content 1',
        active: true,
        image: null,
      },
      {
        id: 'contact-config',
        type: 'contact',
        content: 'Contact us',
        link: 'tel:0123',
        active: true,
      },
      {
        type: 'company_name',
        content: 'MediBiotech',
        active: true,
        image: null,
      },
      {
        type: 'company_address',
        content: 'HCM City',
        active: true,
        image: null,
      },
      {
        type: 'company_tax_code',
        content: 'TAX-001',
        active: true,
        image: null,
      },
      {
        type: 'company_phone_number',
        content: '0123456789',
        active: true,
        image: null,
      },
      {
        type: 'company_email',
        content: 'hello@medibiotech.vn',
        active: true,
        image: null,
      },
      { type: 'company_lng', content: '106.7000', active: true, image: null },
      { type: 'company_lat', content: '10.7700', active: true, image: null },
      {
        type: 'section_home',
        title: 'Home title',
        content: 'Home content',
        image: { id: 'img-home', filePath: './public/site-config/home.png' },
        active: true,
      },
      {
        type: 'section_about',
        title: 'About title',
        content: 'About content',
        image: { id: 'img-about', filePath: './public/site-config/about.png' },
        active: true,
      },
      {
        id: 'section-manu-config',
        type: 'section_manu_process',
        title: 'Manu title',
        content: 'Manu content',
        active: true,
      },
      { type: 'color_primary', content: '#111111', active: true, image: null },
      { type: 'color_secondary', text: '#222222', active: true, image: null },
    ]);
    imageRepository.find.mockResolvedValue([
      {
        id: 'img-favicon',
        url: '/public/site-config/favicon',
        filePath: './public/site-config/favicon.png',
        scope: 'site-config',
        productId: null,
        blogId: null,
        policyId: null,
        siteConfigId: 'favicon-config',
        alt: null,
        index: null,
        active: true,
        deleted: false,
      },
      {
        id: 'img-main',
        url: '/public/site-config/main-logo',
        filePath: './public/site-config/main-logo.png',
        scope: 'site-config',
        productId: null,
        blogId: null,
        policyId: null,
        siteConfigId: 'main-logo-config',
        alt: null,
        index: null,
        active: true,
        deleted: false,
      },
      {
        id: 'img-sub',
        url: '/public/site-config/sub-logo',
        filePath: './public/site-config/sub-logo.png',
        scope: 'site-config',
        productId: null,
        blogId: null,
        policyId: null,
        siteConfigId: 'sub-logo-config',
        alt: null,
        index: null,
        active: true,
        deleted: false,
      },
      {
        id: 'img-contact',
        url: '/public/site-config/contact',
        filePath: './public/site-config/contact.png',
        scope: 'site-config',
        productId: null,
        blogId: null,
        policyId: null,
        siteConfigId: 'contact-config',
        alt: null,
        index: null,
        active: true,
        deleted: false,
      },
      {
        id: 'img-manu',
        url: '/public/site-config/manu',
        filePath: './public/site-config/manu.png',
        scope: 'site-config',
        productId: null,
        blogId: null,
        policyId: null,
        siteConfigId: 'section-manu-config',
        alt: null,
        index: null,
        active: true,
        deleted: false,
      },
    ]);

    const result = await service.getPublicSiteConfig();

    expect(repository.find).toHaveBeenCalledWith({
      where: { active: true },
      order: {
        index: 'ASC',
        type: 'ASC',
      },
    });
    expect(result.icon).toEqual({
      favicon: {
        id: 'img-favicon',
        url: '/public/site-config/favicon',
        filePath: './public/site-config/favicon.png',
        scope: 'site-config',
        productId: null,
        blogId: null,
        policyId: null,
        siteConfigId: 'favicon-config',
        alt: null,
        index: null,
        active: true,
        deleted: false,
      },
      mainLogo: expect.objectContaining({ id: 'img-main' }),
      subLogo: expect.objectContaining({ id: 'img-sub' }),
    });
    expect(result.contact).toEqual([
      expect.objectContaining({
        content: 'Contact us',
        link: 'tel:0123',
        image: expect.objectContaining({ id: 'img-contact' }),
      }),
    ]);
    expect(result.heroSection.manuProcess).toEqual({
      title: 'Manu title',
      content: 'Manu content',
      image: expect.objectContaining({ id: 'img-manu' }),
    });
  });

  it('normalizes legacy types before seeding defaults', async () => {
    repository.find
      .mockResolvedValueOnce([{ id: '1', type: 'mainLogo' }])
      .mockResolvedValueOnce([{ type: 'favicon' }, { type: 'main_logo' }]);
    repository.save.mockResolvedValue([]);
    repository.create.mockImplementation((value) => value);

    await service.onModuleInit();

    expect(repository.save).toHaveBeenCalledWith([
      expect.objectContaining({ id: '1', type: 'main_logo' }),
    ]);
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'sub_logo' }),
    );
  });
});
