import { IsString, IsOptional, IsInt, IsBoolean } from 'class-validator';

export class AddStateDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsInt()
  order: number;

  @IsBoolean()
  @IsOptional()
  isInitial?: boolean;

  @IsBoolean()
  @IsOptional()
  isTerminal?: boolean;
}
