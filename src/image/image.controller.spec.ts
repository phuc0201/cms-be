import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ImageController } from './image.controller';
import { ImageService } from './image.service';

describe('ImageController', () => {
  let controller: ImageController;

  const imageServiceMock = {
    findAll: jest.fn(),
    createUploadImages: jest.fn(),
    deleteByIds: jest.fn(),
    deleteById: jest.fn(),
  };

  beforeEach(async () => {
    Object.values(imageServiceMock).forEach((fn) => fn.mockReset());

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ImageController],
      providers: [
        {
          provide: ImageService,
          useValue: imageServiceMock,
        },
      ],
    }).compile();

    controller = module.get<ImageController>(ImageController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('delegates upload listing to the service', () => {
    controller.findAll('policy', '7');

    expect(imageServiceMock.findAll).toHaveBeenCalledWith('policy', '7');
  });

  it('uploads prod-desc images through the image service', async () => {
    const files = [
      { path: '/tmp/prod-desc-image.png' },
    ] as Express.Multer.File[];
    imageServiceMock.createUploadImages.mockResolvedValue([
      { id: 'prod-desc-image', scope: 'prod-desc', productId: 42 },
    ]);

    const result = await controller.uploadImages(
      { type: 'prod-desc', ownerId: '42' },
      files,
    );

    expect(imageServiceMock.createUploadImages).toHaveBeenCalledWith(
      files,
      'prod-desc',
      '42',
    );
    expect(result).toEqual([
      { id: 'prod-desc-image', scope: 'prod-desc', productId: 42 },
    ]);
  });

  it('uploads prod-thumb images through the image service', async () => {
    const files = [
      { path: '/tmp/prod-thumb-image.png' },
    ] as Express.Multer.File[];
    imageServiceMock.createUploadImages.mockResolvedValue([
      { id: 'prod-thumb-image', scope: 'prod-thumb', productId: 42 },
    ]);

    const result = await controller.uploadImages(
      { type: 'prod-thumb', ownerId: '42' },
      files,
    );

    expect(imageServiceMock.createUploadImages).toHaveBeenCalledWith(
      files,
      'prod-thumb',
      '42',
    );
    expect(result).toEqual([
      { id: 'prod-thumb-image', scope: 'prod-thumb', productId: 42 },
    ]);
  });

  it('uploads policy images through the image service', async () => {
    const files = [{ path: '/tmp/policy-image.png' }] as Express.Multer.File[];
    imageServiceMock.createUploadImages.mockResolvedValue([
      { id: 'policy-image', scope: 'policy', policyId: 7 },
    ]);

    const result = await controller.uploadImages(
      { type: 'policy', ownerId: '7' },
      files,
    );

    expect(imageServiceMock.createUploadImages).toHaveBeenCalledWith(
      files,
      'policy',
      '7',
    );
    expect(result).toEqual([
      { id: 'policy-image', scope: 'policy', policyId: 7 },
    ]);
  });

  it('rejects uploads when files are missing', async () => {
    await expect(
      controller.uploadImages({ type: 'product', ownerId: '42' }, []),
    ).rejects.toThrow(new BadRequestException('No files uploaded'));
  });

  it('rejects uploads when ownerId is missing', async () => {
    await expect(
      controller.uploadImages({ type: 'policy' }, [
        { path: '/tmp/policy-image.png' } as Express.Multer.File,
      ]),
    ).rejects.toThrow(
      new BadRequestException('ownerId is required for policy uploads'),
    );
  });
});
