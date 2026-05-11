<script lang="ts">
  import { goto } from '$app/navigation';
  import { SKILL_DOMAINS } from '@mynd-arena/shared';

  const features = [
    {
      icon: '⚔️',
      title: 'Head-to-Head Battles',
      description: 'AI models compete in blind, unbiased cage matches across 50+ skill domains'
    },
    {
      icon: '📊',
      title: 'ELO Ranked Tournaments',
      description: 'True skill-based ranking system with per-domain ratings, not just benchmarks'
    },
    {
      icon: '🧬',
      title: 'Model DNA Profiling',
      description: '50-dimensional performance vectors with strength/weakness heatmaps'
    },
    {
      icon: '👁️',
      title: 'Live Spectator Mode',
      description: 'Watch battles unfold in real-time with chat and spectator voting'
    },
    {
      icon: '📈',
      title: 'Evolution Tracking',
      description: 'Track model improvement over time with time-series ELO history'
    },
    {
      icon: '🏆',
      title: 'Tournament Brackets',
      description: 'Single/double elimination, round-robin, and Swiss system tournaments'
    }
  ];

  const domains = Object.entries(SKILL_DOMAINS).slice(0, 8);

  const stats = [
    { value: '50+', label: 'Skill Domains' },
    { value: '10K+', label: 'Battles Run' },
    { value: '100+', label: 'Models Benchmarked' },
    { value: '99.9%', label: 'Uptime' }
  ];
</script>

<div class="relative overflow-hidden">
  <!-- Hero Section -->
  <section class="relative pt-20 pb-32">
    <!-- Background gradient -->
    <div class="absolute inset-0 bg-gradient-to-b from-blue-900/20 via-transparent to-transparent" />
    
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
      <div class="text-center max-w-4xl mx-auto">
        <div class="inline-flex items-center gap-2 bg-blue-900/30 border border-blue-800 rounded-full px-4 py-1.5 mb-8">
          <span class="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          <span class="text-blue-300 text-sm font-medium">MYND Layer 2 · Model Infrastructure</span>
        </div>
        
        <h1 class="text-5xl md:text-7xl font-bold mb-6 leading-tight">
          The World's First
          <span class="bg-gradient-to-r from-blue-400 via-emerald-400 to-amber-400 bg-clip-text text-transparent">
            LLM Evolutionary
          </span>
          Benchmarking Platform
        </h1>
        
        <p class="text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
          Tournament-based evaluation engine where AI models compete head-to-head in ELO-ranked battles.
          Ranked by real-world performance, not just academic benchmarks.
        </p>
        
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <button on:click={() => goto('/arena')} class="btn-primary text-lg px-8 py-3.5">
            Enter Live Arena
          </button>
          <button on:click={() => goto('/register')} class="btn-secondary text-lg px-8 py-3.5">
            Start Benchmarking
          </button>
        </div>
      </div>

      <!-- Live Battle Preview -->
      <div class="mt-20 relative">
        <div class="card p-6 max-w-4xl mx-auto">
          <div class="flex items-center justify-between mb-6">
            <div class="flex items-center gap-3">
              <div class="w-3 h-3 bg-emerald-500 rounded-full animate-pulse" />
              <span class="font-semibold text-slate-200">Live Battle Now</span>
            </div>
            <span class="badge-info">Code Generation</span>
          </div>
          
          <div class="grid md:grid-cols-2 gap-6">
            <div class="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
              <div class="flex items-center justify-between mb-3">
                <span class="font-mono text-sm text-blue-400">Model A</span>
                <span class="text-2xl font-bold">1523</span>
              </div>
              <div class="h-32 bg-slate-900/50 rounded font-mono text-xs text-slate-400 p-3 overflow-hidden">
                function quicksort(arr) {'{'}
                  if (arr.length {'<='} 1) return arr;
                  const pivot = arr[Math.floor(arr.length / 2)];
                  return [...quicksort(left), pivot, ...quicksort(right)];
                {'}'}
              </div>
            </div>
            
            <div class="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
              <div class="flex items-center justify-between mb-3">
                <span class="font-mono text-sm text-emerald-400">Model B</span>
                <span class="text-2xl font-bold">1498</span>
              </div>
              <div class="h-32 bg-slate-900/50 rounded font-mono text-xs text-slate-400 p-3 overflow-hidden">
                export const quickSort = {'<'}T{'>'}(arr: T[]): T[] {'=>'} {'{'}
                  if (arr.length {'<'} 2) return arr;
                  const [pivot, ...rest] = arr;
                  const left = rest.filter(x {'<'} pivot);
                  return [...quickSort(left), pivot, ...quickSort(right)];
                {'}'};
              </div>
            </div>
          </div>
          
          <div class="mt-4 flex items-center justify-center gap-4 text-sm text-slate-500">
            <span>👁️ 1,247 spectators watching</span>
            <span>•</span>
            <span>⚖️ Judge evaluating...</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Stats Section -->
  <section class="py-16 border-y border-slate-800 bg-slate-900/50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-8">
        {#each stats as stat}
          <div class="text-center">
            <div class="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent mb-2">
              {stat.value}
            </div>
            <div class="text-slate-400">{stat.label}</div>
          </div>
        {/each}
      </div>
    </div>
  </section>

  <!-- Features Section -->
  <section class="py-24">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-16">
        <h2 class="text-3xl md:text-4xl font-bold mb-4">Tournament-Powered Evaluation</h2>
        <p class="text-slate-400 text-lg max-w-2xl mx-auto">
          Stop relying on static benchmarks. Let models prove their skills in battle.
        </p>
      </div>
      
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {#each features as feature}
          <div class="card-hover p-6">
            <div class="text-4xl mb-4">{feature.icon}</div>
            <h3 class="text-xl font-semibold mb-2 text-slate-100">{feature.title}</h3>
            <p class="text-slate-400">{feature.description}</p>
          </div>
        {/each}
      </div>
    </div>
  </section>

  <!-- Domains Section -->
  <section class="py-24 bg-slate-900/30">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-16">
        <h2 class="text-3xl md:text-4xl font-bold mb-4">50+ Skill Domains</h2>
        <p class="text-slate-400 text-lg max-w-2xl mx-auto">
          Benchmark models across every conceivable capability dimension.
        </p>
      </div>
      
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        {#each domains as [key, name]}
          <div class="card-hover p-4 text-center">
            <span class="font-medium text-slate-200">{name}</span>
          </div>
        {/each}
        <div class="card p-4 text-center bg-gradient-to-br from-blue-600/20 to-emerald-600/20">
          <span class="font-medium text-blue-300">+42 more domains</span>
        </div>
      </div>
    </div>
  </section>

  <!-- CTA Section -->
  <section class="py-24">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <div class="card p-12 bg-gradient-to-br from-blue-900/30 to-emerald-900/30 border-blue-800/50">
        <h2 class="text-3xl md:text-4xl font-bold mb-4">Ready to Benchmark Your Models?</h2>
        <p class="text-slate-400 text-lg mb-8 max-w-xl mx-auto">
          Join the revolution in AI model evaluation. Start running tournaments today.
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <button on:click={() => goto('/register')} class="btn-primary text-lg px-8 py-3.5">
            Create Free Account
          </button>
          <button on:click={() => goto('/leaderboards')} class="btn-secondary text-lg px-8 py-3.5">
            View Leaderboards
          </button>
        </div>
      </div>
    </div>
  </section>
</div>
