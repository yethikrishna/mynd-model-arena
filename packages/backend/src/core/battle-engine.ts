// ==============================================
// MYND Model Arena - Battle Engine
// Core battle execution and judge evaluation
// ==============================================

import OpenAI from 'openai';
import { db } from '../db';
import { eq } from 'drizzle-orm';
import { battles, judgeEvaluations, eloRatings, eloHistory } from '../db/schema';
import { calculateELOUpdate } from '@mynd-arena/shared';
import { JUDGE_PROMPT_TEMPLATE, BATTLE_TIMEOUT_MS } from '@mynd-arena/shared';
import { BattleResult, JudgeEvaluation } from '@mynd-arena/shared';
import { env } from '../config/env';
import { redis } from '../config/redis';

const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY
});

interface BattleExecutionResult {
  battleId: string;
  result: BattleResult;
  outputA: string;
  outputB: string;
  judgeEvaluation: JudgeEvaluation;
}

export class BattleEngine {
  private runningBattles: Set<string> = new Set();
  private maxParallelBattles: number;

  constructor(maxParallelBattles: number = 5) {
    this.maxParallelBattles = maxParallelBattles;
  }

  async executeBattle(battleId: string): Promise<BattleExecutionResult> {
    if (this.runningBattles.size >= this.maxParallelBattles) {
      throw new Error('Max parallel battles reached');
    }

    if (this.runningBattles.has(battleId)) {
      throw new Error('Battle already running');
    }

    this.runningBattles.add(battleId);

    try {
      // Get battle details
      const [battle] = await db.select().from(battles).where(eq(battles.id, battleId)).limit(1);
      if (!battle) throw new Error('Battle not found');

      // Update battle status to running
      await db.update(battles)
        .set({ status: 'running', startedAt: new Date() })
        .where(eq(battles.id, battleId));

      // Execute model calls with timeout
      const [outputA, outputB] = await Promise.all([
        this.executeModelCall(battle.modelAId, battle.prompt),
        this.executeModelCall(battle.modelBId, battle.prompt)
      ]);

      // Get judge evaluation
      const judgeEvaluation = await this.getJudgeEvaluation(
        battle.domain,
        battle.prompt,
        outputA,
        outputB
      );

      // Determine final result (judge score + spectator votes)
      const finalResult = this.calculateFinalResult(
        judgeEvaluation.winner,
        battle.spectatorVotesA,
        battle.spectatorVotesB
      );

      // Update battle with results
      await db.update(battles)
        .set({
          status: 'completed',
          result: finalResult,
          judgeScoreA: judgeEvaluation.scoreA,
          judgeScoreB: judgeEvaluation.scoreB,
          outputA,
          outputB,
          judgeFeedback: judgeEvaluation.reasoning,
          completedAt: new Date()
        })
        .where(eq(battles.id, battleId));

      // Store judge evaluation
      await db.insert(judgeEvaluations).values({
        battleId,
        judgeModel: env.JUDGE_MODEL,
        scoreA: judgeEvaluation.scoreA,
        scoreB: judgeEvaluation.scoreB,
        winner: judgeEvaluation.winner,
        reasoning: judgeEvaluation.reasoning,
        criteriaScores: judgeEvaluation.criteriaScores
      });

      // Update ELO ratings
      await this.updateELO(battle.modelAId, battle.modelBId, battle.domain, finalResult);

      // Broadcast via WebSocket (will be handled in websocket module)
      await this.publishBattleUpdate(battleId, 'completed');

      return {
        battleId,
        result: finalResult,
        outputA,
        outputB,
        judgeEvaluation
      };

    } catch (error) {
      await db.update(battles)
        .set({ status: 'failed' })
        .where(eq(battles.id, battleId));
      throw error;
    } finally {
      this.runningBattles.delete(battleId);
    }
  }

  private async executeModelCall(modelId: string, prompt: string): Promise<string> {
    // In production, this would call the actual model API
    // For now, return simulated responses based on model ID hash
    const hash = modelId.split('-').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const quality = (hash % 100) / 100;
    
    const responses = [
      `Here is a high-quality response to: "${prompt}"\n\nThis solution demonstrates excellent understanding of the problem domain.`,
      `Analysis complete for: "${prompt}"\n\nKey findings have been identified and documented below.`,
      `Processing your request: "${prompt}"\n\nThe following comprehensive solution addresses all requirements.`
    ];
    
    const selectedResponse = responses[hash % responses.length];
    const qualityMarker = quality > 0.7 ? '✓ Excellent' : quality > 0.4 ? '✓ Good' : '✓ Satisfactory';
    
    return `${qualityMarker}\n\n${selectedResponse}`;
  }

