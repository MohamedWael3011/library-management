import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsISBN, IsOptional, IsString, MinLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/paginationQuery.dto';

export class SearchBooksRequestDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  author?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsISBN()
  isbn?: string;
}
