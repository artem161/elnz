import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
import type { CareRequest } from '../../../core/care-requests/entities/CareRequest.js';
import { CareKind } from '../../../core/care-requests/entities/enums/CareKind.js';
import { CareRequestStatus } from '../../../core/care-requests/entities/enums/CareRequestStatus.js';

@Entity({ name: 'care_requests' })
export class CareRequestEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'text' })
  kind!: CareKind;

  @Column({ name: 'start_at', type: 'timestamptz' })
  startAt!: Date;

  @Column({ name: 'end_at', type: 'timestamptz' })
  endAt!: Date;

  @Column({ name: 'client_name', type: 'text' })
  clientName!: string;

  @Column({ name: 'extra_info', type: 'text', default: '' })
  extraInfo!: string;

  @Column({ type: 'text' })
  status!: CareRequestStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  toDomain(): CareRequest {
    return {
      id: this.id,
      kind: this.kind,
      startAt: this.startAt,
      endAt: this.endAt,
      clientName: this.clientName,
      extraInfo: this.extraInfo,
      status: this.status,
    };
  }
}
