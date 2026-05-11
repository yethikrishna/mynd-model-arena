<script lang="ts">
  import { goto } from '$app/navigation';
  import { auth } from '$lib/stores/auth';

  let name = '';
  let email = '';
  let password = '';
  let loading = false;
  let error = '';

  async function handleRegister() {
    loading = true;
    error = '';
    
    try {
      // Simulated registration - in production call API
      auth.login(
        { id: '1', email, name, subscriptionTier: 'free' },
        'demo_token'
      );
      goto('/dashboard');
    } catch (e) {
      error = 'Registration failed';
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
      <h1 class="text-2xl font-bold mb-2">Create account</h1>
      <p class="text-slate-400">Start benchmarking AI models today</p>
    </div>

    {#if error}
      <div class="bg-red-900/30 border border-red-800 text-red-300 rounded-lg p-3 mb-6 text-sm">
        {error}
      </div>
    {/if}

    <form on:submit|preventDefault={handleRegister} class="space-y-5">
      <div>
        <label class="label">Full Name</label>
        <input
          type="text"
          bind:value={name}
          class="input"
          placeholder="John Doe"
          required
        />
      </div>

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
          minlength="8"
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        class="btn-primary w-full"
      >
        {loading ? 'Creating account...' : 'Create Account'}
      </button>
    </form>

    <div class="mt-6 text-center text-sm text-slate-400">
      Already have an account?
      <a href="/login" class="text-blue-400 hover:text-blue-300 ml-1">Sign in</a>
    </div>
  </div>
</div>
