import { CareRequestRepository } from '../repositories/CareRequestRepository.js';
import { AppError, Errors } from '../../shared/errors/AppError.js';
import { CareRequestStatus } from '../entities/enums/CareRequestStatus.js';

export class ApplyToCareRequest {
  constructor(private repo: CareRequestRepository) {}

  async execute(careRequestId: number): Promise<void> {
    const careRequest = await this.repo.findById(careRequestId);

    if (!careRequest) {
      throw Errors.NotFound();
    }

    if (careRequest.status === CareRequestStatus.Closed) {
      throw new AppError('care_request_closed', 'Care request is already closed', 409);
    }

    await this.repo.updateStatus(careRequestId, CareRequestStatus.Closed);
  }
}
