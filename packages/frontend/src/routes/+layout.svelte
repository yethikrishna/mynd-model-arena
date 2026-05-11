<script lang="ts">
  import '../app.css';
  import Navbar from '$lib/components/Navbar.svelte';
  import { page } from '$app/stores';
</script>

<div class="min-h-screen flex flex-col">
  {#if !$page.url.pathname.startsWith('/login') && !$page.url.pathname.startsWith('/register')}
    <Navbar />
  {/if}
  
  <main class="flex-1">
    <slot />
  </main>
  
  {#if !$page.url.pathname.startsWith('/login') && !$page.url.pathname.startsWith('/register')}
    <footer class="bg-slate-900 border-t border-slate-800 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row justify-between items-center gap-4">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-gradient-to-br from-blue-500 to-emerald-500 rounded-lg flex items-center justify-center">
              <span class="text-white font-bold text-sm">M</span>
            </div>
            <span class="font-semibold text-slate-200">MYND Model Arena</span>
          </div>
          <p class="text-slate-500 text-sm">
            Layer 2 · Model Infrastructure · MYND Ecosystem
          </p>
        </div>
      </div>
    </footer>
  {/if}
</div>
