import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  declare listId: string;

  @IsString()
  @IsNotEmpty()
  declare title: string;

  @IsOptional()
  @IsNumber()
  declare order?: number;
}

export class MoveTaskDto {
  @IsString()
  @IsNotEmpty()
  declare toListId: string;

  @IsNumber()
  declare newIndex: number;
}

export class TaskChecklistItemDto {
  @IsString()
  @IsNotEmpty()
  declare id: string;

  @IsString()
  declare text: string;

  @IsBoolean()
  declare done: boolean;
}

export class TaskAssignmentPermissionsDto {
  @IsOptional()
  @IsBoolean()
  declare allActions?: boolean;

  @IsOptional()
  @IsBoolean()
  declare reorder?: boolean;

  @IsOptional()
  @IsBoolean()
  declare moveTask?: boolean;
}

export class TaskAssignmentUpdateDto {
  @Transform(({ value }) => (value && typeof value === 'object' ? value._id : value))
  @IsMongoId()
  declare user: string;

  @IsIn(['viewer', 'commenter', 'editor'])
  declare role: 'viewer' | 'commenter' | 'editor';

  @IsOptional()
  @ValidateNested()
  @Type(() => TaskAssignmentPermissionsDto)
  declare permissions?: TaskAssignmentPermissionsDto;
}

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  declare title?: string;

  @IsOptional()
  @IsString()
  declare description?: string;

  @IsOptional()
  @IsIn(['low', 'medium', 'high'])
  declare priority?: 'low' | 'medium' | 'high';

  @IsOptional()
  @IsString()
  declare dueDate?: string | null;

  @IsOptional()
  @IsString()
  declare assignee?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  declare labels?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TaskChecklistItemDto)
  declare checklist?: TaskChecklistItemDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TaskAssignmentUpdateDto)
  declare assignments?: TaskAssignmentUpdateDto[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  declare progress?: number;

  @IsOptional()
  @IsString()
  declare status?: string;

  @IsOptional()
  @IsBoolean()
  declare autoDone?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  declare order?: number;
}
