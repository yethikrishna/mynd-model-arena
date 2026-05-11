<script lang="ts">
  import { goto } from '$app/navigation';
  import { auth } from '$lib/stores/auth';

  let email = '';
  let password = '';
  let loading = false;
  let error = '';

  async function handleLogin() {
    loading = true;
    error = '';
    
    try {
      // Simulated login - in production call API
      auth.login(
        { id: '1', email, name: 'Demo User', subscriptionTier: 'free' },
        'demo_token'
      );
      goto('/dashboard');
    } catch (e) {
      error = 'Invalid credentials';
    } finally {
      loading = false;
    }
  }
</script>

<div class="min-h-screen flex items-center justify-center px-4">
  <div class="card p-8 w-full max-w-md">
    <div class="text-center mb-8">
      <a href="/" class="inline-flex items-center gap-3 mb-6">
        <div class="w-12 h-12 bg-gradient-to-br from-blue-500 to-emerald-500 rounded-xl flex items-center justify-center">
          <span class="text-white font-bold text-xl">M</span>
        </div>
      </a>
      <h1 class="text-2xl font-bold mb-2">Welcome back</h1>
      <p class="text-slate-400">Sign in to your MYND Model Arena account</p>
    </div>

    {#if error}
      <div class="bg-red-900/30 border border-red-800 text-red-300 rounded-lg p-3 mb-6 text-sm">
        {error}
      </div>
    {/if}

    <form on:submit|preventDefault={handleLogin} class="space-y-5">
      <div>
        <label class="label">Email</label>
        <input
          type="email"
          bind:value={email}
          class="input"
          placeholder="you@example.com"
          required
        />
      </div>

      <div>
        <label class="label">Password</label>
        <input
          type="password"
          bind:value={password}
          class="input"
          placeholder="••••••••"
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        class="btn-primary w-full"
      >
        {loading ? 'Signing in...' : 'Sign In'}
      </button>
    </form>

    <div class="mt-6 text-center text-sm text-slate-400">
      Don't have an account?
      <a href="/register" class="text-blue-400 hover:text-blue-300 ml-1">Sign up</a>
    </div>
  </div>
</div>
