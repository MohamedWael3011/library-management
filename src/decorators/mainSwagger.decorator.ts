import { applyDecorators, Type } from '@nestjs/common';
import {
  ApiBadGatewayResponse,
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

class MainSwaggerDto {
  responseType: Type<unknown>;

  summary: string;

  _200Description?: string;

  _201Description?: string;

  _404Description?: string;

  _400Description?: string;
}

export function MainSwagger({
  responseType,
  summary,
  _200Description = '',
  _201Description = 'Resource Created Successfully',
  _404Description = 'Resource Not Found',
  _400Description = 'Bad Request',
}: MainSwaggerDto) {
  return applyDecorators(
    ApiOperation({
      summary,
    }),
    ApiOkResponse({
      description: _200Description,
      type: responseType,
    }),
    ApiCreatedResponse({
      description: _201Description,
      type: responseType,
    }),
    ApiNotFoundResponse({
      description: _404Description,
    }),
    ApiBadRequestResponse({
      description: _400Description,
    }),
    ApiUnauthorizedResponse({
      description: 'Unauthorized Request',
    }),
    ApiInternalServerErrorResponse({
      description: 'Unhandled Exception: Internal server error',
    }),
    ApiBadGatewayResponse({
      description: 'Bad Gateway',
    }),
  );
}
