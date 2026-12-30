import { IsEmail, IsString, IsNotEmpty } from 'class-validator';

export class RegisterAuthDto {
  @IsString()
  @IsNotEmpty()
  declare username: string;

  @IsEmail()
  declare email: string;

  @IsString()
  @IsNotEmpty()
  declare password: string;
}

export class LoginAuthDto {
  @IsEmail()
  declare email: string;

  @IsString()
  @IsNotEmpty()
  declare password: string;
}