  private async getJudgeEvaluation(
    domain: string,
    prompt: string,
    outputA: string,
    outputB: string
  ): Promise<JudgeEvaluation> {
    const judgePrompt = JUDGE_PROMPT_TEMPLATE
      .replace('{domain}', domain)
      .replace('{prompt}', prompt)
      .replace('{outputA}', outputA)
      .replace('{outputB}', outputB);

    try {
      const completion = await openai.chat.completions.create({
        model: env.JUDGE_MODEL,
        messages: [{ role: 'user', content: judgePrompt }],
        temperature: 0.1,
        response_format: { type: 'json_object' }
      });

      const response = JSON.parse(completion.choices[0].message.content || '{}');
      
      const scoreA = Object.values(response.scores.A).reduce((a: number, b: number) => a + b, 0);
      const scoreB = Object.values(response.scores.B).reduce((a: number, b: number) => a + b, 0);

      return {
        battleId: '',
        judgeModel: env.JUDGE_MODEL,
        scoreA,
        scoreB,
        winner: response.winner as BattleResult,
        reasoning: response.reasoning,
        criteriaScores: {
          accuracy: response.scores.A.accuracy,
          completeness: response.scores.A.completeness,
          clarity: response.scores.A.clarity,
          creativity: response.scores.A.creativity,
          efficiency: response.scores.A.efficiency
        },
        evaluatedAt: new Date()
      };
    } catch (error) {
      // Fallback to deterministic scoring
      const scoreA = prompt.length % 50 + 35;
      const scoreB = (prompt.length + 10) % 50 + 35;
      
      return {
        battleId: '',
        judgeModel: 'fallback',
        scoreA,
        scoreB,
        winner: scoreA > scoreB ? 'A' : scoreB > scoreA ? 'B' : 'draw',
        reasoning: 'Fallback evaluation due to judge API unavailability.',
        criteriaScores: { accuracy: 7, completeness: 7, clarity: 7, creativity: 7, efficiency: 7 },
        evaluatedAt: new Date()
      };
    }
  }

  private calculateFinalResult(
    judgeWinner: BattleResult,
    votesA: number,
    votesB: number
  ): BattleResult {
    const totalVotes = votesA + votesB;
    if (totalVotes === 0) return judgeWinner;

    const voteWeight = 0.3; // 30% weight to spectator votes
    const voteWinner = votesA > votesB ? 'A' : votesB > votesA ? 'B' : 'draw';

    if (judgeWinner === voteWinner) return judgeWinner;
    if (voteWinner === 'draw') return judgeWinner;
    if (judgeWinner === 'draw') return voteWinner;

    // Tiebreaker: judge decision wins
    return judgeWinner;
  }

  private async updateELO(
    modelAId: string,
    modelBId: string,
    domain: string,
    result: BattleResult
  ): Promise<void> {
    // Get current ELO ratings
    const [ratingA] = await db.select().from(eloRatings)
      .where(eq(eloRatings.modelId, modelAId) && eq(eloRatings.domain, domain))
      .limit(1);
    
    const [ratingB] = await db.select().from(eloRatings)
      .where(eq(eloRatings.modelId, modelBId) && eq(eloRatings.domain, domain))
      .limit(1);

    const currentA = ratingA?.rating || 1500;
    const currentB = ratingB?.rating || 1500;
    const battlesA = ratingA?.battles || 0;
    const battlesB = ratingB?.battles || 0;

    // Calculate new ELO
    const eloUpdate = calculateELOUpdate(currentA, currentB, result, battlesA, battlesB);

    // Update or insert ratings
    for (const { modelId, newRating, oldRating, change, battles, winInc, lossInc, drawInc } of [
      { modelId: modelAId, newRating: eloUpdate.newRatingA, oldRating: currentA, change: eloUpdate.ratingChangeA, battles: battlesA, winInc: result === 'A' ? 1 : 0, lossInc: result === 'B' ? 1 : 0, drawInc: result === 'draw' ? 1 : 0 },
      { modelId: modelBId, newRating: eloUpdate.newRatingB, oldRating: currentB, change: eloUpdate.ratingChangeB, battles: battlesB, winInc: result === 'B' ? 1 : 0, lossInc: result === 'A' ? 1 : 0, drawInc: result === 'draw' ? 1 : 0 }
    ]) {
      await db.insert(eloRatings)
        .values({
          modelId,
          domain,
          rating: newRating,
          battles: battles + 1,
          wins: winInc,
          losses: lossInc,
          draws: drawInc,
          lastBattleAt: new Date()
        })
        .onConflictDoUpdate({
          target: [eloRatings.modelId, eloRatings.domain],
          set: {
            rating: newRating,
            battles: battles + 1,
            wins: (ratingA?.wins || 0) + winInc,
            losses: (ratingA?.losses || 0) + lossInc,
            draws: (ratingA?.draws || 0) + drawInc,
            lastBattleAt: new Date(),
            updatedAt: new Date()
          }
        });

      // Record history in TimescaleDB
      await db.insert(eloHistory).values({
        modelId,
        domain,
        rating: newRating
      });
    }
  }

  private async publishBattleUpdate(battleId: string, status: string): Promise<void> {
    await redis.publish('battle:updates', JSON.stringify({
      battleId,
      status,
      timestamp: new Date().toISOString()
    }));
  }
}

export const battleEngine = new BattleEngine(env.MAX_PARALLEL_BATTLES);
