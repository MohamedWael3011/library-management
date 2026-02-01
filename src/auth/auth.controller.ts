import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { AuthTokenResponseDto } from './dto/authTokenResponse.dto';
import { LoginRequestDto } from './dto/login.dto';
import { MainSwagger } from '../decorators/mainSwagger.decorator';
import { RegisterRequestDto } from './dto/register.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @MainSwagger({
    responseType: AuthTokenResponseDto,
    summary: 'Register a new borrower',
    _201Description: 'Borrower registered successfully',
  })
  @ApiBody({ type: RegisterRequestDto })
  register(@Body() dto: RegisterRequestDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @MainSwagger({
    responseType: AuthTokenResponseDto,
    summary: 'Login and get JWT',
    _200Description: 'Login successful',
  })
  @ApiBody({ type: LoginRequestDto })
  login(@Body() dto: LoginRequestDto) {
    return this.authService.login(dto);
  }
}
