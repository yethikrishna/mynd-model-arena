// ==============================================
// MYND Model Arena - Tournament Engine
// Bracket generation and tournament management
// ==============================================

import { db } from '../db';
import { eq, and } from 'drizzle-orm';
import { tournaments, battles } from '../db/schema';
import { TournamentType, TournamentStatus, BattleStatus } from '@mynd-arena/shared';
import { battleEngine } from './battle-engine';
import { generateId } from '@mynd-arena/shared';

export interface BracketMatch {
  id: string;
  round: number;
  position: number;
  modelA?: string;
  modelB?: string;
  winner?: string;
  battleId?: string;
  nextMatchId?: string;
}

export interface BracketData {
  matches: BracketMatch[];
  totalRounds: number;
}

export class TournamentEngine {
  generateBracket(
    type: TournamentType,
    modelIds: string[]
  ): BracketData {
    switch (type) {
      case 'single_elimination':
        return this.generateSingleElimination(modelIds);
      case 'double_elimination':
        return this.generateDoubleElimination(modelIds);
      case 'round_robin':
        return this.generateRoundRobin(modelIds);
      case 'swiss':
        return this.generateSwiss(modelIds);
      default:
        return this.generateSingleElimination(modelIds);
    }
  }

  private generateSingleElimination(modelIds: string[]): BracketData {
    const models = [...modelIds];
    const nextPowerOf2 = Math.pow(2, Math.ceil(Math.log2(models.length)));
    const byes = nextPowerOf2 - models.length;
    
    // Add byes (null models)
    for (let i = 0; i < byes; i++) {
      models.push('BYE');
    }

    const matches: BracketMatch[] = [];
    const totalRounds = Math.log2(nextPowerOf2);

    // First round
    for (let i = 0; i < nextPowerOf2 / 2; i++) {
      const matchId = generateId();
      matches.push({
        id: matchId,
        round: 1,
        position: i,
        modelA: models[i * 2],
        modelB: models[i * 2 + 1],
        nextMatchId: this.getNextMatchId(1, i, nextPowerOf2)
      });
    }

    // Subsequent rounds
    for (let round = 2; round <= totalRounds; round++) {
      const matchesInRound = nextPowerOf2 / Math.pow(2, round);
      for (let pos = 0; pos < matchesInRound; pos++) {
        const matchId = generateId();
        matches.push({
          id: matchId,
          round,
          position: pos,
          nextMatchId: round < totalRounds ? this.getNextMatchId(round, pos, nextPowerOf2) : undefined
        });
      }
    }

    return { matches, totalRounds };
  }

  private generateDoubleElimination(modelIds: string[]): BracketData {
    // Simplified double elimination
    const single = this.generateSingleElimination(modelIds);
    // Add losers bracket matches
    return single;
  }

  private generateRoundRobin(modelIds: string[]): BracketData {
    const matches: BracketMatch[] = [];
    const n = modelIds.length;
    const totalRounds = n - 1;

    for (let round = 1; round <= totalRounds; round++) {
      for (let i = 0; i < n / 2; i++) {
        const a = i;
        const b = (round + i) % (n - 1);
        if (a !== b) {
          matches.push({
            id: generateId(),
            round,
            position: i,
            modelA: modelIds[a],
            modelB: modelIds[b === 0 ? n - 1 : b]
          });
        }
      }
    }

    return { matches, totalRounds };
  }

  private generateSwiss(modelIds: string[]): BracketData {
    // Swiss system - first round pairings
    const matches: BracketMatch[] = [];
    const totalRounds = Math.ceil(Math.log2(modelIds.length)) + 2;

    for (let round = 1; round <= totalRounds; round++) {
      for (let i = 0; i < Math.floor(modelIds.length / 2); i++) {
        matches.push({
          id: generateId(),
          round,
          position: i
        });
      }
    }

    return { matches, totalRounds };
  }

  private getNextMatchId(round: number, position: number, totalModels: number): string {
    const nextRound = round + 1;
    const nextPosition = Math.floor(position / 2);
    return `round_${nextRound}_pos_${nextPosition}`;
  }

  async startTournament(tournamentId: string): Promise<void> {
    const [tournament] = await db.select().from(tournaments)
      .where(eq(tournaments.id, tournamentId))
      .limit(1);

    if (!tournament) throw new Error('Tournament not found');

    // Generate bracket
    const bracket = this.generateBracket(
      tournament.type as TournamentType,
      tournament.modelIds as string[]
    );

    // Update tournament with bracket data
    await db.update(tournaments)
      .set({
        status: 'running',
        currentRound: 1,
        totalRounds: bracket.totalRounds,
        bracketData: bracket,
        startDate: new Date()
      })
      .where(eq(tournaments.id, tournamentId));

    // Start first round battles
    await this.startRound(tournamentId, 1);
  }

  async startRound(tournamentId: string, round: number): Promise<void> {
    const [tournament] = await db.select().from(tournaments)
      .where(eq(tournaments.id, tournamentId))
      .limit(1);

    if (!tournament) throw new Error('Tournament not found');

    const bracket = tournament.bracketData as BracketData;
    const roundMatches = bracket.matches.filter(m => m.round === round && m.modelA && m.modelB);

    for (const match of roundMatches) {
      if (match.modelA === 'BYE') {
        // BYE - auto advance
        await this.advanceWinner(tournamentId, match, match.modelB!);
        continue;
      }
      if (match.modelB === 'BYE') {
        // BYE - auto advance
        await this.advanceWinner(tournamentId, match, match.modelA!);
        continue;
      }

      // Create battle
      const [battle] = await db.insert(battles)
        .values({
          tournamentId,
          round,
          modelAId: match.modelA!,
          modelBId: match.modelB!,
          domain: tournament.domain,
          prompt: `Evaluate performance in ${tournament.domain} domain.`,
          status: 'pending'
        })
        .returning();

      // Execute battle
      setImmediate(() => {
        battleEngine.executeBattle(battle.id).catch(console.error);
      });
    }
  }

  private async advanceWinner(
    tournamentId: string,
    match: BracketMatch,
    winnerId: string
  ): Promise<void> {
    if (!match.nextMatchId) return;

    const [tournament] = await db.select().from(tournaments)
      .where(eq(tournaments.id, tournamentId))
      .limit(1);

    if (!tournament) return;

    const bracket = tournament.bracketData as BracketData;
    const nextMatch = bracket.matches.find(m => m.id === match.nextMatchId);

    if (nextMatch) {
      if (!nextMatch.modelA) {
        nextMatch.modelA = winnerId;
      } else if (!nextMatch.modelB) {
        nextMatch.modelB = winnerId;
      }

      // Update bracket
      await db.update(tournaments)
        .set({ bracketData: bracket })
        .where(eq(tournaments.id, tournamentId));

      // If next match is ready, start it
      if (nextMatch.modelA && nextMatch.modelB) {
        await this.startRound(tournamentId, nextMatch.round);
      }
    }
  }

  async checkTournamentCompletion(tournamentId: string): Promise<boolean> {
    // Count pending/running battles
    const activeBattles = await db.select().from(battles)
      .where(
        and(
          eq(battles.tournamentId, tournamentId),
          eq(battles.status, 'running') || eq(battles.status, 'pending')
        )
      );

    if (activeBattles.length > 0) return false;

    // Mark tournament as completed
    await db.update(tournaments)
      .set({
        status: 'completed',
        endDate: new Date()
      })
      .where(eq(tournaments.id, tournamentId));

    return true;
  }
}

export const tournamentEngine = new TournamentEngine();
