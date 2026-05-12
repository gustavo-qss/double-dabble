<script setup>
import { computed, ref, watch } from 'vue'
import { gsap } from 'gsap'
import BitCell from './BitCell.vue'

const props = defineProps({
  label: { type: String, required: true },         // 'HUNDREDS' | 'TENS' | 'ONES'
  bits: { type: Array, required: true },            // [b3,b2,b1,b0]
  activeNibble: { type: String, default: null },    // which nibble is active in current step
  stepType: { type: String, default: null },        // 'CHECK' | 'ADD3' | 'SHIFT' | etc.
  addFromVal: { type: Number, default: null },
  addToVal: { type: Number, default: null },
  isDone: { type: Boolean, default: false },
})

const nibbleId = computed(() => props.label.toLowerCase())
const isActive = computed(() => props.activeNibble === nibbleId.value)

const decimalValue = computed(() => parseInt(props.bits.join(''), 2))

// status per bit
const bitStatus = computed(() => {
  if (props.isDone) return props.bits.map(() => 'result')
  if (!isActive.value) return props.bits.map((b) => b === 1 ? 'idle' : 'zero')

  if (props.stepType === 'CHECK') {
    return props.bits.map(() => decimalValue.value >= 5 ? 'warning' : 'checking')
  }
  if (props.stepType === 'ADD3') {
    return props.bits.map(() => 'added')
  }
  return props.bits.map((b) => b === 1 ? 'idle' : 'zero')
})

// add3 label animation
const labelRef = ref(null)
const showAdd3 = ref(false)
let add3Tween = null

watch(() => [props.stepType, isActive.value], ([type, active]) => {
  if (type === 'ADD3' && active) {
    showAdd3.value = true
    if (add3Tween) add3Tween.kill()
    // tiny delay so element mounts first
    setTimeout(() => {
      if (!labelRef.value) return
      add3Tween = gsap.fromTo(
        labelRef.value,
        { y: -10, opacity: 0, scale: 0.8 },
        { y: 0, opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.5)' }
      )
    }, 20)
  } else {
    if (labelRef.value) {
      gsap.to(labelRef.value, {
        y: -8, opacity: 0, scale: 0.8, duration: 0.2,
        onComplete: () => { showAdd3.value = false }
      })
    } else {
      showAdd3.value = false
    }
  }
}, { immediate: false })

// highlight ring when active
const groupRef = ref(null)
watch(isActive, (val) => {
  if (!groupRef.value) return
  if (val) {
    gsap.to(groupRef.value, { scale: 1.04, duration: 0.2, ease: 'power2.out' })
  } else {
    gsap.to(groupRef.value, { scale: 1, duration: 0.2, ease: 'power2.out' })
  }
})
</script>

<template>
  <div ref="groupRef" class="nibble-group">
    <!-- add3 floating label -->
    <div v-if="showAdd3" ref="labelRef" class="add3-label">
      <span class="add3-op">+</span>
      <span class="add3-bits">0011</span>
      <span class="add3-eq">= {{ addToVal }}</span>
    </div>

    <!-- bits row -->
    <div class="bits-row">
      <BitCell
        v-for="(bit, i) in bits"
        :key="i"
        :value="bit"
        :status="bitStatus[i]"
        :index="i"
      />
    </div>

    <!-- decimal value badge -->
    <div class="decimal-badge" :class="{ 'decimal-badge--warn': isActive && decimalValue >= 5 && stepType === 'CHECK', 'decimal-badge--done': isDone }">
      {{ decimalValue }}
    </div>

    <!-- label -->
    <div class="nibble-label">{{ label }}</div>
  </div>
</template>

<style scoped>
.nibble-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  position: relative;
  padding: 10px 8px 8px;
  border-radius: 10px;
  border: 1.5px solid #1e293b;
  background: #0d1628;
  transition: border-color 0.25s;
  min-width: 184px;
}

.bits-row {
  display: flex;
  gap: 4px;
}

.nibble-label {
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: #475569;
  text-transform: uppercase;
  font-family: 'Inter', sans-serif;
}

.decimal-badge {
  font-family: 'JetBrains Mono', monospace;
  font-size: 1.1rem;
  font-weight: 700;
  color: #64748b;
  background: #0f172a;
  border: 1px solid #1e293b;
  border-radius: 6px;
  padding: 2px 10px;
  min-width: 40px;
  text-align: center;
  transition: color 0.25s, border-color 0.25s, background 0.25s;
}

.decimal-badge--warn {
  color: #fcd34d;
  border-color: #d97706;
  background: #78350f44;
}

.decimal-badge--done {
  color: #fbbf24;
  border-color: #f59e0b;
  background: #71350f44;
  box-shadow: 0 0 12px #f59e0b40;
}

.add3-label {
  position: absolute;
  top: -42px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 4px;
  align-items: center;
  background: #1c1f2e;
  border: 1.5px solid #d97706;
  border-radius: 8px;
  padding: 4px 10px;
  font-family: 'JetBrains Mono', monospace;
  font-weight: 700;
  font-size: 0.85rem;
  white-space: nowrap;
  z-index: 10;
  box-shadow: 0 0 16px #d9770640;
}

.add3-op  { color: #fcd34d; }
.add3-bits { color: #86efac; }
.add3-eq   { color: #94a3b8; }
</style>
