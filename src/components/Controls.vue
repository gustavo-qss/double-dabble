<script setup>
import { computed } from 'vue'

const props = defineProps({
  inputValue: { type: Number, default: 243 },
  isPlaying: { type: Boolean, default: false },
  isFirst: { type: Boolean, default: true },
  isLast: { type: Boolean, default: false },
  speed: { type: Number, default: 1 },
})

const emit = defineEmits([
  'update:inputValue',
  'update:speed',
  'togglePlay',
  'stepBack',
  'stepForward',
  'reset',
  'goToEnd',
])

const binaryString = computed(() =>
  props.inputValue.toString(2).padStart(8, '0')
)

const speedOptions = [0.25, 0.5, 1, 2, 4]

function onInput(e) {
  const v = parseInt(e.target.value)
  if (!isNaN(v) && v >= 0 && v <= 255) emit('update:inputValue', v)
}

function onSlider(e) {
  emit('update:inputValue', Number(e.target.value))
}
</script>

<template>
  <div class="controls-wrap">
    <!-- Input section -->
    <div class="input-section">
      <label class="ctrl-label">Valor (0–255)</label>
      <div class="input-row">
        <input
          type="range"
          min="0" max="255"
          :value="inputValue"
          @input="onSlider"
          class="slider"
        />
        <input
          type="number"
          min="0" max="255"
          :value="inputValue"
          @change="onInput"
          class="num-input font-mono"
        />
        <span class="binary-display font-mono">= 0b{{ binaryString }}</span>
      </div>
    </div>

    <!-- Playback controls -->
    <div class="playback-section">
      <button class="ctrl-btn" :disabled="isFirst" @click="$emit('reset')" title="Reset">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.7"/>
        </svg>
      </button>
      <button class="ctrl-btn" :disabled="isFirst" @click="$emit('stepBack')" title="Passo anterior">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/>
        </svg>
      </button>
      <button class="ctrl-btn ctrl-btn--play" @click="$emit('togglePlay')" :title="isPlaying ? 'Pausar' : 'Play'">
        <svg v-if="!isPlaying" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 3 19 12 5 21 5 3"/>
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
        </svg>
      </button>
      <button class="ctrl-btn" :disabled="isLast" @click="$emit('stepForward')" title="Próximo passo">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>
        </svg>
      </button>
      <button class="ctrl-btn" :disabled="isLast" @click="$emit('goToEnd')" title="Ir ao fim">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="13 19 22 12 13 5 13 19"/><polygon points="2 19 11 12 2 5 2 19"/>
        </svg>
      </button>
    </div>

    <!-- Speed -->
    <div class="speed-section">
      <label class="ctrl-label">Velocidade</label>
      <div class="speed-row">
        <button
          v-for="s in speedOptions"
          :key="s"
          class="speed-btn"
          :class="{ 'speed-btn--active': speed === s }"
          @click="$emit('update:speed', s)"
        >{{ s }}×</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.controls-wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px;
  background: #0d1628;
  border: 1.5px solid #1e293b;
  border-radius: 10px;
  padding: 14px 20px;
}

.ctrl-label {
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: #475569;
  text-transform: uppercase;
  display: block;
  margin-bottom: 6px;
  font-family: 'Inter', sans-serif;
}

/* Input section */
.input-section { flex: 1; min-width: 260px; }
.input-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

.slider {
  flex: 1;
  min-width: 120px;
  accent-color: #3b82f6;
  cursor: pointer;
}

.num-input {
  width: 80px;
  background: #0f172a;
  border: 1.5px solid #1e293b;
  border-radius: 6px;
  color: #e2e8f0;
  font-size: 0.9rem;
  padding: 4px 8px;
  text-align: center;
  outline: none;
}
.num-input:focus { border-color: #3b82f6; }

.binary-display {
  font-size: 0.8rem;
  color: #60a5fa;
  white-space: nowrap;
}

/* Playback */
.playback-section { display: flex; gap: 6px; align-items: center; }

.ctrl-btn {
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  border: 1.5px solid #1e293b;
  background: #0f172a;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.15s;
  padding: 0;
}
.ctrl-btn svg { width: 16px; height: 16px; }
.ctrl-btn:hover:not(:disabled) { background: #1e293b; color: #e2e8f0; border-color: #334155; }
.ctrl-btn:disabled { opacity: 0.3; cursor: not-allowed; }

.ctrl-btn--play {
  width: 48px;
  height: 48px;
  background: #1d4ed8;
  border-color: #2563eb;
  color: #fff;
}
.ctrl-btn--play:hover { background: #2563eb; }
.ctrl-btn--play svg { width: 20px; height: 20px; }

/* Speed */
.speed-section {}
.speed-row { display: flex; gap: 4px; }

.speed-btn {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 4px 8px;
  border-radius: 6px;
  border: 1.5px solid #1e293b;
  background: #0f172a;
  color: #475569;
  cursor: pointer;
  transition: all 0.15s;
}
.speed-btn:hover { border-color: #334155; color: #94a3b8; }
.speed-btn--active { background: #1e3a8a; border-color: #3b82f6; color: #93c5fd; }
</style>
