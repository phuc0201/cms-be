import {
  ExecutionContext,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AboutController } from './about/about.controller';
import { AboutService } from './about/about.service';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { BlogController } from './blog/blog.controller';
import { BlogService } from './blog/blog.service';
import { CategoryController } from './category/category.controller';
import { CategoryService } from './category/category.service';
import { ApiExceptionFilter } from './common/filters/api-exception.filter';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { ApiResponseInterceptor } from './common/interceptors/api-response.interceptor';
import { ImageController } from './image/image.controller';
import { ImageService } from './image/image.service';
import { NotificationController } from './notification/notification.controller';
import { NotificationService } from './notification/notification.service';
import { PolicyController } from './policy/policy.controller';
import { PolicyService } from './policy/policy.service';
import { AdminProductController } from './product/admin-product.controller';
import { ProductService } from './product/product.service';
import { PublicProductController } from './product/public-product.controller';
import { PublicSiteConfigController } from './site-config/public-site-config.controller';
import { SiteConfigController } from './site-config/site-config.controller';
import { SiteConfigService } from './site-config/site-config.service';

describe('API smoke', () => {
  let app: INestApplication<App>;

  const appService = {
    getHello: jest.fn(),
  };
  const authService = {
    validateAdmin: jest.fn(),
    login: jest.fn(),
  };
  const notificationService = {
    create: jest.fn(),
    sendNotification: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };
  const policyService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };
  const categoryService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };
  const blogService = {
    createDraft: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };
  const aboutService = {
    getAbout: jest.fn(),
    updateAbout: jest.fn(),
  };
  const imageService = {
    findAll: jest.fn(),
    createUploadImages: jest.fn(),
    deleteByIds: jest.fn(),
    deleteById: jest.fn(),
  };
  const siteConfigService = {
    getPublicSiteConfig: jest.fn(),
    getAboutConfig: jest.fn(),
    getManuConfig: jest.fn(),
    findAll: jest.fn(),
    upsertByType: jest.fn(),
    upsertAbout: jest.fn(),
    upsertManu: jest.fn(),
    createManuStep: jest.fn(),
    updateManuStep: jest.fn(),
    createContact: jest.fn(),
  };
  const productService = {
    createDraft: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    findPopular: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [
        AppController,
        AuthController,
        NotificationController,
        PolicyController,
        CategoryController,
        BlogController,
        AboutController,
        ImageController,
        SiteConfigController,
        PublicSiteConfigController,
        AdminProductController,
        PublicProductController,
      ],
      providers: [
        { provide: AppService, useValue: appService },
        { provide: AuthService, useValue: authService },
        { provide: NotificationService, useValue: notificationService },
        { provide: PolicyService, useValue: policyService },
        { provide: CategoryService, useValue: categoryService },
        { provide: BlogService, useValue: blogService },
        { provide: AboutService, useValue: aboutService },
        { provide: ImageService, useValue: imageService },
        { provide: SiteConfigService, useValue: siteConfigService },
        { provide: ProductService, useValue: productService },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          const request = context.switchToHttp().getRequest();
          request.user = {
            userId: 1,
            email: 'admin@example.com',
          };
          return true;
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.useGlobalInterceptors(new ApiResponseInterceptor());
    app.useGlobalFilters(new ApiExceptionFilter());
    await app.init();
  });

  beforeEach(() => {
    jest.clearAllMocks();

    appService.getHello.mockReturnValue('Hello World!');
    authService.validateAdmin.mockResolvedValue({
      userId: 1,
      email: 'admin@example.com',
    });
    authService.login.mockResolvedValue({
      accessToken: 'jwt-token',
      tokenType: 'Bearer',
    });

    notificationService.create.mockImplementation((dto) => ({ id: 1, ...dto }));
    notificationService.sendNotification.mockResolvedValue(undefined);
    notificationService.findAll.mockResolvedValue([
      { id: 1, type: 'contact', name: 'Alice' },
    ]);
    notificationService.findOne.mockResolvedValue({
      id: 1,
      type: 'contact',
      name: 'Alice',
      message: 'Hello',
    });
    notificationService.remove.mockResolvedValue({ success: true, id: 1 });

    policyService.create.mockImplementation((dto) => ({ id: 1, ...dto }));
    policyService.findAll.mockResolvedValue([{ id: 1, title: 'Policy' }]);
    policyService.findOne.mockResolvedValue({
      id: 1,
      title: 'Policy',
      content: 'Terms',
    });
    policyService.update.mockImplementation(async (id, dto) => ({
      id,
      ...dto,
    }));
    policyService.remove.mockResolvedValue({ success: true, id: 1 });

    categoryService.create.mockImplementation((dto) => ({ id: 1, ...dto }));
    categoryService.findAll.mockResolvedValue([{ id: 1, name: 'Category' }]);
    categoryService.findOne.mockResolvedValue({ id: 1, name: 'Category' });
    categoryService.update.mockImplementation(async (id, dto) => ({
      id,
      ...dto,
    }));
    categoryService.remove.mockResolvedValue({ success: true, id: 1 });

    blogService.createDraft.mockResolvedValue({ id: 1 });
    blogService.findAll.mockResolvedValue({
      items: [{ id: 1, title: 'Blog' }],
      pagination: { page: 1, totalPages: 1, pageSize: 20, totalItems: 1 },
    });
    blogService.findOne.mockResolvedValue({
      id: 1,
      title: 'Blog',
      content: 'Content',
      thumbnailUrl: '/public/blogs/1',
    });
    blogService.update.mockImplementation(async (id, dto) => ({ id, ...dto }));
    blogService.remove.mockResolvedValue({ success: true, id: 1 });

    aboutService.getAbout.mockResolvedValue({
      id: 1,
      intro: 'Intro',
      vision: 'Vision',
      mission: 'Mission',
      core_values: ['Core'],
    });
    aboutService.updateAbout.mockImplementation(async (dto) => ({
      id: 1,
      ...dto,
    }));

    imageService.findAll.mockResolvedValue([
      {
        id: 'product-42-1',
        url: '/product/42/image-1',
        scope: 'product',
        ownerId: '42',
      },
    ]);
    imageService.createUploadImages.mockImplementation(
      async (_files, type, ownerId) => {
        const publicUploadTypes = new Set([
          'prod-thumb',
          'prod-desc',
          'site-config',
        ]);
        const urlPrefix = publicUploadTypes.has(type)
          ? `/public/${type}`
          : `/${type}`;

        return [
          {
            id: `${type}-${ownerId}-1`,
            url: `${urlPrefix}/${ownerId}/image-1`,
            scope: type,
            ownerId,
          },
        ];
      },
    );
    imageService.deleteByIds.mockResolvedValue({
      success: ['product-42-1'],
      failed: [],
    });
    imageService.deleteById.mockResolvedValue({
      success: true,
      id: 'product-42-1',
    });

    siteConfigService.getPublicSiteConfig.mockResolvedValue({
      icon: {
        favicon: {
          id: 'img-favicon',
          filePath: './public/site-config/favicon.png',
        },
        mainLogo: {
          id: 'img-main-logo',
          filePath: './public/site-config/main-logo.png',
        },
        subLogo: {
          id: 'img-sub-logo',
          filePath: './public/site-config/sub-logo.png',
        },
      },
      topBar: [{ index: 1, content: 'Top bar' }],
      contact: {
        content: 'Contact',
        link: 'tel:0123',
        image: {
          id: 'img-contact',
          filePath: './public/site-config/contact.png',
        },
      },
      contactInfor: {
        name: 'MediBiotech',
        address: 'HCM',
        taxCode: 'TAX',
        phoneNumber: '0123',
        email: 'a@b.com',
        lng: 106.7,
        lat: 10.77,
      },
      heroSection: {
        home: {
          title: 'Home',
          content: 'Home content',
          image: { id: 'img-home', filePath: './public/site-config/home.png' },
        },
        about: {
          title: 'About',
          content: 'About content',
          image: {
            id: 'img-about',
            filePath: './public/site-config/about.png',
          },
        },
        manuProcess: {
          title: 'Manu',
          content: 'Manu content',
          image: { id: 'img-manu', filePath: './public/site-config/manu.png' },
        },
      },
      color: { primary: '#111111', secondary: '#222222' },
    });
    siteConfigService.getAboutConfig.mockResolvedValue({
      intro: 'Intro',
      vision: 'Vision',
      mission: 'Mission',
      core_values: ['Core'],
    });
    siteConfigService.getManuConfig.mockResolvedValue({
      title: 'Manufacturing',
      intro: 'Intro',
      steps: [
        {
          title: 'Step 1',
          content: 'Do',
          image: {
            id: 'img-step-1',
            filePath: './public/site-config/step-1.png',
          },
        },
      ],
    });
    siteConfigService.findAll.mockResolvedValue([
      { id: 'site-config-1', type: 'contact' },
    ]);
    siteConfigService.upsertByType.mockImplementation(async (dto) => ({
      id: 'site-config-1',
      ...dto,
    }));
    siteConfigService.upsertAbout.mockImplementation(async (dto) => dto);
    siteConfigService.upsertManu.mockImplementation(async (dto) => ({
      ...dto,
      steps: [],
    }));
    siteConfigService.createManuStep.mockImplementation(async (dto) => ({
      id: 'manu-step-1',
      ...dto,
      index: dto.index ?? 1,
    }));
    siteConfigService.updateManuStep.mockImplementation(async (id, dto) => ({
      id,
      ...dto,
    }));
    siteConfigService.createContact.mockImplementation(async (dto) => ({
      id: 'site-config-1',
      type: 'contact',
      ...dto,
    }));

    productService.createDraft.mockResolvedValue({ id: 42 });
    productService.findAll.mockResolvedValue({
      items: [
        { id: 42, name: 'Product', thumbnailUrl: '/public/products/42/hero' },
      ],
      pagination: { page: 1, totalPages: 1, pageSize: 20, totalItems: 1 },
    });
    productService.findOne.mockResolvedValue({
      id: 42,
      name: 'Product',
      thumbnailUrl: '/public/products/42/hero',
      images: [],
    });
    productService.findPopular.mockResolvedValue([
      { id: 42, name: 'Product', thumbnailUrl: '/public/products/42/hero' },
    ]);
    productService.update.mockImplementation(async (id, dto) => ({
      id,
      ...dto,
    }));
    productService.remove.mockResolvedValue({ success: true, id: 42 });
  });

  afterAll(async () => {
    await app.close();
  });

  it('serves health and auth endpoints with documented response wrapper', async () => {
    const root = await request(app.getHttpServer()).get('/').expect(200);
    expectSuccessResponse(root.body, '/', 'Hello World!');

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@example.com', password: 'secret12' })
      .expect(201);
    expectSuccessResponse(login.body, '/auth/login', {
      accessToken: 'jwt-token',
      tokenType: 'Bearer',
    });

    const me = await request(app.getHttpServer()).get('/auth/me').expect(200);
    expectSuccessResponse(me.body, '/auth/me', {
      authenticated: true,
      user: {
        userId: 1,
        email: 'admin@example.com',
      },
    });
  });

  it('serves all public content endpoints with documented response wrapper', async () => {
    const config = await request(app.getHttpServer())
      .get('/site-configs')
      .expect(200);
    expectSuccessResponse(config.body, '/site-configs', {
      icon: expect.any(Object),
      topBar: expect.any(Array),
      contact: expect.any(Object),
      contactInfor: expect.any(Object),
      heroSection: expect.any(Object),
      color: expect.any(Object),
    });

    const products = await request(app.getHttpServer())
      .get('/products')
      .expect(200);
    expectPaginatedSuccessResponse(products.body, '/products', [
      expect.objectContaining({ id: 42, name: 'Product' }),
    ]);

    const product = await request(app.getHttpServer())
      .get('/products/42')
      .expect(200);
    expectSuccessResponse(product.body, '/products/42', {
      id: 42,
      name: 'Product',
      thumbnailUrl: '/public/products/42/hero',
    });

    const popularProducts = await request(app.getHttpServer())
      .get('/products/popular')
      .expect(200);
    expectSuccessResponse(popularProducts.body, '/products/popular', [
      expect.objectContaining({ id: 42, name: 'Product' }),
    ]);

    const blogs = await request(app.getHttpServer()).get('/blogs').expect(200);
    expectPaginatedSuccessResponse(blogs.body, '/blogs', [
      expect.objectContaining({ id: 1, title: 'Blog' }),
    ]);

    const blog = await request(app.getHttpServer())
      .get('/blogs/1')
      .expect(200);
    expectSuccessResponse(blog.body, '/blogs/1', {
      id: 1,
      title: 'Blog',
      content: 'Content',
    });

    const categories = await request(app.getHttpServer())
      .get('/categories')
      .expect(200);
    expectSuccessResponse(categories.body, '/categories', [
      expect.objectContaining({ id: 1, name: 'Category' }),
    ]);

    const category = await request(app.getHttpServer())
      .get('/categories/1')
      .expect(200);
    expectSuccessResponse(category.body, '/categories/1', {
      id: 1,
      name: 'Category',
    });

    const policies = await request(app.getHttpServer())
      .get('/policies')
      .expect(200);
    expectSuccessResponse(policies.body, '/policies', [
      expect.objectContaining({ id: 1, title: 'Policy' }),
    ]);

    const policy = await request(app.getHttpServer())
      .get('/policies/1')
      .expect(200);
    expectSuccessResponse(policy.body, '/policies/1', {
      id: 1,
      title: 'Policy',
      content: 'Terms',
    });

    const about = await request(app.getHttpServer()).get('/about').expect(200);
    expectSuccessResponse(about.body, '/about', {
      id: 1,
      intro: 'Intro',
      vision: 'Vision',
      mission: 'Mission',
      core_values: ['Core'],
    });
  });

  it('serves all admin json endpoints with documented request and response wrapper', async () => {
    expectSuccessResponse(
      (await request(app.getHttpServer()).get('/admin/policies').expect(200))
        .body,
      '/admin/policies',
      [expect.objectContaining({ id: 1, title: 'Policy' })],
    );
    expectSuccessResponse(
      (await request(app.getHttpServer()).get('/admin/policies/1').expect(200))
        .body,
      '/admin/policies/1',
      {
        id: 1,
        title: 'Policy',
        content: 'Terms',
      },
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .post('/admin/policies')
          .send({ title: 'Policy', content: 'Terms' })
          .expect(201)
      ).body,
      '/admin/policies',
      { id: 1, title: 'Policy', content: 'Terms' },
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .put('/admin/policies/1')
          .send({ title: 'Updated' })
          .expect(200)
      ).body,
      '/admin/policies/1',
      { id: 1, title: 'Updated' },
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .delete('/admin/policies/1')
          .expect(200)
      ).body,
      '/admin/policies/1',
      {
        success: true,
        id: 1,
      },
    );

    expectSuccessResponse(
      (await request(app.getHttpServer()).get('/admin/categories').expect(200))
        .body,
      '/admin/categories',
      [expect.objectContaining({ id: 1, name: 'Category' })],
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .get('/admin/categories/1')
          .expect(200)
      ).body,
      '/admin/categories/1',
      {
        id: 1,
        name: 'Category',
      },
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .post('/admin/categories')
          .send({ name: 'Category' })
          .expect(201)
      ).body,
      '/admin/categories',
      { id: 1, name: 'Category' },
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .put('/admin/categories/1')
          .send({ name: 'Updated' })
          .expect(200)
      ).body,
      '/admin/categories/1',
      { id: 1, name: 'Updated' },
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .delete('/admin/categories/1')
          .expect(200)
      ).body,
      '/admin/categories/1',
      {
        success: true,
        id: 1,
      },
    );

    expectSuccessResponse(
      (await request(app.getHttpServer()).get('/admin/about').expect(200)).body,
      '/admin/about',
      {
        id: 1,
        intro: 'Intro',
        core_values: ['Core'],
      },
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .put('/admin/about')
          .send({
            intro: 'Updated intro',
            vision: 'Updated vision',
            mission: 'Updated mission',
            core_values: ['Value 1', 'Value 2'],
          })
          .expect(200)
      ).body,
      '/admin/about',
      {
        id: 1,
        intro: 'Updated intro',
        vision: 'Updated vision',
        mission: 'Updated mission',
        core_values: ['Value 1', 'Value 2'],
      },
    );

    expectSuccessResponse(
      (await request(app.getHttpServer()).get('/admin/blogs').expect(200)).body,
      '/admin/blogs',
      [expect.objectContaining({ id: 1, title: 'Blog' })],
      {
        page: 1,
        totalPages: 1,
        pageSize: 20,
        totalItems: 1,
      },
    );
    expectSuccessResponse(
      (await request(app.getHttpServer()).get('/admin/blogs/1').expect(200))
        .body,
      '/admin/blogs/1',
      {
        id: 1,
        title: 'Blog',
        content: 'Content',
      },
    );
    expectSuccessResponse(
      (await request(app.getHttpServer()).post('/admin/blogs').expect(201))
        .body,
      '/admin/blogs',
      { id: 1 },
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .put('/admin/blogs/1')
          .send({ title: 'Updated' })
          .expect(200)
      ).body,
      '/admin/blogs/1',
      { id: 1, title: 'Updated' },
    );
    expectSuccessResponse(
      (await request(app.getHttpServer()).delete('/admin/blogs/1').expect(200))
        .body,
      '/admin/blogs/1',
      {
        success: true,
        id: 1,
      },
    );

    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .get('/admin/site-configs')
          .expect(200)
      ).body,
      '/admin/site-configs',
      [expect.objectContaining({ id: 'site-config-1', type: 'contact' })],
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .get('/admin/site-configs/about')
          .expect(200)
      ).body,
      '/admin/site-configs/about',
      {
        intro: 'Intro',
        vision: 'Vision',
        mission: 'Mission',
        core_values: ['Core'],
      },
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .get('/admin/site-configs/manu')
          .expect(200)
      ).body,
      '/admin/site-configs/manu',
      {
        title: 'Manufacturing',
        intro: 'Intro',
        steps: expect.any(Array),
      },
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .post('/admin/site-configs/contact')
          .send({
            content: 'Contact',
            title: 'Contact us',
            link: 'tel:0123',
          })
          .expect(201)
      ).body,
      '/admin/site-configs/contact',
      { id: 'site-config-1', type: 'contact', content: 'Contact' },
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .post('/admin/site-configs/about/upsert')
          .send({
            intro: 'Intro',
            vision: 'Vision',
            mission: 'Mission',
            core_values: ['Core'],
          })
          .expect(201)
      ).body,
      '/admin/site-configs/about/upsert',
      {
        intro: 'Intro',
        vision: 'Vision',
        mission: 'Mission',
        core_values: ['Core'],
      },
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .post('/admin/site-configs/manu/upsert')
          .send({
            title: 'Manufacturing',
            intro: 'Intro',
          })
          .expect(201)
      ).body,
      '/admin/site-configs/manu/upsert',
      {
        title: 'Manufacturing',
        intro: 'Intro',
        steps: [],
      },
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .post('/admin/site-configs/manu-step')
          .send({
            title: 'Step 1',
            content: 'Do',
          })
          .expect(201)
      ).body,
      '/admin/site-configs/manu-step',
      {
        id: 'manu-step-1',
        title: 'Step 1',
        content: 'Do',
        index: 1,
      },
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .put('/admin/site-configs/manu-step/manu-step-1')
          .send({
            title: 'Step 1 updated',
            index: 2,
          })
          .expect(200)
      ).body,
      '/admin/site-configs/manu-step/manu-step-1',
      {
        id: 'manu-step-1',
        title: 'Step 1 updated',
        index: 2,
      },
    );

    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .post('/notifications')
          .send({
            name: 'Alice',
            phone: '0123456789',
            email: 'alice@example.com',
            message: 'Hello',
          })
          .expect(200)
      ).body,
      '/notifications',
      {
        message: 'Gửi thông báo thành công',
      },
    );
  });

  it('serves all upload and product endpoints with documented request and response wrapper', async () => {
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .get('/admin/uploads?type=product&ownerId=42')
          .expect(200)
      ).body,
      '/admin/uploads?type=product&ownerId=42',
      [
        expect.objectContaining({
          id: 'product-42-1',
          url: '/product/42/image-1',
          scope: 'product',
          ownerId: '42',
        }),
      ],
    );

    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .post('/admin/uploads')
          .field('type', 'product')
          .field('ownerId', '42')
          .attach('files', Buffer.from('product-image'), 'product.jpg')
          .expect(201)
      ).body,
      '/admin/uploads',
      [
        expect.objectContaining({
          id: 'product-42-1',
          url: '/product/42/image-1',
          scope: 'product',
        }),
      ],
    );

    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .post('/admin/uploads')
          .field('type', 'prod-thumb')
          .field('ownerId', '42')
          .attach('files', Buffer.from('prod-thumb-image'), 'prod-thumb.jpg')
          .expect(201)
      ).body,
      '/admin/uploads',
      [
        expect.objectContaining({
          id: 'prod-thumb-42-1',
          url: '/public/prod-thumb/42/image-1',
          scope: 'prod-thumb',
        }),
      ],
    );

    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .post('/admin/uploads')
          .field('type', 'blog')
          .field('ownerId', '1')
          .attach('files', Buffer.from('blog-image'), 'blog.jpg')
          .expect(201)
      ).body,
      '/admin/uploads',
      [
        expect.objectContaining({
          id: 'blog-1-1',
          url: '/blog/1/image-1',
          scope: 'blog',
        }),
      ],
    );

    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .post('/admin/uploads')
          .field('type', 'prod-desc')
          .field('ownerId', '42')
          .attach('files', Buffer.from('prod-desc-image'), 'prod-desc.jpg')
          .expect(201)
      ).body,
      '/admin/uploads',
      [
        expect.objectContaining({
          id: 'prod-desc-42-1',
          url: '/public/prod-desc/42/image-1',
          scope: 'prod-desc',
        }),
      ],
    );

    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .post('/admin/uploads')
          .field('type', 'site-config')
          .field('ownerId', 'site-config-1')
          .attach('files', Buffer.from('site-config-image'), 'config.jpg')
          .expect(201)
      ).body,
      '/admin/uploads',
      [
        expect.objectContaining({
          id: 'site-config-site-config-1-1',
          url: '/public/site-config/site-config-1/image-1',
          scope: 'site-config',
        }),
      ],
    );

    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .post('/admin/uploads')
          .field('type', 'policy')
          .field('ownerId', '1')
          .attach('files', Buffer.from('policy-image'), 'policy.jpg')
          .expect(201)
      ).body,
      '/admin/uploads',
      [
        expect.objectContaining({
          id: 'policy-1-1',
          url: '/policy/1/image-1',
          scope: 'policy',
        }),
      ],
    );

    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .post('/admin/uploads')
          .field('type', 'manu-process')
          .field('ownerId', '1')
          .attach('files', Buffer.from('manu-process-image'), 'manu.jpg')
          .expect(201)
      ).body,
      '/admin/uploads',
      [
        expect.objectContaining({
          id: 'manu-process-1-1',
          url: '/manu-process/1/image-1',
          scope: 'manu-process',
        }),
      ],
    );

    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .delete('/admin/uploads')
          .send({ ids: ['product-42-1'] })
          .expect(200)
      ).body,
      '/admin/uploads',
      { success: ['product-42-1'], failed: [] },
    );
    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .delete('/admin/uploads/product-42-1')
          .expect(200)
      ).body,
      '/admin/uploads/product-42-1',
      { success: true, id: 'product-42-1' },
    );

    expectSuccessResponse(
      (await request(app.getHttpServer()).post('/admin/products').expect(201))
        .body,
      '/admin/products',
      { id: 42 },
    );

    expectPaginatedSuccessResponse(
      (await request(app.getHttpServer()).get('/admin/products').expect(200))
        .body,
      '/admin/products',
      [expect.objectContaining({ id: 42, name: 'Product' })],
    );

    expectPaginatedSuccessResponse(
      (
        await request(app.getHttpServer())
          .get('/admin/products?categoryId=1')
          .expect(200)
      ).body,
      '/admin/products?categoryId=1',
      [expect.objectContaining({ id: 42, name: 'Product' })],
    );

    expectSuccessResponse(
      (await request(app.getHttpServer()).get('/admin/products/42').expect(200))
        .body,
      '/admin/products/42',
      {
        id: 42,
        name: 'Product',
        thumbnailUrl: '/public/products/42/hero',
      },
    );

    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .put('/admin/products/42')
          .send({
            name: 'Updated product',
            img: ['product-42-1'],
          })
          .expect(200)
      ).body,
      '/admin/products/42',
      { id: 42, name: 'Updated product', img: ['product-42-1'] },
    );

    expectSuccessResponse(
      (
        await request(app.getHttpServer())
          .delete('/admin/products/42')
          .expect(200)
      ).body,
      '/admin/products/42',
      {
        success: true,
        id: 42,
      },
    );
  });

  it('does not expose removed about and manu step sub-resource routes', async () => {
    await request(app.getHttpServer())
      .get('/admin/about-core-values')
      .expect(404);
    await request(app.getHttpServer()).get('/admin/manu-processes').expect(404);
    await request(app.getHttpServer())
      .delete('/admin/manu-processes/1')
      .expect(404);
    await request(app.getHttpServer())
      .get('/admin/manu-processes/1/steps')
      .expect(404);
  });
});

function expectSuccessResponse(
  body: any,
  path: string,
  data: any,
  pagination?: {
    page: number;
    totalPages: number;
    pageSize: number;
    totalItems: number;
  },
) {
  expect(body.success).toBe(true);
  if (Array.isArray(data)) {
    expect(body.data).toEqual(data);
  } else if (data && typeof data === 'object') {
    expect(body.data).toMatchObject(data);
  } else {
    expect(body.data).toEqual(data);
  }
  expect(body.meta.path).toBe(path);
  expect(typeof body.meta.timestamp).toBe('string');

  if (pagination) {
    expect(body.meta.pagination).toEqual(pagination);
  } else {
    expect(body.meta.pagination).toBeUndefined();
  }
}

function expectPaginatedSuccessResponse(body: any, path: string, data: any[]) {
  expect(body.success).toBe(true);
  expect(body.data).toEqual(data);
  expect(body.meta.path).toBe(path);
  expect(typeof body.meta.timestamp).toBe('string');
  expect(body.meta.pagination).toEqual({
    page: 1,
    totalPages: 1,
    pageSize: 20,
    totalItems: 1,
  });
}
