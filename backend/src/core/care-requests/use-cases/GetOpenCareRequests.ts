import { CareRequest } from '../entities/CareRequest.js';
import { CareRequestRepository } from '../repositories/CareRequestRepository.js';

export class GetOpenCareRequests {
  constructor(private repo: CareRequestRepository) {}

  async execute(): Promise<CareRequest[]> {
    return this.repo.findOpen();
  }
}
