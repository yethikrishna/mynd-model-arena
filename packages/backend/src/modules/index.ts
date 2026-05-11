// ==============================================
// MYND Model Arena - API Routes Index
// ==============================================

import type { FastifyInstance } from 'fastify';
import { authRoutes } from './auth/routes';
import { modelsRoutes } from './models/routes';
import { battlesRoutes } from './battles/routes';
import { tournamentsRoutes } from './tournaments/routes';
import { leaderboardsRoutes } from './leaderboards/routes';
import { subscriptionsRoutes } from './subscriptions/routes';

export async function registerRoutes(server: FastifyInstance) {
  // API v1 prefix
  server.register(async (api) => {
    api.addHook('preHandler', (request, reply, done) => {
      reply.header('X-API-Version', 'v1');
      done();
    });

    // Auth routes (public)
    api.register(authRoutes, { prefix: '/auth' });

    // Protected routes
    api.addHook('preHandler', server.authenticate as any);

    api.register(modelsRoutes, { prefix: '/models' });
    api.register(battlesRoutes, { prefix: '/battles' });
    api.register(tournamentsRoutes, { prefix: '/tournaments' });
    api.register(leaderboardsRoutes, { prefix: '/leaderboards' });
    api.register(subscriptionsRoutes, { prefix: '/subscriptions' });

  }, { prefix: '/api/v1' });
}
