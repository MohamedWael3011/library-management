import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsISBN,
  IsString,
  Matches,
  Min,
  MinLength,
} from 'class-validator';

export class CreateBookRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  title: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  author: string;

  @ApiProperty()
  @IsISBN()
  isbn: string;

  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  availableQuantity: number;

  @ApiProperty({ example: 'A1', description: 'Letters followed by numbers' })
  @IsString()
  @Matches(/^[A-Za-z]+\d+$/, {
    message: 'shelfLocation must be alphabet followed by number (e.g. A1, B12)',
  })
  shelfLocation: string;
}
