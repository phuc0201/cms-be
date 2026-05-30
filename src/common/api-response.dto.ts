export class ApiPaginationMetaDto {
  page: number;

  totalPages: number;

  pageSize: number;

  totalItems: number;
}

export class ApiMetaDto {
  timestamp: string;

  path: string;

  pagination?: ApiPaginationMetaDto;
}

export class ApiErrorDto {
  code?: string;

  message: string;
}

export class ApiResponseDto<T = unknown> {
  success: boolean;

  data: T | null;

  error?: ApiErrorDto;

  meta: ApiMetaDto;
}
