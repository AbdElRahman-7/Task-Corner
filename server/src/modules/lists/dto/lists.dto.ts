import { IsString, IsNotEmpty } from 'class-validator';

export class CreateListDto {
  @IsString()
  @IsNotEmpty()
  declare boardId: string;

  @IsString()
  @IsNotEmpty()
  declare title: string;
}

export class UpdateListDto {
  @IsString()
  @IsNotEmpty()
  declare title: string;
}
