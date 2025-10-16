import express from 'express';
import cors from 'cors';
import { AppDataSource } from './dataproviders/typeorm/data-source.js';
import { TypeOrmUserRepository } from './dataproviders/typeorm/repositories/TypeOrmUserRepository.js';
import { UserEntity } from './dataproviders/typeorm/entities/UserEntity.js';
import { BcryptPasswordHasher } from './dataproviders/security/BcryptPasswordHasher.js';
import { JwtTokenService } from './dataproviders/security/JwtTokenService.js';
import { RegisterUser } from './core/users/use-cases/RegisterUser.js';
import { LoginUser } from './core/users/use-cases/LoginUser.js';
import { GetMe } from './core/users/use-cases/GetMe.js';
import { UpdateMe } from './core/users/use-cases/UpdateMe.js';
import { DeleteMe } from './core/users/use-cases/DeleteMe.js';
import { GetUserCount } from './core/stats/use-cases/GetUserCount.js';
import { CreateCareRequest } from './core/care-requests/use-cases/CreateCareRequest.js';
import { GetOpenCareRequests } from './core/care-requests/use-cases/GetOpenCareRequests.js';
import { GetCareRequestById } from './core/care-requests/use-cases/GetCareRequestById.js';
import { ApplyToCareRequest } from './core/care-requests/use-cases/ApplyToCareRequest.js';
import { authMiddleware } from './entrypoints/http/middleware/auth.js';
import { createRoutes } from './entrypoints/http/routes.js';
import { Config } from './configuration/Config.js';
import { TypeOrmCareRequestRepository } from './dataproviders/typeorm/repositories/TypeOrmCareRequestRepository.js';
import { CareRequestEntity } from './dataproviders/typeorm/entities/CareRequestEntity.js';

const app = express();
const allowedOrigins = Config.corsOrigin;
const allowAnyOrigin = allowedOrigins.includes('*');
app.use(cors({
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    if (allowAnyOrigin || !origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(null, false);
  },
}));
app.use(express.json());

const tokens = new JwtTokenService(Config.jwtSecret);
const hasher = new BcryptPasswordHasher();
const userRepo = new TypeOrmUserRepository(AppDataSource.getRepository(UserEntity));
const careRequestRepo = new TypeOrmCareRequestRepository(AppDataSource.getRepository(CareRequestEntity));

const registerUser = new RegisterUser(userRepo, hasher, tokens);
const loginUser = new LoginUser(userRepo, hasher, tokens);
const getMe = new GetMe(userRepo);
const updateMe = new UpdateMe(userRepo, hasher);
const deleteMe = new DeleteMe(userRepo);
const getUserCount = new GetUserCount(userRepo);
const createCareRequest = new CreateCareRequest(careRequestRepo);
const getOpenCareRequests = new GetOpenCareRequests(careRequestRepo);
const getCareRequestById = new GetCareRequestById(careRequestRepo);
const applyToCareRequest = new ApplyToCareRequest(careRequestRepo);

const auth = authMiddleware(tokens);

app.use('/api', createRoutes(registerUser, loginUser, getMe, updateMe, deleteMe, getUserCount, createCareRequest, getOpenCareRequests, getCareRequestById, applyToCareRequest, auth));

const port = Config.port;

async function start() {
  await AppDataSource.initialize();
  app.listen(port, () => {
    console.log(`Backend v0.0.3 listening on http://0.0.0.0:${port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
