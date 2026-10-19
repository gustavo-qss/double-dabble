<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import DoubleDabbleVisualizer from '@/components/DoubleDabbleVisualizer.vue'
import WhyScreen from '@/components/WhyScreen.vue'

const screens = [
  { id: 'sim', hash: '#/', label: 'Simulador' },
  { id: 'why', hash: '#/por-que', label: 'Por que funciona' },
]

function fromHash() {
  return window.location.hash.startsWith('#/por-que') ? 'why' : 'sim'
}

const screen = ref(fromHash())

function go(id) {
  const target = screens.find((s) => s.id === id)
  if (!target) return
  screen.value = id
  if (window.location.hash !== target.hash) window.location.hash = target.hash
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function sync() {
  screen.value = fromHash()
}

onMounted(() => window.addEventListener('hashchange', sync))
onUnmounted(() => window.removeEventListener('hashchange', sync))
</script>

<template>
  <nav class="topnav">
    <div class="topnav-inner">
      <span class="brand font-mono">double&nbsp;dabble</span>
      <div class="tabs">
        <button
          v-for="s in screens" :key="s.id"
          class="tab"
          :class="{ 'tab--active': screen === s.id }"
          @click="go(s.id)"
        >{{ s.label }}</button>
      </div>
    </div>
  </nav>

  <main>
    <DoubleDabbleVisualizer v-if="screen === 'sim'" />
    <WhyScreen v-else @open-sim="go('sim')" />
  </main>
</template>

<style scoped>
.topnav {
  position: sticky;
  top: 0;
  z-index: 30;
  background: #0a0f1ee6;
  backdrop-filter: blur(8px);
  border-bottom: 1px solid #111c33;
}

.topnav-inner {
  max-width: 900px;
  margin: 0 auto;
  height: 52px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand {
  font-size: 0.78rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #334155;
}

.tabs { display: flex; gap: 4px; }

.tab {
  font-family: 'Inter', sans-serif;
  font-size: 0.8rem;
  font-weight: 500;
  padding: 6px 12px;
  border-radius: 7px;
  border: 1px solid transparent;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s;
}
.tab:hover { color: #cbd5e1; background: #0f172a; }
.tab--active {
  background: #1e3a8a44;
  border-color: #2563eb55;
  color: #93c5fd;
}

@media (max-width: 640px) {
  .topnav-inner { height: 48px; padding: 0 14px; }
  .brand { display: none; }
  .tabs { width: 100%; }
}
</style>
