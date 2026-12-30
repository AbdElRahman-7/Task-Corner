import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  IsNotEmpty,
  ValidateNested,
} from 'class-validator';

export class BoardMemberInputDto {
  @IsOptional()
  @IsEmail()
  declare email?: string;

  @IsOptional()
  @IsString()
  declare name?: string;

  @IsOptional()
  @IsIn(['viewer', 'editor'])
  declare role?: 'viewer' | 'editor';
}

export class CreateBoardDto {
  @IsString()
  @IsNotEmpty()
  declare title: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BoardMemberInputDto)
  declare members?: BoardMemberInputDto[];
}

export class UpdateBoardDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  declare title?: string;

  @IsOptional()
  @IsBoolean()
  declare isArchived?: boolean;
}

export class UpdateBoardMemberRoleDto {
  @IsIn(['viewer', 'editor'])
  declare role: string;
}
