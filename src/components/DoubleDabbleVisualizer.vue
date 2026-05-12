<script setup>
import { ref, watch, nextTick, computed } from 'vue'
import { gsap } from 'gsap'
import NibbleGroup from './NibbleGroup.vue'
import BinaryPanel from './BinaryPanel.vue'
import StepBanner from './StepBanner.vue'
import Controls from './Controls.vue'
import { useDoubleDabble } from '@/composables/useDoubleDabble'

const {
  inputValue,
  steps,
  currentIndex,
  currentStep,
  totalSteps,
  isFirst,
  isLast,
  isPlaying,
  speed,
  stepForward,
  stepBack,
  reset,
  goToEnd,
  goToStep,
  togglePlay,
} = useDoubleDabble()

const state = computed(() => currentStep.value?.state ?? {
  hundreds: [0,0,0,0],
  tens: [0,0,0,0],
  ones: [0,0,0,0],
  binary: [0,0,0,0,0,0,0,0],
  consumed: 0,
})

const isDone = computed(() => currentStep.value?.type === 'DONE')

const activeNibble = computed(() => {
  const s = currentStep.value
  if (!s || !s.nibble) return null
  return s.nibble
})

// ── GSAP shift animation ──────────────────────────────────────────
const containerRef = ref(null)

watch(currentStep, async (newStep, oldStep) => {
  if (!newStep) return
  await nextTick()

  if (newStep.type === 'SHIFT' && containerRef.value) {
    animateShift()
  }
}, { flush: 'post' })

function animateShift() {
  // Flash the entire bit row with a subtle purple sweep
  const cells = containerRef.value?.querySelectorAll('.bit-cell') ?? []
  if (!cells.length) return

  // stagger left→right: binary bits primeiro, depois ones, tens, hundreds
  gsap.fromTo(cells,
    { scale: 0.95, opacity: 0.6 },
    {
      scale: 1,
      opacity: 1,
      duration: 0.3,
      stagger: { each: 0.025, from: 'end' },
      ease: 'power2.out',
    }
  )
}

// Animate nibble pulse on CHECK
watch(currentStep, async (newStep) => {
  if (!newStep || newStep.type !== 'CHECK') return
  await nextTick()
  const target = containerRef.value?.querySelector(`.nibble-${newStep.nibble}`)
  if (!target) return
  gsap.fromTo(target,
    { scale: 1 },
    { scale: 1.03, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.inOut' }
  )
})

// Animate ADD3 nibble
watch(currentStep, async (newStep) => {
  if (!newStep || newStep.type !== 'ADD3') return
  await nextTick()
  const target = containerRef.value?.querySelector(`.nibble-${newStep.nibble}`)
  if (!target) return
  gsap.fromTo(target,
    { y: 0 },
    { y: -4, duration: 0.15, yoyo: true, repeat: 3, ease: 'power2.inOut' }
  )
})

// Result animation
watch(isDone, async (val) => {
  if (!val) return
  await nextTick()
  const nibbles = containerRef.value?.querySelectorAll('.nibble-group') ?? []
  gsap.fromTo(nibbles,
    { scale: 1 },
    { scale: 1.05, duration: 0.4, stagger: 0.1, yoyo: true, repeat: 1, ease: 'elastic.out(1,0.5)' }
  )
})
</script>

<template>
  <div class="visualizer">
    <header class="header">
      <h1 class="title">Double Dabble</h1>
      <p class="subtitle">Conversão de Binário → BCD passo a passo</p>
    </header>

    <!-- Main bit display -->
    <div ref="containerRef" class="bit-display-area">
      <!-- BCD groups: HUNDREDS | TENS | ONES -->
      <div class="bcd-section">
        <NibbleGroup
          class="nibble-hundreds"
          label="HUNDREDS"
          :bits="state.hundreds"
          :activeNibble="activeNibble"
          :stepType="currentStep?.type"
          :addFromVal="currentStep?.nibbleValue"
          :addToVal="currentStep?.nibbleValueAfter"
          :isDone="isDone"
        />
        <div class="nibble-sep">│</div>
        <NibbleGroup
          class="nibble-tens"
          label="TENS"
          :bits="state.tens"
          :activeNibble="activeNibble"
          :stepType="currentStep?.type"
          :addFromVal="currentStep?.nibbleValue"
          :addToVal="currentStep?.nibbleValueAfter"
          :isDone="isDone"
        />
        <div class="nibble-sep">│</div>
        <NibbleGroup
          class="nibble-ones"
          label="ONES"
          :bits="state.ones"
          :activeNibble="activeNibble"
          :stepType="currentStep?.type"
          :addFromVal="currentStep?.nibbleValue"
          :addToVal="currentStep?.nibbleValueAfter"
          :isDone="isDone"
        />
      </div>

      <!-- Arrow -->
      <div class="section-arrow">
        <div class="arrow-line"/>
        <div class="arrow-label font-mono">shift ←</div>
      </div>

      <!-- Binary input (direita) -->
      <BinaryPanel
        :bits="state.binary"
        :consumed="state.consumed"
        :stepType="currentStep?.type"
        :incomingBit="currentStep?.incomingBit"
      />
    </div>

    <!-- Result row when done -->
    <Transition name="fade">
      <div v-if="isDone" class="result-row font-mono">
        <span class="result-label">Resultado BCD:</span>
        <span class="result-digit">{{ parseInt(state.hundreds.join(''), 2) }}</span>
        <span class="result-digit">{{ parseInt(state.tens.join(''), 2) }}</span>
        <span class="result-digit">{{ parseInt(state.ones.join(''), 2) }}</span>
        <span class="result-eq">= {{ inputValue }} ✓</span>
      </div>
    </Transition>

    <!-- Step description -->
    <StepBanner
      :step="currentStep"
      :currentIndex="currentIndex"
      :totalSteps="totalSteps"
    />

    <!-- Controls -->
    <Controls
      v-model:inputValue="inputValue"
      v-model:speed="speed"
      :isPlaying="isPlaying"
      :isFirst="isFirst"
      :isLast="isLast"
      @togglePlay="togglePlay"
      @stepBack="stepBack"
      @stepForward="stepForward"
      @reset="reset"
      @goToEnd="goToEnd"
    />

    <!-- Step timeline scrubber -->
    <div class="timeline">
      <div
        v-for="(s, i) in steps"
        :key="i"
        class="timeline-dot"
        :class="{
          'dot-active': i === currentIndex,
          'dot-past': i < currentIndex,
          'dot-init': s.type === 'INIT',
          'dot-check': s.type === 'CHECK',
          'dot-add3': s.type === 'ADD3',
          'dot-shift': s.type === 'SHIFT',
          'dot-done': s.type === 'DONE',
        }"
        @click="goToStep(i)"
        :title="`${s.type}: ${s.description}`"
      />
    </div>
  </div>
