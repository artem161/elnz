import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { RequestHandler } from 'express';

export function validateBody<T>(cls: new () => T): RequestHandler {
  return async (req, res, next) => {
    const instance = plainToInstance(cls, req.body);
    const errors = await validate(instance, { whitelist: true, forbidNonWhitelisted: true });

    if (errors.length > 0) {
      const messages = errors.map((e) => Object.values(e.constraints || {})).flat();
      return res.status(400).json({ error: 'validation_error', messages });
    }

    req.body = instance as any;
    next();
  };
}


