import { CareKind } from './enums/CareKind.js';
import { CareRequestStatus } from './enums/CareRequestStatus.js';

export interface CareRequest {
  id: number;
  kind: CareKind;
  startAt: Date;
  endAt: Date;
  clientName: string;
  extraInfo: string;
  status: CareRequestStatus;
}
