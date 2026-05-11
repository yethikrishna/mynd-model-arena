// ==============================================
// MYND Model Arena - Database Schema
// Drizzle ORM PostgreSQL Schema
// ==============================================

import {
  pgTable,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  jsonb,
  uuid,
  primaryKey,
  index
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// Users
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }),
  avatarUrl: varchar('avatar_url', { length: 500 }),
  role: varchar('role', { length: 20 }).notNull().default('user'),
  subscriptionTier: varchar('subscription_tier', { length: 20 }).notNull().default('free'),
  apiKeyHash: varchar('api_key_hash', { length: 64 }),
  oauthProvider: varchar('oauth_provider', { length: 50 }),
  oauthId: varchar('oauth_id', { length: 255 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
}, (table) => [
  index('users_email_idx').on(table.email),
  index('users_api_key_hash_idx').on(table.apiKeyHash)
]);

// AI Models
export const models = pgTable('models', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  provider: varchar('provider', { length: 100 }).notNull(),
  apiEndpoint: varchar('api_endpoint', { length: 500 }),
  apiKeyEncrypted: text('api_key_encrypted'),
  description: text('description'),
  ownerId: uuid('owner_id').notNull().references(() => users.id),
  isPublic: boolean('is_public').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
}, (table) => [
  index('models_owner_id_idx').on(table.ownerId),
  index('models_is_public_idx').on(table.isPublic)
]);

// ELO Ratings (per domain)
export const eloRatings = pgTable('elo_ratings', {
  id: uuid('id').defaultRandom().primaryKey(),
  modelId: uuid('model_id').notNull().references(() => models.id),
  domain: varchar('domain', { length: 50 }).notNull(),
  rating: integer('rating').notNull().default(1500),
  battles: integer('battles').notNull().default(0),
  wins: integer('wins').notNull().default(0),
  losses: integer('losses').notNull().default(0),
  draws: integer('draws').notNull().default(0),
  lastBattleAt: timestamp('last_battle_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
}, (table) => [
  index('elo_ratings_model_id_idx').on(table.modelId),
  index('elo_ratings_domain_rating_idx').on(table.domain, table.rating.desc()),
  primaryKey({ columns: [table.modelId, table.domain] })
]);

// ELO History (time-series - will be in TimescaleDB)
export const eloHistory = pgTable('elo_history', {
  id: uuid('id').defaultRandom().primaryKey(),
  modelId: uuid('model_id').notNull().references(() => models.id),
  domain: varchar('domain', { length: 50 }).notNull(),
  rating: integer('rating').notNull(),
  battleId: uuid('battle_id').references(() => battles.id),
  recordedAt: timestamp('recorded_at').notNull().defaultNow()
}, (table) => [
  index('elo_history_model_domain_time_idx').on(table.modelId, table.domain, table.recordedAt)
]);

// Model DNA Profiles
export const modelDna = pgTable('model_dna', {
  id: uuid('id').defaultRandom().primaryKey(),
  modelId: uuid('model_id').notNull().references(() => models.id).unique(),
  vector: jsonb('vector').notNull(),
  strengths: text('strengths').array().notNull(),
  weaknesses: text('weaknesses').array().notNull(),
  overallScore: integer('overall_score').notNull(),
  percentile: integer('percentile').notNull(),
  lastUpdated: timestamp('last_updated').notNull().defaultNow(),
  createdAt: timestamp('created_at').notNull().defaultNow()
}, (table) => [
  index('model_dna_model_id_idx').on(table.modelId)
]);

// Tournaments
export const tournaments = pgTable('tournaments', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  type: varchar('type', { length: 50 }).notNull(),
  domain: varchar('domain', { length: 50 }).notNull(),
  status: varchar('status', { length: 20 }).notNull().default('draft'),
  creatorId: uuid('creator_id').notNull().references(() => users.id),
  modelIds: uuid('model_ids').array().notNull(),
  currentRound: integer('current_round').notNull().default(0),
  totalRounds: integer('total_rounds').notNull().default(0),
  startDate: timestamp('start_date'),
  endDate: timestamp('end_date'),
  winnerId: uuid('winner_id').references(() => models.id),
  bracketData: jsonb('bracket_data'),
  settings: jsonb('settings').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
}, (table) => [
  index('tournaments_creator_id_idx').on(table.creatorId),
  index('tournaments_status_idx').on(table.status),
  index('tournaments_domain_idx').on(table.domain)
]);

