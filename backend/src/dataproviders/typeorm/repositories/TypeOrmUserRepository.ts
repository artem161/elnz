import { Repository } from 'typeorm';
import { User } from '../../../core/users/entities/User.js';
import { UserRepository } from '../../../core/users/repositories/UserRepository.js';
import { UserEntity } from '../entities/UserEntity.js';

export class TypeOrmUserRepository implements UserRepository {
  constructor(private repo: Repository<UserEntity>) {}

  async create(username: string, displayName: string, passwordHash: string): Promise<User> {
    const entity = this.repo.create({
      username,
      displayName,
      passwordHash,
    });
    const saved = await this.repo.save(entity);

    return saved.toDomain();
  }

  async findByUsername(username: string): Promise<User | null> {
    const found = await this.repo.findOne({ where: { username } });

    return found ? found.toDomain() : null;
  }

  async findById(id: number): Promise<User | null> {
    const found = await this.repo.findOne({ where: { id } });

    return found ? found.toDomain() : null;
  }

  async updateDisplayName(id: number, displayName: string): Promise<void> {
    await this.repo.update({ id }, { displayName });
  }

  async updatePasswordHash(id: number, passwordHash: string): Promise<void> {
    await this.repo.update({ id }, { passwordHash });
  }

  async deleteById(id: number): Promise<void> {
    await this.repo.delete({ id });
  }

  async countAll(): Promise<number> {
    return this.repo.count();
  }
}


