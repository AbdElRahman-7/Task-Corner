import { IsEmail, IsString, IsNotEmpty, MinLength } from 'class-validator';

export class RegisterAuthDto {
  @IsString()
  @IsNotEmpty()
  declare username: string;

  @IsEmail()
  declare email: string;

  @IsString()
  @MinLength(8)
  declare password: string;
}

export class LoginAuthDto {
  @IsEmail()
  declare email: string;

  @IsString()
  @IsNotEmpty()
  declare password: string;
}

export class EmailTokenDto {
  @IsString()
  @IsNotEmpty()
  declare token: string;
}

export class EmailRequestDto {
  @IsEmail()
  declare email: string;
}

export class PasswordResetDto extends EmailTokenDto {
  @IsString()
  @MinLength(8)
  declare password: string;
}
