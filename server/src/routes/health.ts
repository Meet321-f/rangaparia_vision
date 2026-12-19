import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({
    ok: true,
    status: 'healthy',
    service: 'rangparia-vision-api'
  });
});
