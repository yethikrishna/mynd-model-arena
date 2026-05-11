// ==============================================
// MYND Model Arena - Fastify Server Entry Point
// ==============================================

import fastify from 'fastify';
import { env } from './config/env';
import { registerPlugins } from './plugins';
import { registerRoutes } from './modules';
import { registerWebSocket } from './websocket';

const server = fastify({
  logger: {
    level: env.LOG_LEVEL,
    transport: env.NODE_ENV === 'development' ? {
      target: 'pino-pretty',
      options: {
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname'
      }
    } : undefined
  }
});

async function startServer() {
  try {
    // Register core plugins
    await registerPlugins(server);
    
    // Register API routes
    await registerRoutes(server);
    
    // Register WebSocket handlers
    await registerWebSocket(server);
    
    // Health check
    server.get('/health', async () => {
      return {
        status: 'ok',
        timestamp: new Date().toISOString(),
        service: 'mynd-model-arena-api'
      };
    });
    
    // Start server
    await server.listen({
      host: env.API_HOST,
      port: env.API_PORT
    });
    
    console.log(`
╔══════════════════════════════════════════════════════════════╗
║           MYND Model Arena API Server Started               ║
╠══════════════════════════════════════════════════════════════╣
║  Environment: ${env.NODE_ENV.padEnd(47)}║
║  Host: ${env.API_HOST.padEnd(52)}║
║  Port: ${String(env.API_PORT).padEnd(52)}║
║  API: http://${env.API_HOST === '0.0.0.0' ? 'localhost' : env.API_HOST}:${env.API_PORT}           ║
║  Docs: http://${env.API_HOST === '0.0.0.0' ? 'localhost' : env.API_HOST}:${env.API_PORT}/docs     ║
╚══════════════════════════════════════════════════════════════╝
    `);
    
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  await server.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...');
  await server.close();
  process.exit(0);
});

startServer();
