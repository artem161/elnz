import { UserRepository } from '../repositories/UserRepository.js';
import { PasswordHasher } from '../services/PasswordHasher.js';
import { Errors } from '../../shared/errors/AppError.js';

export class UpdateMe {
  constructor(private repo: UserRepository, private hasher: PasswordHasher) {}

  async execute(userId: number, displayName: string | null, password: string | null): Promise<void> {
    const user = await this.repo.findById(userId);

    if (!user) {
        throw Errors.NotFound();
    }

    if (!displayName && !password) {
        throw Errors.MissingFields();
    }

    if (displayName !== null && displayName !== undefined) {
      await this.repo.updateDisplayName(userId, displayName);
    }

    if (password !== null && password !== undefined) {
      const passwordHash = await this.hasher.hash(password);
      await this.repo.updatePasswordHash(userId, passwordHash);
    }
  }
}


