import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { UserEntity } from './entities/UserEntity.js';
import { Config } from '../../configuration/Config.js';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: Config.databaseUrl,
  entities: [UserEntity],
  synchronize: true,
  logging: false,
});


