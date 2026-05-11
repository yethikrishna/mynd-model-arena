// ==============================================
// MYND Model Arena - Fastify Plugins
// ==============================================

import type { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import websocket from '@fastify/websocket';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { env } from '../config/env';

export async function registerPlugins(server: FastifyInstance) {
  // CORS
  await server.register(cors, {
    origin: env.NODE_ENV === 'production' 
      ? env.API_CORS_ORIGIN.split(',')
      : true,
    credentials: true
  });
  
  // JWT Authentication
  await server.register(jwt, {
    secret: env.JWT_SECRET,
    sign: {
      expiresIn: env.JWT_EXPIRES_IN
    }
  });
  
  // WebSocket
  await server.register(websocket);
  
  // Rate Limiting
  await server.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
    keyGenerator: (req) => {
      return req.headers['x-api-key'] as string || req.ip;
    },
    errorResponseBuilder: () => ({
      success: false,
      error: 'Rate limit exceeded',
      message: 'Too many requests, please try again later.'
    })
  });
  
  // Swagger/OpenAPI
  await server.register(swagger, {
    openapi: {
      info: {
        title: 'MYND Model Arena API',
        description: 'The world\'s first LLM evolutionary benchmarking platform',
        version: '1.0.0'
      },
      servers: [{
        url: `http://localhost:${env.API_PORT}`,
        description: 'Development server'
      }],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT'
          },
          apiKeyAuth: {
            type: 'apiKey',
            name: 'x-api-key',
            in: 'header'
          }
        }
      }
    }
  });
  
  await server.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: false
    }
  });
  
  // Auth decorator
  server.decorate('authenticate', async (request: any, reply: any) => {
    try {
      // Check for API key first
      const apiKey = request.headers['x-api-key'];
      if (apiKey) {
        // API key auth will be handled in route
        return;
      }
      
      // Fallback to JWT
      await request.jwtVerify();
    } catch (err) {
      reply.code(401).send({
        success: false,
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }
  });
}
