import { UserRepository } from '../repositories/UserRepository.js';
import { PasswordHasher } from '../services/PasswordHasher.js';
import { TokenService } from '../services/TokenService.js';
import { Errors } from '../../shared/errors/AppError.js';

export class LoginUser {
  constructor(
      private repo: UserRepository,
      private hasher: PasswordHasher,
      private tokens: TokenService
  ) {}

  async execute(username: string, password: string): Promise<string> {
    if (!username || !password) {
        throw Errors.MissingFields();
    }

    const user = await this.repo.findByUsername(username);

    if (!user) {
        throw Errors.InvalidCredentials();
    }

    if (!await this.hasher.verify(password, user.passwordHash)) {
        throw Errors.InvalidCredentials();
    }

    return this.tokens.sign(user.id);
  }
}
