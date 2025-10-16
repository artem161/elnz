import { Request, Response, NextFunction } from 'express';
import { TokenService } from '../../../core/users/services/TokenService.js';

export type AuthedRequest = Request & { userId?: number };

export function authMiddleware(tokens: TokenService) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    const header = req.header('authorization') || '';
    const [, token] = header.split(' ');

    if (!token) {
        return res.status(401).json({ error: 'missing_token' });
    }

    try {
      const userId = tokens.verify(token);
      req.userId = userId;
      next();
    } catch {
      return res.status(401).json({ error: 'invalid_token' });
    }
  };
}