</template>

<style scoped>
.visualizer {
  max-width: 900px;
  margin: 0 auto;
  padding: 32px 20px 48px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.header {
  text-align: center;
  margin-bottom: 8px;
}

.title {
  font-size: 2rem;
  font-weight: 700;
  background: linear-gradient(135deg, #60a5fa, #a78bfa, #f0abfc);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-family: 'JetBrains Mono', monospace;
  letter-spacing: -0.02em;
}

.subtitle {
  font-size: 0.85rem;
  color: #475569;
  margin-top: 4px;
}

/* Main bit display */
.bit-display-area {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
  padding: 24px 16px;
  background: #090e1a;
  border: 1.5px solid #1e293b;
  border-radius: 14px;
}

.bcd-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nibble-sep {
  color: #1e293b;
  font-size: 2rem;
  line-height: 1;
  font-family: 'JetBrains Mono', monospace;
  align-self: stretch;
  display: flex;
  align-items: center;
}

.section-arrow {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.arrow-line {
  width: 32px;
  height: 2px;
  background: linear-gradient(to left, #334155, #1e293b);
  position: relative;
}

.arrow-label {
  font-size: 0.6rem;
  color: #334155;
  letter-spacing: 0.05em;
}

/* Result */
.result-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 12px 24px;
  background: #0d1628;
  border: 1.5px solid #f59e0b44;
  border-radius: 10px;
  box-shadow: 0 0 24px #f59e0b1a;
}

.result-label {
  font-size: 0.8rem;
  color: #475569;
  margin-right: 4px;
}

.result-digit {
  font-size: 2rem;
  font-weight: 700;
  color: #fbbf24;
  min-width: 2ch;
  text-align: center;
  line-height: 1;
}

.result-eq {
  font-size: 1rem;
  color: #86efac;
  margin-left: 8px;
}

/* Timeline */
.timeline {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 8px 12px;
  background: #090e1a;
  border: 1.5px solid #1e293b;
  border-radius: 8px;
  overflow-x: auto;
  flex-wrap: wrap;
}

.timeline-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #1e293b;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.15s;
}

.timeline-dot:hover { transform: scale(1.4); }
.dot-past  { background: #334155; }
.dot-init  { background: #475569; }
.dot-check { background: #2563eb; }
.dot-add3  { background: #d97706; }
.dot-shift { background: #7c3aed; }
.dot-done  { background: #f59e0b; }
.dot-active {
  transform: scale(1.6);
  box-shadow: 0 0 6px currentColor;
}

/* Transition */
.fade-enter-active, .fade-leave-active { transition: opacity 0.4s, transform 0.4s; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
