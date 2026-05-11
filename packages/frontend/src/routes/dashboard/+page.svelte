<script lang="ts">
  import { onMount } from 'svelte';
  import { user } from '$lib/stores/auth';

  let recentBattles = [
    { id: '1', domain: 'Code Generation', modelA: 'GPT-4', modelB: 'Claude-3', status: 'completed', winner: 'A', time: '2 min ago' },
    { id: '2', domain: 'Math Reasoning', modelA: 'Gemini', modelB: 'Llama-3', status: 'running', winner: null, time: 'Now' },
    { id: '3', domain: 'Creativity', modelA: 'Mistral', modelB: 'Qwen', status: 'completed', winner: 'B', time: '5 min ago' }
  ];

  let stats = {
    totalBattles: 1247,
    modelsBenchmarked: 42,
    tournamentsRun: 18,
    avgBattleTime: '4.2s'
  };

  let eloSummary = [
    { domain: 'Code Generation', rating: 1523, change: '+12' },
    { domain: 'Math Reasoning', rating: 1489, change: '-8' },
    { domain: 'Creativity', rating: 1501, change: '+5' },
    { domain: 'Logic', rating: 1476, change: '+3' }
  ];
</script>

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
  <div class="mb-8">
    <h1 class="text-3xl font-bold mb-2">Dashboard</h1>
    <p class="text-slate-400">Welcome back! Here's what's happening in the arena.</p>
  </div>

  <!-- Stats Grid -->
  <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
    <div class="card p-5">
      <div class="text-slate-400 text-sm mb-1">Total Battles</div>
      <div class="text-3xl font-bold text-blue-400">{stats.totalBattles.toLocaleString()}</div>
    </div>
    <div class="card p-5">
      <div class="text-slate-400 text-sm mb-1">Models Benchmarked</div>
      <div class="text-3xl font-bold text-emerald-400">{stats.modelsBenchmarked}</div>
    </div>
    <div class="card p-5">
      <div class="text-slate-400 text-sm mb-1">Tournaments Run</div>
      <div class="text-3xl font-bold text-amber-400">{stats.tournamentsRun}</div>
    </div>
    <div class="card p-5">
      <div class="text-slate-400 text-sm mb-1">Avg Battle Time</div>
      <div class="text-3xl font-bold text-slate-300">{stats.avgBattleTime}</div>
    </div>
  </div>

  <div class="grid lg:grid-cols-3 gap-6">
    <!-- ELO Summary -->
    <div class="lg:col-span-2">
      <div class="card p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-semibold">ELO Rating Summary</h2>
          <a href="/leaderboards" class="text-sm text-blue-400 hover:text-blue-300">View all →</a>
        </div>
        <div class="space-y-4">
          {#each eloSummary as item}
            <div class="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
              <span class="font-medium">{item.domain}</span>
              <div class="flex items-center gap-3">
                <span class="text-xl font-bold">{item.rating}</span>
                <span class={item.change.startsWith('+') ? 'text-emerald-400' : 'text-red-400'}>
                  {item.change}
                </span>
              </div>
            </div>
          {/each}
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="card p-6">
      <h2 class="text-xl font-semibold mb-6">Quick Actions</h2>
      <div class="space-y-3">
        <a href="/tournaments/new" class="block w-full btn-primary text-center">
          New Tournament
        </a>
        <a href="/arena" class="block w-full btn-secondary text-center">
          Enter Live Arena
        </a>
        <a href="/models/new" class="block w-full btn-secondary text-center">
          Register Model
        </a>
      </div>
    </div>
  </div>

  <!-- Recent Battles -->
  <div class="card p-6 mt-6">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-semibold">Recent Battles</h2>
      <a href="/battles" class="text-sm text-blue-400 hover:text-blue-300">View all →</a>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full">
        <thead>
          <tr class="text-left text-slate-400 text-sm border-b border-slate-800">
            <th class="pb-3 font-medium">Domain</th>
            <th class="pb-3 font-medium">Matchup</th>
            <th class="pb-3 font-medium">Status</th>
            <th class="pb-3 font-medium">Winner</th>
            <th class="pb-3 font-medium">Time</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800">
          {#each recentBattles as battle}
            <tr class="text-sm">
              <td class="py-4">
                <span class="badge-info">{battle.domain}</span>
              </td>
              <td class="py-4 font-medium">
                {battle.modelA} vs {battle.modelB}
              </td>
              <td class="py-4">
                <span class={battle.status === 'running' ? 'badge-warning' : 'badge-success'}>
                  {battle.status}
                </span>
              </td>
              <td class="py-4">
                {battle.winner ? (battle.winner === 'A' ? battle.modelA : battle.modelB) : '-'}
              </td>
              <td class="py-4 text-slate-400">{battle.time}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>
