// ==============================================
// MYND Model Arena - Core Domain Types
// ==============================================

// Skill Domains
export type SkillDomain =
  | 'code'
  | 'math'
  | 'reasoning'
  | 'creativity'
  | 'translation'
  | 'analysis'
  | 'summarization'
  | 'planning'
  | 'debugging'
  | 'security'
  | 'sql'
  | 'api_design'
  | 'testing'
  | 'documentation'
  | 'refactoring'
  | 'optimization'
  | 'architecture'
  | 'data_engineering'
  | 'ml_engineering'
  | 'devops'
  | 'product'
  | 'ux'
  | 'legal'
  | 'finance'
  | 'marketing'
  | 'sales'
  | 'customer_support'
  | 'project_management'
  | 'negotiation'
  | 'leadership'
  | 'teaching'
  | 'research'
  | 'critical_thinking'
  | 'problem_solving'
  | 'decision_making'
  | 'emotional_intelligence'
  | 'ethics'
  | 'cultural_awareness'
  | 'accessibility'
  | 'performance'
  | 'scalability'
  | 'reliability'
  | 'maintainability'
  | 'readability'
  | 'security_analysis'
  | 'privacy'
  | 'compliance'
  | 'innovation'
  | 'adaptability'
  | 'collaboration';

export const SKILL_DOMAINS: SkillDomain[] = [
  'code', 'math', 'reasoning', 'creativity', 'translation', 'analysis',
  'summarization', 'planning', 'debugging', 'security', 'sql', 'api_design',
  'testing', 'documentation', 'refactoring', 'optimization', 'architecture',
  'data_engineering', 'ml_engineering', 'devops', 'product', 'ux', 'legal',
  'finance', 'marketing', 'sales', 'customer_support', 'project_management',
  'negotiation', 'leadership', 'teaching', 'research', 'critical_thinking',
  'problem_solving', 'decision_making', 'emotional_intelligence', 'ethics',
  'cultural_awareness', 'accessibility', 'performance', 'scalability',
  'reliability', 'maintainability', 'readability', 'security_analysis',
  'privacy', 'compliance', 'innovation', 'adaptability', 'collaboration'
];

// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: 'user' | 'admin' | 'enterprise';
  subscriptionTier: 'free' | 'pro' | 'enterprise';
  apiKey?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Model Types
export interface AIModel {
  id: string;
  name: string;
  provider: string;
  apiEndpoint?: string;
  apiKey?: string;
  description: string;
  ownerId: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ELO Rating
export interface ELORating {
  id: string;
  modelId: string;
  domain: SkillDomain;
  rating: number;
  battles: number;
  wins: number;
  losses: number;
  draws: number;
  lastBattleAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Model DNA - 50-dimensional performance vector
export interface ModelDNA {
  id: string;
  modelId: string;
  vector: Record<SkillDomain, number>;
  strengths: SkillDomain[];
  weaknesses: SkillDomain[];
  overallScore: number;
  percentile: number;
  lastUpdated: Date;
  createdAt: Date;
}

// Tournament Types
export type TournamentType = 'single_elimination' | 'double_elimination' | 'round_robin' | 'swiss';
export type TournamentStatus = 'draft' | 'scheduled' | 'running' | 'completed' | 'cancelled';

export interface Tournament {
  id: string;
  name: string;
  description: string;
  type: TournamentType;
  domain: SkillDomain;
  status: TournamentStatus;
  creatorId: string;
  modelIds: string[];
  currentRound: number;
  totalRounds: number;
  startDate?: Date;
  endDate?: Date;
  winnerId?: string;
  bracketData: any;
  settings: TournamentSettings;
  createdAt: Date;
  updatedAt: Date;
}

export interface TournamentSettings {
  maxModels: number;
  battlesPerMatch: number;
  judgeModel: string;
  timeoutMs: number;
  blindJudging: boolean;
  spectatorVoting: boolean;
  votingWeight: number;
}

// Battle Types
export type BattleStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
export type BattleResult = 'A' | 'B' | 'draw' | null;

export interface Battle {
  id: string;
  tournamentId?: string;
  round?: number;
  modelAId: string;
  modelBId: string;
  domain: SkillDomain;
  prompt: string;
  status: BattleStatus;
  result: BattleResult;
  judgeScoreA?: number;
  judgeScoreB?: number;
  spectatorVotesA: number;
  spectatorVotesB: number;
  outputA?: string;
  outputB?: string;
  judgeFeedback?: string;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Battle Judge Evaluation
export interface JudgeEvaluation {
  battleId: string;
  judgeModel: string;
  scoreA: number;
  scoreB: number;
  winner: BattleResult;
  reasoning: string;
  criteriaScores: {
    accuracy: number;
    completeness: number;
    clarity: number;
    creativity: number;
    efficiency: number;
  };
  evaluatedAt: Date;
}

// Leaderboard Entry
export interface LeaderboardEntry {
  modelId: string;
  modelName: string;
  provider: string;
  domain: SkillDomain;
  elo: number;
  battles: number;
  winRate: number;
  rank: number;
  trend: 'up' | 'down' | 'stable';
}

// Subscription & Billing
export interface Subscription {
  id: string;
  userId: string;
  tier: 'free' | 'pro' | 'enterprise';
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  status: 'active' | 'cancelled' | 'past_due' | 'trialing';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  limits: SubscriptionLimits;
  createdAt: Date;
  updatedAt: Date;
}

export interface SubscriptionLimits {
  modelsRegistered: number;
  tournamentsPerMonth: number;
  parallelBattles: number;
  apiRequestsPerDay: number;
  teamMembers: number;
}

// WebSocket Events
export type WSEventType = 
  | 'battle_started'
  | 'battle_updated'
  | 'battle_completed'
  | 'tournament_updated'
  | 'spectator_joined'
  | 'vote_cast'
  | 'chat_message';

export interface WSEvent<T = any> {
  type: WSEventType;
  payload: T;
  timestamp: Date;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    hasMore?: boolean;
  };
}

// Pagination
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Battle Creation
export interface CreateBattleRequest {
  modelA: string;
  modelB: string;
  domain: SkillDomain;
  prompt: string;
  tournamentId?: string;
}

// Tournament Creation
export interface CreateTournamentRequest {
  name: string;
  description: string;
  type: TournamentType;
  domain: SkillDomain;
  modelIds: string[];
  settings: Partial<TournamentSettings>;
  startDate?: Date;
}
