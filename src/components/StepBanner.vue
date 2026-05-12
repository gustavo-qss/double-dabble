<script setup>
import { computed } from 'vue'

const props = defineProps({
  step: { type: Object, default: null },
  currentIndex: { type: Number, default: 0 },
  totalSteps: { type: Number, default: 0 },
})

const typeColor = computed(() => {
  if (!props.step) return 'text-slate-400'
  const map = {
    INIT: 'text-slate-300',
    CHECK: 'text-blue-400',
    ADD3: 'text-amber-400',
    SHIFT: 'text-violet-400',
    DONE: 'text-yellow-400',
  }
  return map[props.step.type] ?? 'text-slate-300'
})

const typeBadge = computed(() => {
  if (!props.step) return ''
  const map = {
    INIT: 'badge-init',
    CHECK: 'badge-check',
    ADD3: 'badge-add3',
    SHIFT: 'badge-shift',
    DONE: 'badge-done',
  }
  return map[props.step.type] ?? ''
})

const typeLabel = computed(() => {
  const map = { INIT: 'INIT', CHECK: 'CHECK', ADD3: '+3', SHIFT: 'SHIFT', DONE: 'DONE' }
  return props.step ? (map[props.step.type] ?? props.step.type) : ''
})
</script>

<template>
  <div class="step-banner">
    <div class="step-meta">
      <span class="step-count">Passo {{ currentIndex + 1 }} / {{ totalSteps }}</span>
      <span v-if="step" class="type-badge" :class="typeBadge">{{ typeLabel }}</span>
      <span v-if="step && step.iteration !== undefined && step.type !== 'DONE' && step.type !== 'INIT'"
        class="iter-badge">
        iter {{ step.iteration + 1 }}/8
      </span>
    </div>
    <p class="step-desc font-mono" :class="typeColor">
      {{ step?.description ?? '—' }}
    </p>
  </div>
</template>

<style scoped>
.step-banner {
  background: #0d1628;
  border: 1.5px solid #1e293b;
  border-radius: 10px;
  padding: 14px 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 72px;
}

.step-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.step-count {
  font-size: 0.75rem;
  color: #475569;
  font-family: 'Inter', sans-serif;
}

.step-desc {
  font-size: 0.9rem;
  line-height: 1.5;
}

.type-badge {
  font-size: 0.65rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
  letter-spacing: 0.1em;
  font-family: 'JetBrains Mono', monospace;
}

.iter-badge {
  font-size: 0.65rem;
  color: #475569;
  font-family: 'JetBrains Mono', monospace;
}

.badge-init  { background: #1e293b; color: #94a3b8; }
.badge-check { background: #1e3a8a44; color: #60a5fa; border: 1px solid #2563eb44; }
.badge-add3  { background: #78350f44; color: #fcd34d; border: 1px solid #d9770644; }
.badge-shift { background: #4c1d9544; color: #c4b5fd; border: 1px solid #7c3aed44; }
.badge-done  { background: #71350f44; color: #fbbf24; border: 1px solid #f59e0b44; }
</style>