// Battles
export const battles = pgTable('battles', {
  id: uuid('id').defaultRandom().primaryKey(),
  tournamentId: uuid('tournament_id').references(() => tournaments.id),
  round: integer('round'),
  modelAId: uuid('model_a_id').notNull().references(() => models.id),
  modelBId: uuid('model_b_id').notNull().references(() => models.id),
  domain: varchar('domain', { length: 50 }).notNull(),
  prompt: text('prompt').notNull(),
  status: varchar('status', { length: 20 }).notNull().default('pending'),
  result: varchar('result', { length: 5 }),
  judgeScoreA: integer('judge_score_a'),
  judgeScoreB: integer('judge_score_b'),
  spectatorVotesA: integer('spectator_votes_a').notNull().default(0),
  spectatorVotesB: integer('spectator_votes_b').notNull().default(0),
  outputA: text('output_a'),
  outputB: text('output_b'),
  judgeFeedback: text('judge_feedback'),
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
}, (table) => [
  index('battles_tournament_id_idx').on(table.tournamentId),
  index('battles_status_idx').on(table.status),
  index('battles_domain_idx').on(table.domain),
  index('battles_model_a_id_idx').on(table.modelAId),
  index('battles_model_b_id_idx').on(table.modelBId)
]);

// Judge Evaluations
export const judgeEvaluations = pgTable('judge_evaluations', {
  id: uuid('id').defaultRandom().primaryKey(),
  battleId: uuid('battle_id').notNull().references(() => battles.id),
  judgeModel: varchar('judge_model', { length: 255 }).notNull(),
  scoreA: integer('score_a').notNull(),
  scoreB: integer('score_b').notNull(),
  winner: varchar('winner', { length: 5 }).notNull(),
  reasoning: text('reasoning').notNull(),
  criteriaScores: jsonb('criteria_scores').notNull(),
  evaluatedAt: timestamp('evaluated_at').notNull().defaultNow()
}, (table) => [
  index('judge_evaluations_battle_id_idx').on(table.battleId)
]);

// Spectator Votes
export const spectatorVotes = pgTable('spectator_votes', {
  id: uuid('id').defaultRandom().primaryKey(),
  battleId: uuid('battle_id').notNull().references(() => battles.id),
  userId: uuid('user_id').notNull().references(() => users.id),
  vote: varchar('vote', { length: 5 }).notNull(),
  votedAt: timestamp('voted_at').notNull().defaultNow()
}, (table) => [
  primaryKey({ columns: [table.battleId, table.userId] })
]);

// Subscriptions
export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id).unique(),
  tier: varchar('tier', { length: 20 }).notNull().default('free'),
  stripeCustomerId: varchar('stripe_customer_id', { length: 255 }),
  stripeSubscriptionId: varchar('stripe_subscription_id', { length: 255 }),
  status: varchar('status', { length: 20 }).notNull().default('active'),
  currentPeriodStart: timestamp('current_period_start').notNull(),
  currentPeriodEnd: timestamp('current_period_end').notNull(),
  cancelAtPeriodEnd: boolean('cancel_at_period_end').notNull().default(false),
  limits: jsonb('limits').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
}, (table) => [
  index('subscriptions_user_id_idx').on(table.userId),
  index('subscriptions_stripe_customer_id_idx').on(table.stripeCustomerId)
]);

// Team Members
export const teamMembers = pgTable('team_members', {
  id: uuid('id').defaultRandom().primaryKey(),
  teamId: uuid('team_id').notNull().references(() => users.id),
  userId: uuid('user_id').notNull().references(() => users.id),
  role: varchar('role', { length: 50 }).notNull().default('member'),
  joinedAt: timestamp('joined_at').notNull().defaultNow()
}, (table) => [
  primaryKey({ columns: [table.teamId, table.userId] })
]);

// API Request Logs
export const apiRequestLogs = pgTable('api_request_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id),
  apiKeyHash: varchar('api_key_hash', { length: 64 }),
  endpoint: varchar('endpoint', { length: 255 }).notNull(),
  method: varchar('method', { length: 10 }).notNull(),
  statusCode: integer('status_code').notNull(),
  responseTime: integer('response_time').notNull(),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').notNull().defaultNow()
}, (table) => [
  index('api_request_logs_user_id_idx').on(table.userId),
  index('api_request_logs_created_at_idx').on(table.createdAt)
]);
