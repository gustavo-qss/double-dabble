<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: { type: Number, default: 0 },
  status: { type: String, default: 'idle' }, // idle | checking | warning | added | shifting | incoming | consumed | result
  index: { type: Number, default: 0 },
})

const cssClass = computed(() => `bit-${props.status}`)
</script>

<template>
  <div
    class="bit-cell font-mono"
    :class="[cssClass, { 'bit-cell--one': value === 1 && status === 'idle' }]"
  >
    {{ value }}
  </div>
</template>

<style scoped>
.bit-cell {
  width: 40px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  font-weight: 700;
  border: 1.5px solid transparent;
  border-radius: 6px;
  transition:
    background 0.25s ease,
    color 0.25s ease,
    border-color 0.25s ease,
    box-shadow 0.25s ease,
    transform 0.15s ease;
  user-select: none;
  flex-shrink: 0;
}

.bit-cell--one {
  background: #1e3a8a;
  color: #93c5fd;
  border-color: #2563eb44;
}
</style>
