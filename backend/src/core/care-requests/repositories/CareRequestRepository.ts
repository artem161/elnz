import { CareRequest } from '../entities/CareRequest.js';
import { CareKind } from '../entities/enums/CareKind.js';
import { CareRequestStatus } from '../entities/enums/CareRequestStatus.js';

export interface CareRequestRepository {
  create(
    kind: CareKind,
    startAt: Date,
    endAt: Date,
    clientName: string,
    extraInfo: string,
    status: CareRequestStatus
  ): Promise<CareRequest>;
  findById(id: number): Promise<CareRequest | null>;
  findOpen(): Promise<CareRequest[]>;
  updateStatus(id: number, status: CareRequestStatus): Promise<void>;
}
