import { IsString, IsOptional, IsDateString } from 'class-validator';

export class CreateSprintDto {
  @IsString()
  name: string;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;

  @IsString()
  @IsOptional()
  goal?: string;
}
