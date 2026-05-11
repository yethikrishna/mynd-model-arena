// ==============================================
// MYND Model Arena - Shared Utilities
// ==============================================

import { randomUUID } from 'crypto';
import { createHash } from 'crypto';

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return randomUUID();
}

/**
 * Generate a secure API key
 */
export function generateApiKey(): string {
  const prefix = 'mynd_';
  const random = randomUUID().replace(/-/g, '');
  const timestamp = Date.now().toString(36);
  return `${prefix}${timestamp}_${random}`.substring(0, 64);
}

/**
 * Hash an API key for storage
 */
export function hashApiKey(apiKey: string): string {
  return createHash('sha256').update(apiKey).digest('hex');
}

/**
 * Validate API key format
 */
export function isValidApiKey(apiKey: string): boolean {
  return /^mynd_[a-z0-9]+_[a-f0-9]{32}$/i.test(apiKey);
}

/**
 * Delay execution for specified milliseconds
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Retry a function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (attempt < maxRetries - 1) {
        await delay(baseDelay * Math.pow(2, attempt));
      }
    }
  }
  
  throw lastError!;
}

/**
 * Paginate an array
 */
export function paginate<T>(array: T[], page: number, limit: number): {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
} {
  const start = (page - 1) * limit;
  const end = start + limit;
  const items = array.slice(start, end);
  
  return {
    items,
    total: array.length,
    page,
    limit,
    hasMore: end < array.length
  };
}

/**
 * Group array by key
 */
export function groupBy<T, K extends keyof T>(array: T[], key: K): Record<string, T[]> {
  return array.reduce((result, item) => {
    const groupKey = String(item[key]);
    if (!result[groupKey]) result[groupKey] = [];
    result[groupKey].push(item);
    return result;
  }, {} as Record<string, T[]>);
}

/**
 * Calculate percentile rank
 */
export function percentileRank(value: number, dataset: number[]): number {
  if (dataset.length === 0) return 50;
  const sorted = [...dataset].sort((a, b) => a - b);
  const count = sorted.filter(v => v < value).length;
  return (count / sorted.length) * 100;
}

/**
 * Normalize value to 0-100 scale
 */
export function normalize(value: number, min: number, max: number): number {
  if (max === min) return 50;
  return ((value - min) / (max - min)) * 100;
}

/**
 * Format number with commas
 */
export function formatNumber(num: number): string {
  return num.toLocaleString();
}

/**
 * Format date relative to now
 */
export function formatRelative(date: Date | string): string {
  const now = new Date();
  const then = new Date(date);
  const diff = now.getTime() - then.getTime();
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return `${seconds}s ago`;
}

/**
 * Sanitize object by removing sensitive fields
 */
export function sanitize<T extends Record<string, any>>(
  obj: T,
  sensitiveFields: string[] = ['apiKey', 'password', 'secret', 'token']
): Partial<T> {
  const result = { ...obj };
  for (const field of sensitiveFields) {
    delete result[field as keyof T];
  }
  return result;
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Slugify a string
 */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Truncate string to max length
 */
export function truncate(str: string, maxLength: number = 100): string {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - 3) + '...';
}
