import type { CareRequest } from '../entities/CareRequest.js';
import { CareRequestRepository } from '../repositories/CareRequestRepository.js';
import { Errors } from '../../shared/errors/AppError.js';

export class GetCareRequestById {
  constructor(private repo: CareRequestRepository) {}

  async execute(id: number): Promise<CareRequest> {
    const found = await this.repo.findById(id);

    if (!found) {
        throw Errors.NotFound();
    }

    return found;
  }
}
