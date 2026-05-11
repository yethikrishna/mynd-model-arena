// ==============================================
// MYND Model Arena - Auth Routes
// ==============================================

import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { db } from '../../db';
import { eq } from 'drizzle-orm';
import { users, subscriptions } from '../../db/schema';
import { generateId, generateApiKey, hashApiKey, SUBSCRIPTION_LIMITS } from '@mynd-arena/shared';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export async function authRoutes(server: FastifyInstance) {
  // Register
  server.post('/register', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = registerSchema.parse(request.body);
      
      // Check if user exists
      const existing = await db.select().from(users).where(eq(users.email, body.email)).limit(1);
      if (existing.length > 0) {
        return reply.code(400).send({
          success: false,
          error: 'User already exists'
        });
      }

      const passwordHash = await bcrypt.hash(body.password, 12);
      const apiKey = generateApiKey();
      const apiKeyHash = hashApiKey(apiKey);

      // Create user
      const [newUser] = await db.insert(users)
        .values({
          id: generateId(),
          email: body.email,
          name: body.name,
          passwordHash,
          apiKeyHash,
          role: 'user',
          subscriptionTier: 'free'
        })
        .returning();

      // Create free subscription
      await db.insert(subscriptions).values({
        id: generateId(),
        userId: newUser.id,
        tier: 'free',
        status: 'active',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        limits: SUBSCRIPTION_LIMITS.free
      });

      const token = server.jwt.sign({
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role
      });

      return reply.code(201).send({
        success: true,
        data: {
          token,
          user: {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
            apiKey,
            subscriptionTier: newUser.subscriptionTier
          }
        }
      });
    } catch (error) {
      return reply.code(400).send({
        success: false,
        error: error instanceof Error ? error.message : 'Invalid input'
      });
    }
  });

  // Login
  server.post('/login', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = loginSchema.parse(request.body);
      
      const [user] = await db.select().from(users).where(eq(users.email, body.email)).limit(1);
      if (!user || !user.passwordHash) {
        return reply.code(401).send({
          success: false,
          error: 'Invalid credentials'
        });
      }

      const valid = await bcrypt.compare(body.password, user.passwordHash);
      if (!valid) {
        return reply.code(401).send({
          success: false,
          error: 'Invalid credentials'
        });
      }

      const token = server.jwt.sign({
        userId: user.id,
        email: user.email,
        role: user.role
      });

      return reply.send({
        success: true,
        data: {
          token,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            subscriptionTier: user.subscriptionTier
          }
        }
      });
    } catch (error) {
      return reply.code(400).send({
        success: false,
        error: error instanceof Error ? error.message : 'Invalid input'
      });
    }
  });

  // Me
  server.get('/me', { preHandler: [server.authenticate as any] }, async (request: any, reply: FastifyReply) => {
    const [user] = await db.select().from(users).where(eq(users.id, request.user.userId)).limit(1);
    if (!user) {
      return reply.code(404).send({ success: false, error: 'User not found' });
    }

    return reply.send({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        subscriptionTier: user.subscriptionTier
      }
    });
  });

  // Generate new API key
  server.post('/api-key', { preHandler: [server.authenticate as any] }, async (request: any, reply: FastifyReply) => {
    const apiKey = generateApiKey();
    const apiKeyHash = hashApiKey(apiKey);

    await db.update(users)
      .set({ apiKeyHash, updatedAt: new Date() })
      .where(eq(users.id, request.user.userId));

    return reply.send({
      success: true,
      data: { apiKey }
    });
  });
}
