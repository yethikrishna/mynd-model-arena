<script lang="ts">
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import { user } from '$lib/stores/auth';

  const navItems = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Live Arena', href: '/arena' },
    { label: 'Leaderboards', href: '/leaderboards' },
    { label: 'Models', href: '/models' },
    { label: 'Tournaments', href: '/tournaments' }
  ];
</script>

<nav class="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="flex items-center justify-between h-16">
      <!-- Logo -->
      <a href="/" class="flex items-center gap-3 hover:opacity-90 transition-opacity">
        <div class="w-10 h-10 bg-gradient-to-br from-blue-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
          <span class="text-white font-bold text-lg">M</span>
        </div>
        <div class="hidden sm:block">
          <span class="font-bold text-lg text-white">MYND</span>
          <span class="text-slate-400 text-sm ml-1">Model Arena</span>
        </div>
      </a>

      <!-- Nav Items -->
      <div class="hidden md:flex items-center gap-1">
        {#each navItems as item}
          <a
            href={item.href}
            class="px-4 py-2 rounded-lg text-sm font-medium transition-colors {
              $page.url.pathname.startsWith(item.href)
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }"
          >
            {item.label}
          </a>
        {/each}
      </div>

      <!-- Right Side -->
      <div class="flex items-center gap-3">
        <button
          on:click={() => goto('/tournaments/new')}
          class="hidden sm:inline-flex btn-primary text-sm"
        >
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          New Tournament
        </button>

        {#if $user}
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-gradient-to-br from-emerald-500 to-blue-500 rounded-full flex items-center justify-center">
              <span class="text-white text-sm font-medium">{$user.name?.[0] || 'U'}</span>
            </div>
          </div>
        {:else}
          <button on:click={() => goto('/login')} class="btn-ghost text-sm">
            Sign In
          </button>
          <button on:click={() => goto('/register')} class="btn-primary text-sm">
            Get Started
          </button>
        {/if}
      </div>
    </div>
  </div>
</nav>
