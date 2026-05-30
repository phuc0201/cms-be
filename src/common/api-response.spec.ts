import {
  ArgumentsHost,
  BadRequestException,
  ExecutionContext,
  HttpStatus,
} from '@nestjs/common';
import { of } from 'rxjs';
import { ApiExceptionFilter } from './filters/api-exception.filter';
import { ApiResponseInterceptor } from './interceptors/api-response.interceptor';

describe('ApiResponseInterceptor', () => {
  it('wraps success payload into ApiResponseDto format', (done) => {
    const interceptor = new ApiResponseInterceptor<Record<string, string>>();
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({
          originalUrl: '/site-config',
          url: '/site-config',
        }),
      }),
    } as unknown as ExecutionContext;

    interceptor
      .intercept(context, {
        handle: () => of({ hello: 'world' }),
      } as any)
      .subscribe((result) => {
        expect(result.success).toBe(true);
        expect(result.data).toEqual({ hello: 'world' });
        expect(result.meta.path).toBe('/site-config');
        expect(typeof result.meta.timestamp).toBe('string');
        done();
      });
  });

  it('keeps payload untouched when already in ApiResponseDto format', (done) => {
    const interceptor = new ApiResponseInterceptor<string>();
    const response = {
      success: true,
      data: 'ok',
      meta: {
        timestamp: new Date().toISOString(),
        path: '/health',
      },
    };

    const context = {
      switchToHttp: () => ({
        getRequest: () => ({
          originalUrl: '/health',
          url: '/health',
        }),
      }),
    } as unknown as ExecutionContext;

    interceptor
      .intercept(context, {
        handle: () => of(response),
      } as any)
      .subscribe((result) => {
        expect(result).toBe(response);
        done();
      });
  });

  it('maps paginated payload into data + meta.pagination', (done) => {
    const interceptor = new ApiResponseInterceptor<Array<{ id: number }>>();
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({
          originalUrl: '/products?offset=20&limit=20',
          url: '/products?offset=20&limit=20',
        }),
      }),
    } as unknown as ExecutionContext;

    interceptor
      .intercept(context, {
        handle: () =>
          of({
            items: [{ id: 11 }],
            pagination: {
              page: 2,
              totalPages: 5,
              pageSize: 20,
              totalItems: 100,
            },
          }),
      } as any)
      .subscribe((result) => {
        expect(result.success).toBe(true);
        expect(result.data).toEqual([{ id: 11 }]);
        expect(result.meta.path).toBe('/products?offset=20&limit=20');
        expect(result.meta.pagination).toEqual({
          page: 2,
          totalPages: 5,
          pageSize: 20,
          totalItems: 100,
        });
        done();
      });
  });
});

describe('ApiExceptionFilter', () => {
  it('formats HttpException into ApiResponseDto error payload', () => {
    const filter = new ApiExceptionFilter();
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });

    const host = {
      switchToHttp: () => ({
        getRequest: () => ({
          originalUrl: '/products',
          url: '/products',
        }),
        getResponse: () => ({ status }),
      }),
    } as unknown as ArgumentsHost;

    filter.catch(new BadRequestException('invalid payload'), host);

    expect(status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        data: null,
        error: expect.objectContaining({
          message: 'invalid payload',
        }),
        meta: expect.objectContaining({
          path: '/products',
        }),
      }),
    );
  });
});
