import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/guards/roles.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { MainSwagger } from '../decorators/mainSwagger.decorator';
import { BooksService } from './books.service';
import { BookResponseDto } from './dto/bookResponse.dto';
import { CreateBookRequestDto } from './dto/createBookRequest.dto';
import { SearchBooksRequestDto } from './dto/searchBooksRequest.dto';
import { UpdateBookRequestDto } from './dto/updateBookRequest.dto';
import { Role } from '@prisma/client';

@ApiTags('Books')
@ApiBearerAuth('access_token')
@Controller('books')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.LIBRARIAN, Role.BORROWER)
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Post()
  @Roles(Role.ADMIN, Role.LIBRARIAN)
  @MainSwagger({
    responseType: BookResponseDto,
    summary: 'Create a book',
    _201Description: 'Book created successfully',
  })
  @ApiBody({ type: CreateBookRequestDto })
  create(@Body() dto: CreateBookRequestDto) {
    return this.booksService.create(dto);
  }

  @Get('search')
  @MainSwagger({
    responseType: BookResponseDto,
    summary: 'Search books by title, author, or ISBN',
    _200Description: 'List of matching books',
  })
  @ApiOkResponse({ type: [BookResponseDto] })
  search(@Query() search: SearchBooksRequestDto) {
    return this.booksService.findAll(search);
  }

  @Get()
  @MainSwagger({
    responseType: BookResponseDto,
    summary: 'List all books',
    _200Description: 'List of books',
  })
  @ApiOkResponse({ type: [BookResponseDto] })
  findAll(@Query() search: SearchBooksRequestDto) {
    return this.booksService.findAll(search);
  }

  @Get(':id')
  @MainSwagger({
    responseType: BookResponseDto,
    summary: 'Get book by ID',
    _200Description: 'Book details',
  })
  @ApiParam({ name: 'id' })
  findOne(@Param('id') id: string) {
    return this.booksService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.LIBRARIAN)
  @MainSwagger({
    responseType: BookResponseDto,
    summary: 'Update a book',
    _200Description: 'Book updated successfully',
  })
  @ApiParam({ name: 'id' })
  @ApiBody({ type: UpdateBookRequestDto })
  update(@Param('id') id: string, @Body() dto: UpdateBookRequestDto) {
    return this.booksService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.LIBRARIAN)
  @MainSwagger({
    responseType: BookResponseDto,
    summary: 'Delete a book',
    _200Description: 'Book deleted successfully',
  })
  @ApiParam({ name: 'id' })
  remove(@Param('id') id: string) {
    return this.booksService.remove(id);
  }
}
