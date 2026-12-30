import { IsEmail, IsIn, IsOptional, IsString } from 'class-validator';

export class CreateInviteDto {
  @IsEmail()
  declare email: string;

  @IsOptional()
  @IsString()
  declare boardId?: string;

  @IsOptional()
  @IsString()
  declare workspaceId?: string;

  @IsOptional()
  @IsString()
  declare taskId?: string;

  @IsOptional()
  @IsIn(['viewer', 'editor'])
  declare role?: 'viewer' | 'editor';
}
