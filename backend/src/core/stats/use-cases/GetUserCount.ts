import { UserRepository } from '../../users/repositories/UserRepository.js';

export class GetUserCount {
  constructor(private repo: UserRepository) {}

  async execute(): Promise<number> {
    return await this.repo.countAll()
  }
}
