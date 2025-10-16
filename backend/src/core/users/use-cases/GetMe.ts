import { UserRepository } from '../repositories/UserRepository.js';
import { Errors } from '../../shared/errors/AppError.js';
import { User } from "../entities/User.js";

export class GetMe {
  constructor(private repo: UserRepository) {}

  async execute(userId: number): Promise<User> {
    const user = await this.repo.findById(userId);

    if (!user) {
        throw Errors.NotFound();
    }

    return user;
  }
}
