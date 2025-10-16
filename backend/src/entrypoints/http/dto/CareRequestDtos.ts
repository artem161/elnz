import { IsIn, IsISO8601, IsOptional, IsString } from 'class-validator';

export class CreateCareRequestInputDto {
  @IsIn(['household', 'medical'])
  kind!: 'household' | 'medical';

  @IsISO8601()
  startAt!: string;

  @IsISO8601()
  endAt!: string;

  @IsString()
  clientName!: string;

  @IsOptional()
  @IsString()
  extraInfo?: string;
}
