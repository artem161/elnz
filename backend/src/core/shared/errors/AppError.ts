export class AppError extends Error {
  public readonly code: string;
  public readonly status: number;

  constructor(code: string, message: string, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export const Errors = {
  UsernameTaken: () => new AppError('username_taken', 'Username already taken', 409),
  MissingFields: () => new AppError('missing_fields', 'Missing required fields', 400),
  InvalidCredentials: () => new AppError('invalid_credentials', 'Invalid credentials', 401),
  Unauthorized: () => new AppError('unauthorized', 'Unauthorized', 401),
  NotFound: () => new AppError('not_found', 'Resource not found', 404),
} as const;
