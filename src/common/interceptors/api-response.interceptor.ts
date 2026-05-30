import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiPaginationMetaDto, ApiResponseDto } from '../api-response.dto';

type PaginatedPayload<T> = {
  items: T;
  pagination: ApiPaginationMetaDto;
};

@Injectable()
export class ApiResponseInterceptor<T> implements NestInterceptor<
  T,
  ApiResponseDto<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponseDto<T>> {
    const httpContext = context.switchToHttp();
    const request = httpContext.getRequest<Request>();

    return next.handle().pipe(
      map((data) => {
        if (this.isApiResponseDto(data)) {
          return data;
        }

        if (this.isPaginatedPayload(data)) {
          return {
            success: true,
            data: data.items,
            meta: {
              timestamp: new Date().toISOString(),
              path: request.originalUrl ?? request.url,
              pagination: data.pagination,
            },
          };
        }

        return {
          success: true,
          data: data ?? null,
          meta: {
            timestamp: new Date().toISOString(),
            path: request.originalUrl ?? request.url,
          },
        };
      }),
    );
  }

  private isApiResponseDto(value: unknown): value is ApiResponseDto<T> {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const maybeResponse = value as Partial<ApiResponseDto<T>>;

    return (
      typeof maybeResponse.success === 'boolean' &&
      Object.prototype.hasOwnProperty.call(maybeResponse, 'data') &&
      !!maybeResponse.meta &&
      typeof maybeResponse.meta.path === 'string' &&
      typeof maybeResponse.meta.timestamp === 'string'
    );
  }

  private isPaginatedPayload(value: unknown): value is PaginatedPayload<T> {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const payload = value as Partial<PaginatedPayload<T>>;
    const pagination = payload.pagination as
      | Partial<ApiPaginationMetaDto>
      | undefined;

    return (
      Object.prototype.hasOwnProperty.call(payload, 'items') &&
      !!pagination &&
      typeof pagination.page === 'number' &&
      typeof pagination.totalPages === 'number' &&
      typeof pagination.pageSize === 'number' &&
      typeof pagination.totalItems === 'number'
    );
  }
}
