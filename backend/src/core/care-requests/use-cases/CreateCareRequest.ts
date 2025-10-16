import { CareKind } from '../entities/enums/CareKind.js';
import { CareRequestStatus } from '../entities/enums/CareRequestStatus.js';
import { CareRequestRepository } from '../repositories/CareRequestRepository.js';
import { Errors } from '../../shared/errors/AppError.js';

export class CreateCareRequest {
  constructor(private repo: CareRequestRepository) {}

  async execute(
    kind: CareKind,
    startAt: Date,
    endAt: Date,
    clientName: string,
    extraInfo: string
  ) {
    if (!kind || !startAt || !endAt || !clientName) {
      throw Errors.MissingFields();
    }

    return this.repo.create(
      kind,
      startAt,
      endAt,
      clientName,
      extraInfo ?? '',
      CareRequestStatus.Open
    );
  }
}
