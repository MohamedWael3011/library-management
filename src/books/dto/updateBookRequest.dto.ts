import { PartialType } from '@nestjs/mapped-types';
import { CreateBookRequestDto } from './createBookRequest.dto';

export class UpdateBookRequestDto extends PartialType(CreateBookRequestDto) {}
