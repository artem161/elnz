import jwt from 'jsonwebtoken';
import { TokenService } from '../../core/users/services/TokenService.js';

export class JwtTokenService implements TokenService {
  private readonly secret: string;

  constructor(secret: string) {
    this.secret = secret;
  }

  sign(userId: number): string {
    return jwt.sign({ sub: userId }, this.secret, { expiresIn: '7d' });
  }

  verify(token: string): number {
    const decoded = jwt.verify(token, this.secret);

    if (typeof decoded === 'object' && decoded !== null && 'sub' in decoded) {
      const sub: unknown = (decoded as any).sub;
      const id = typeof sub === 'string' ? Number.parseInt(sub, 10) : Number(sub);

      if (Number.isFinite(id)) {
          return id;
      }
    }

    throw new Error('invalid_token');
  }
}


