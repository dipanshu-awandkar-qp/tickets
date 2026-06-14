import { IsString, IsOptional } from 'class-validator';

export class AddTransitionDto {
  @IsString()
  fromStateId: string;

  @IsString()
  toStateId: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;
}
