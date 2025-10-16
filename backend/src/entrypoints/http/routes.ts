import { Router, type Request, type Response, type NextFunction } from 'express';
import { RegisterUser } from '../../core/users/use-cases/RegisterUser.js';
import { LoginUser } from '../../core/users/use-cases/LoginUser.js';
import { GetMe } from '../../core/users/use-cases/GetMe.js';
import { UpdateMe } from '../../core/users/use-cases/UpdateMe.js';
import { DeleteMe } from '../../core/users/use-cases/DeleteMe.js';
import { GetUserCount } from '../../core/stats/use-cases/GetUserCount.js';
import { authMiddleware, AuthedRequest } from './middleware/auth.js';
import { AppError } from '../../core/shared/errors/AppError.js';
import { validateBody } from './middleware/validate.js';
import { LoginInputDto, RegisterInputDto, type TokenResponseDto } from './dto/AuthDtos.js';
import { UpdateMeInputDto, toMeResponseDto, type MeResponseDto } from './dto/UserDtos.js';
import { type StatsResponseDto } from './dto/StatsDtos.js';
import { CreateCareRequest } from '../../core/care-requests/use-cases/CreateCareRequest.js';
import { CreateCareRequestInputDto, toCareRequestResponseDto, type CareRequestResponseDto } from './dto/CareRequestDtos.js';
import { CareKind } from '../../core/care-requests/entities/enums/CareKind.js';
import { GetOpenCareRequests } from '../../core/care-requests/use-cases/GetOpenCareRequests.js';
import { GetCareRequestById } from '../../core/care-requests/use-cases/GetCareRequestById.js';
import { ApplyToCareRequest } from '../../core/care-requests/use-cases/ApplyToCareRequest.js';

export function createRoutes(
  registerUser: RegisterUser,
  loginUser: LoginUser,
  getMe: GetMe,
  updateMe: UpdateMe,
  deleteMe: DeleteMe,
  getUserCount: GetUserCount,
  createCareRequest: CreateCareRequest,
  getOpenCareRequests: GetOpenCareRequests,
  getCareRequestById: GetCareRequestById,
  applyToCareRequest: ApplyToCareRequest,
  auth: ReturnType<typeof authMiddleware>
) {
  const router = Router();

  router.get('/health', (_req, res) => res.json({ ok: true }));

  router.get('/public/stats', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const userCount = await getUserCount.execute();
      const response: StatsResponseDto = { userCount: userCount };
      res.json(response);
    } catch (e) { next(e); }
  });
  router.post('/auth/register', validateBody(RegisterInputDto), async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username, displayName, password } = req.body as RegisterInputDto;
      const token = await registerUser.execute(username, displayName, password);
      const response: TokenResponseDto = { token };
      res.status(201).json(response);
    } catch (e) { next(e); }
  });
  router.post('/auth/login', validateBody(LoginInputDto), async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username, password } = req.body as LoginInputDto;
      const token = await loginUser.execute(username, password);
      const response: TokenResponseDto = { token };
      res.json(response);
    } catch (e) { next(e); }
  });

  router.post('/care-requests', validateBody(CreateCareRequestInputDto), async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { kind, startAt, endAt, clientName, extraInfo } = req.body as CreateCareRequestInputDto;
      const kindEnum = kind === 'household' ? CareKind.Household : CareKind.Medical;
      const created = await createCareRequest.execute(
        kindEnum,
        new Date(startAt),
        new Date(endAt),
        clientName,
        extraInfo ?? ''
      );
      res.status(201).json({ id: created.id });
    } catch (e) { next(e); }
  });

  router.get('/care-requests/open', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const open = await getOpenCareRequests.execute();
      const response: CareRequestResponseDto[] = open.map(toCareRequestResponseDto);
      res.json(response);
    } catch (e) { next(e); }
  });

  router.get('/care-requests/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ error: 'invalid_id' });
      }

      const cr = await getCareRequestById.execute(id);
      const response: CareRequestResponseDto = toCareRequestResponseDto(cr);
      res.json(response);
    } catch (e) { next(e); }
  });

  router.post('/care-requests/:id/apply', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ error: 'invalid_id' });
      }
      
      await applyToCareRequest.execute(id);
      res.status(204).send();
    } catch (e) { next(e); }
  });

  router.get('/users/me', auth, async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const user = await getMe.execute(req.userId!);
      const response: MeResponseDto = toMeResponseDto(user);
      res.json(response);
    } catch (e) { next(e); }
  });
  router.patch('/users/me', auth, validateBody(UpdateMeInputDto), async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const { displayName, password } = req.body as UpdateMeInputDto;
      await updateMe.execute(req.userId!, displayName ?? null, password ?? null);
      res.json({ ok: true });
    } catch (e) { next(e); }
  });
  router.delete('/users/me', auth, async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
        await deleteMe.execute(req.userId!);
        res.status(204).send();
    } catch (e) { next(e); }
  });

  router.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
        return res.status(err.status).json({ error: err.code });
    }

    console.error(err);
    res.status(500).json({ error: 'internal_error' });
  });

  return router;
}
