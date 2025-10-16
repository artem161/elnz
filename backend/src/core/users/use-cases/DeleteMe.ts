import { UserRepository } from '../repositories/UserRepository.js';
import { Errors } from '../../shared/errors/AppError.js';

export class DeleteMe {
  constructor(private repo: UserRepository) {}

  async execute(userId: number): Promise<void> {
    const user = await this.repo.findById(userId);

    if (!user) {
        throw Errors.NotFound();
    }

    return await this.repo.deleteById(userId);
  }
}
