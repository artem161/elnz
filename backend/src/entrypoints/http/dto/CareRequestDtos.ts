import { IsIn, IsISO8601, IsOptional, IsString } from 'class-validator';
import { CareKind } from '../../../core/care-requests/entities/enums/CareKind.js';
import { CareRequestStatus } from '../../../core/care-requests/entities/enums/CareRequestStatus.js';
import type { CareRequest } from '../../../core/care-requests/entities/CareRequest.js';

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

export type CareRequestResponseDto = {
  id: number;
  kind: 'household' | 'medical';
  startAt: string;
  endAt: string;
  clientName: string;
  extraInfo: string;
  status: 'open' | 'closed';
};

export function toCareRequestResponseDto(c: CareRequest): CareRequestResponseDto {
  return {
    id: c.id,
    kind: c.kind === CareKind.Household ? 'household' : 'medical',
    startAt: c.startAt.toISOString(),
    endAt: c.endAt.toISOString(),
    clientName: c.clientName,
    extraInfo: c.extraInfo,
    status: c.status === CareRequestStatus.Open ? 'open' : 'closed',
  };
}
