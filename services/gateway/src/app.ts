import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { env } from './config/env.js';
import { healthRoutes } from './routes/health.routes.js';
import { jwksRoutes } from './routes/jwks.routes.js';
import { authRoutes } from './routes/auth.routes.js';
import type { AuthService } from './services/auth.service.js';

export async function buildApp(deps: {
  authService: AuthService;
}): Promise<FastifyInstance> {
  const app = Fastify({ logger: env.NODE_ENV !== 'test' });

  await app.register(cors, {
    origin: env.CORS_ORIGINS.split(',').map((o) => o.trim()),
  });

  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  await app.register(healthRoutes);
  await app.register(jwksRoutes);
  await app.register(authRoutes, { authService: deps.authService });

  return app;
}
