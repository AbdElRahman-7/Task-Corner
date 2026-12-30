import { IsEmail, IsString, IsNotEmpty, MinLength } from 'class-validator';

export class RegisterAuthDto {
  @IsString()
  @IsNotEmpty()
  declare username: string;

  @IsEmail()
  declare email: string;

  @IsString()
  @MinLength(6)
  declare password: string;
}

export class LoginAuthDto {
  @IsEmail()
  declare email: string;

  @IsString()
  @IsNotEmpty()
  declare password: string;
}
