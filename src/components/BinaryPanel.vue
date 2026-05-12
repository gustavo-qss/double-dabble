<script setup>
import { computed } from 'vue'
import BitCell from './BitCell.vue'

const props = defineProps({
  bits: { type: Array, required: true },     // full 8-bit array
  consumed: { type: Number, default: 0 },    // how many bits consumed from left
  stepType: { type: String, default: null },
  incomingBit: { type: Number, default: null },
})

const bitStatus = computed(() =>
  props.bits.map((_, i) => {
    if (i < props.consumed) return 'consumed'
    if (props.stepType === 'SHIFT' && i === props.consumed - 1) return 'incoming'
    return props.bits[i] === 1 ? 'idle' : 'zero'
  })
)
</script>

<template>
  <div class="binary-panel">
    <div class="bits-row">
      <BitCell
        v-for="(bit, i) in bits"
        :key="i"
        :value="bit"
        :status="bitStatus[i]"
      />
    </div>
    <div class="binary-label">BINARY INPUT</div>
  </div>
</template>

<style scoped>
.binary-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 12px 8px;
  border-radius: 10px;
  border: 1.5px solid #1e293b;
  background: #0d1628;
}

.bits-row {
  display: flex;
  gap: 4px;
}

.binary-label {
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: #475569;
  text-transform: uppercase;
  font-family: 'Inter', sans-serif;
}
</style>
