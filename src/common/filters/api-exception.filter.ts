import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiResponseDto } from '../api-response.dto';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const { message, code } = this.extractError(exception, status);

    const payload: ApiResponseDto<null> = {
      success: false,
      data: null,
      error: {
        code,
        message,
      },
      meta: {
        timestamp: new Date().toISOString(),
        path: request.originalUrl ?? request.url,
      },
    };

    response.status(status).json(payload);
  }

  private extractError(
    exception: unknown,
    status: number,
  ): { message: string; code?: string } {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();

      if (typeof response === 'string') {
        return {
          message: response,
          code: HttpStatus[status],
        };
      }

      if (response && typeof response === 'object') {
        const body = response as {
          message?: string | string[];
          error?: string;
          code?: string;
        };

        const message = Array.isArray(body.message)
          ? body.message.join(', ')
          : (body.message ?? exception.message);

        return {
          message,
          code: body.code ?? body.error ?? HttpStatus[status],
        };
      }

      return {
        message: exception.message,
        code: HttpStatus[status],
      };
    }

    if (exception instanceof Error) {
      return {
        message: exception.message,
        code: HttpStatus[status],
      };
    }

    return {
      message: 'Internal server error',
      code: HttpStatus[status],
    };
  }
}
