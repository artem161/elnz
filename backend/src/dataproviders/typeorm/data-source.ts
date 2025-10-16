import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { UserEntity } from './entities/UserEntity.js';
import { CareRequestEntity } from './entities/CareRequestEntity.js';
import { Config } from '../../configuration/Config.js';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: Config.databaseUrl,
  entities: [UserEntity, CareRequestEntity],
  synchronize: true,
  logging: false,
});
