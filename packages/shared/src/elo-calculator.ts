// ==============================================
// MYND Model Arena - ELO Rating Calculator
// Core tournament ranking engine
// ==============================================

import { DEFAULT_ELO, ELO_K_FACTOR, ELO_K_FACTOR_PROVISIONAL, PROVISIONAL_BATTLE_THRESHOLD } from './constants';
import { BattleResult, ELORating } from './types';

export interface ELOUpdateResult {
  newRatingA: number;
  newRatingB: number;
  ratingChangeA: number;
  ratingChangeB: number;
  expectedScoreA: number;
  expectedScoreB: number;
}

/**
 * Calculate expected score for a player given their rating and opponent's rating
 * Formula: E = 1 / (1 + 10^((R_opponent - R_player) / 400))
 */
export function calculateExpectedScore(playerRating: number, opponentRating: number): number {
  return 1 / (1 + Math.pow(10, (opponentRating - playerRating) / 400));
}

/**
 * Determine K-factor based on number of battles
 * Higher K-factor for new players (provisional ranking)
 */
export function getKFactor(battleCount: number): number {
  return battleCount < PROVISIONAL_BATTLE_THRESHOLD 
    ? ELO_K_FACTOR_PROVISIONAL 
    : ELO_K_FACTOR;
}

/**
 * Calculate new ELO ratings after a battle
 */
export function calculateELOUpdate(
  ratingA: number,
  ratingB: number,
  result: BattleResult,
  battlesA: number = 0,
  battlesB: number = 0
): ELOUpdateResult {
  const expectedScoreA = calculateExpectedScore(ratingA, ratingB);
  const expectedScoreB = calculateExpectedScore(ratingB, ratingA);

  // Actual scores: 1 for win, 0.5 for draw, 0 for loss
  let actualScoreA: number;
  let actualScoreB: number;

  switch (result) {
    case 'A':
      actualScoreA = 1;
      actualScoreB = 0;
      break;
    case 'B':
      actualScoreA = 0;
      actualScoreB = 1;
      break;
    case 'draw':
    default:
      actualScoreA = 0.5;
      actualScoreB = 0.5;
      break;
  }

  const kA = getKFactor(battlesA);
  const kB = getKFactor(battlesB);

  const ratingChangeA = Math.round(kA * (actualScoreA - expectedScoreA));
  const ratingChangeB = Math.round(kB * (actualScoreB - expectedScoreB));

  return {
    newRatingA: Math.max(0, ratingA + ratingChangeA),
    newRatingB: Math.max(0, ratingB + ratingChangeB),
    ratingChangeA,
    ratingChangeB,
    expectedScoreA,
    expectedScoreB
  };
}

/**
 * Calculate global composite ELO from domain-specific ratings
 * Weighted by battle count in each domain
 */
export function calculateCompositeELO(ratings: ELORating[]): number {
  if (ratings.length === 0) return DEFAULT_ELO;

  let totalWeight = 0;
  let weightedSum = 0;

  for (const rating of ratings) {
    const weight = Math.min(rating.battles, 50); // Cap weight at 50 battles
    weightedSum += rating.rating * weight;
    totalWeight += weight;
  }

  return totalWeight > 0 ? Math.round(weightedSum / totalWeight) : DEFAULT_ELO;
}

/**
 * Calculate win rate percentage
 */
export function calculateWinRate(wins: number, battles: number): number {
  if (battles === 0) return 0;
  return Math.round((wins / battles) * 1000) / 10;
}

/**
 * Calculate Model DNA vector from ELO ratings
 * Normalizes ratings to 0-100 scale for each domain
 */
export function calculateModelDNA(ratings: ELORating[], allDomainRatings: ELORating[]): Record<string, number> {
  const dna: Record<string, number> = {};

  // Group all ratings by domain
  const ratingsByDomain: Record<string, number[]> = {};
  for (const r of allDomainRatings) {
    if (!ratingsByDomain[r.domain]) ratingsByDomain[r.domain] = [];
    ratingsByDomain[r.domain].push(r.rating);
  }

  // Calculate percentile for each domain
  for (const rating of ratings) {
    const domainRatings = ratingsByDomain[rating.domain] || [];
    const percentile = calculatePercentile(rating.rating, domainRatings);
    dna[rating.domain] = Math.round(percentile * 10) / 10;
  }

  return dna;
}

/**
 * Calculate percentile of a value within a dataset
 */
function calculatePercentile(value: number, dataset: number[]): number {
  if (dataset.length === 0) return 50;
  
  const sorted = [...dataset].sort((a, b) => a - b);
  const index = sorted.findIndex(v => v >= value);
  
  if (index === -1) return 100;
  return (index / sorted.length) * 100;
}

/**
 * Calculate trend direction based on recent ELO history
 */
export function calculateTrend(history: number[]): 'up' | 'down' | 'stable' {
  if (history.length < 2) return 'stable';
  
  const recent = history.slice(-5);
  const avgFirst = recent.slice(0, 2).reduce((a, b) => a + b, 0) / 2;
  const avgLast = recent.slice(-2).reduce((a, b) => a + b, 0) / 2;
  const diff = avgLast - avgFirst;
  
  if (diff > 10) return 'up';
  if (diff < -10) return 'down';
  return 'stable';
}
