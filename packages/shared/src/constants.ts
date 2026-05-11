// ==============================================
// MYND Model Arena - Constants
// ==============================================

import { SkillDomain, SKILL_DOMAINS } from './types';

// ELO Constants
export const DEFAULT_ELO = 1500;
export const ELO_K_FACTOR = 32;
export const ELO_K_FACTOR_PROVISIONAL = 48;
export const PROVISIONAL_BATTLE_THRESHOLD = 10;
export const MIN_BATTLES_FOR_RANKING = 5;

// Battle Constants
export const BATTLE_TIMEOUT_MS = 120000;
export const MAX_PARALLEL_BATTLES = 5;
export const DEFAULT_JUDGE_MODEL = 'gpt-4-turbo-preview';
export const BLIND_JUDGING_ENABLED = true;

// Subscription Limits
export const SUBSCRIPTION_LIMITS = {
  free: {
    modelsRegistered: 3,
    tournamentsPerMonth: 5,
    parallelBattles: 1,
    apiRequestsPerDay: 100,
    teamMembers: 1
  },
  pro: {
    modelsRegistered: Infinity,
    tournamentsPerMonth: 50,
    parallelBattles: 10,
    apiRequestsPerDay: 10000,
    teamMembers: 10
  },
  enterprise: {
    modelsRegistered: Infinity,
    tournamentsPerMonth: Infinity,
    parallelBattles: 50,
    apiRequestsPerDay: Infinity,
    teamMembers: Infinity
  }
};

// Domain Display Names
export const DOMAIN_DISPLAY_NAMES: Record<SkillDomain, string> = {
  code: 'Code Generation',
  math: 'Mathematical Reasoning',
  reasoning: 'Logical Reasoning',
  creativity: 'Creative Writing',
  translation: 'Multilingual Translation',
  analysis: 'Data Analysis',
  summarization: 'Text Summarization',
  planning: 'Strategic Planning',
  debugging: 'Debugging & Troubleshooting',
  security: 'Security Analysis',
  sql: 'SQL Query Writing',
  api_design: 'API Design',
  testing: 'Test Writing',
  documentation: 'Documentation',
  refactoring: 'Code Refactoring',
  optimization: 'Performance Optimization',
  architecture: 'System Architecture',
  data_engineering: 'Data Engineering',
  ml_engineering: 'ML Engineering',
  devops: 'DevOps & Infrastructure',
  product: 'Product Management',
  ux: 'UX Design',
  legal: 'Legal Analysis',
  finance: 'Financial Analysis',
  marketing: 'Marketing Strategy',
  sales: 'Sales Strategy',
  customer_support: 'Customer Support',
  project_management: 'Project Management',
  negotiation: 'Negotiation',
  leadership: 'Leadership',
  teaching: 'Teaching & Explanation',
  research: 'Research & Analysis',
  critical_thinking: 'Critical Thinking',
  problem_solving: 'Problem Solving',
  decision_making: 'Decision Making',
  emotional_intelligence: 'Emotional Intelligence',
  ethics: 'Ethical Reasoning',
  cultural_awareness: 'Cultural Awareness',
  accessibility: 'Accessibility',
  performance: 'Performance',
  scalability: 'Scalability',
  reliability: 'Reliability',
  maintainability: 'Maintainability',
  readability: 'Readability',
  security_analysis: 'Security Analysis',
  privacy: 'Privacy & Data Protection',
  compliance: 'Compliance',
  innovation: 'Innovation',
  adaptability: 'Adaptability',
  collaboration: 'Collaboration'
};

// Domain Categories
export const DOMAIN_CATEGORIES = {
  technical: [
    'code', 'math', 'debugging', 'security', 'sql', 'api_design', 'testing',
    'refactoring', 'optimization', 'architecture', 'data_engineering',
    'ml_engineering', 'devops', 'performance', 'scalability', 'reliability',
    'maintainability', 'readability', 'security_analysis'
  ] as SkillDomain[],
  cognitive: [
    'reasoning', 'analysis', 'planning', 'critical_thinking', 'problem_solving',
    'decision_making', 'research'
  ] as SkillDomain[],
  creative: [
    'creativity', 'summarization', 'translation', 'documentation', 'innovation',
    'teaching', 'ux'
  ] as SkillDomain[],
  business: [
    'product', 'legal', 'finance', 'marketing', 'sales', 'customer_support',
    'project_management', 'negotiation', 'leadership', 'collaboration'
  ] as SkillDomain[],
  ethical: [
    'emotional_intelligence', 'ethics', 'cultural_awareness', 'accessibility',
    'privacy', 'compliance', 'adaptability'
  ] as SkillDomain[]
};

// Judge Evaluation Criteria
export const JUDGE_CRITERIA = [
  'accuracy',
  'completeness',
  'clarity',
  'creativity',
  'efficiency'
];

// Judge Prompt Template
export const JUDGE_PROMPT_TEMPLATE = `
You are an impartial AI judge evaluating two model outputs.

## Task Domain: {domain}
## Prompt: {prompt}

## Model A Output:
{outputA}

## Model B Output:
{outputB}

Evaluate both outputs based on these criteria (1-10 scale):
1. Accuracy - How factually correct is the output?
2. Completeness - Does it fully address the prompt?
3. Clarity - How well-structured and understandable is it?
4. Creativity - How innovative or original is the approach?
5. Efficiency - How concise and optimal is the solution?

Provide:
- Score for Model A (each criterion)
- Score for Model B (each criterion)
- Overall winner (A, B, or draw)
- Detailed reasoning for your decision

Return JSON only:
{
  "scores": {
    "A": {"accuracy": number, "completeness": number, "clarity": number, "creativity": number, "efficiency": number},
    "B": {"accuracy": number, "completeness": number, "clarity": number, "creativity": number, "efficiency": number}
  },
  "winner": "A" | "B" | "draw",
  "reasoning": "string"
}
`.trim();

// API Rate Limits
export const RATE_LIMITS = {
  free: { max: 100, windowMs: 86400000 },
  pro: { max: 10000, windowMs: 86400000 },
  enterprise: { max: 1000000, windowMs: 86400000 }
};

// WebSocket Constants
export const WS_HEARTBEAT_INTERVAL = 30000;
export const WS_MAX_MESSAGE_SIZE = 1024 * 1024; // 1MB

// Cache TTLs (seconds)
export const CACHE_TTL = {
  elo: 300,
  leaderboard: 60,
  model: 600,
  battle: 30,
  tournament: 60
};
