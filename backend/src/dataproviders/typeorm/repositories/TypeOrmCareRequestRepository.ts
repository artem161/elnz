import { Repository } from 'typeorm';
import { CareRequest } from '../../../core/care-requests/entities/CareRequest.js';
import { CareKind } from '../../../core/care-requests/entities/enums/CareKind.js';
import { CareRequestStatus } from '../../../core/care-requests/entities/enums/CareRequestStatus.js';
import { CareRequestRepository } from '../../../core/care-requests/repositories/CareRequestRepository.js';
import { CareRequestEntity } from '../entities/CareRequestEntity.js';

export class TypeOrmCareRequestRepository implements CareRequestRepository {
  constructor(private repo: Repository<CareRequestEntity>) {}

  async create(
    kind: CareKind,
    startAt: Date,
    endAt: Date,
    clientName: string,
    extraInfo: string,
    status: CareRequestStatus
  ): Promise<CareRequest> {
    const entity = this.repo.create({
      kind,
      startAt,
      endAt,
      clientName,
      extraInfo,
      status,
    });
    const saved = await this.repo.save(entity);

    return saved.toDomain();
  }

  async findById(id: number): Promise<CareRequest | null> {
    const found = await this.repo.findOne({ where: { id } });

    return found ? found.toDomain() : null;
  }

  async updateStatus(id: number, status: CareRequestStatus): Promise<void> {
    await this.repo.update({ id }, { status });
  }

  async findOpen() {
    const entities = await this.repo.find({ where: { status: CareRequestStatus.Open }, order: { startAt: 'ASC' } });

    return entities.map((e) => e.toDomain());
  }
}
