import { UserRepository } from '../repositories/UserRepository.js';
import { PasswordHasher } from '../services/PasswordHasher.js';
import { TokenService } from '../services/TokenService.js';
import { Errors } from '../../shared/errors/AppError.js';

export class RegisterUser {
  constructor(
      private repo: UserRepository,
      private hasher: PasswordHasher,
      private tokens: TokenService
  ) {}

  async execute(username: string, displayName: string, password: string): Promise<string> {
    if (!username || !displayName || !password) {
        throw Errors.MissingFields();
    }

    if (await this.repo.findByUsername(username)) {
        throw Errors.UsernameTaken();
    }

    const passwordHash = await this.hasher.hash(password);
    const user = await this.repo.create(username, displayName, passwordHash);

    return this.tokens.sign(user.id);
  }
}


