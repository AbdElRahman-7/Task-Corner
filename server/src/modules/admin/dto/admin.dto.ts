import { IsArray, IsEmail, IsIn, IsOptional, IsString } from 'class-validator';

export class AdminCreateUserDto {
  @IsOptional()
  @IsString()
  declare username?: string;

  @IsOptional()
  @IsEmail()
  declare email?: string;

  @IsOptional()
  @IsString()
  declare password?: string;

  @IsOptional()
  @IsString()
  declare boardId?: string;

  @IsOptional()
  @IsIn(['user', 'admin'])
  declare role?: string;

  @IsOptional()
  @IsIn(['active', 'disabled'])
  declare status?: string;
}

export class AdminSendInviteDto {
  @IsOptional()
  @IsEmail()
  declare email?: string;
}

export class AdminBulkDeleteUsersDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  declare ids?: string[];
}

export class AdminUpdateUserDto {
  @IsOptional()
  @IsString()
  declare username?: string;

  @IsOptional()
  @IsEmail()
  declare email?: string;
}

export class AdminUpdateUserBoardRoleDto {
  @IsOptional()
  @IsIn(['viewer', 'editor'])
  declare role?: string;
}
