import { User } from '../entities/User.js';

export interface UserRepository {
  create(username: string, displayName: string, passwordHash: string): Promise<User>;
  findByUsername(username: string): Promise<User | null>;
  findById(id: number): Promise<User | null>;
  updateDisplayName(id: number, displayName: string): Promise<void>;
  updatePasswordHash(id: number, passwordHash: string): Promise<void>;
  deleteById(id: number): Promise<void>;
  countAll(): Promise<number>;
}
