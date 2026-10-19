<script setup>
import { ref, computed, watch } from 'vue'

const value = ref(21)
const i = ref(0)

const bits = computed(() => {
  const v = Math.max(0, Math.min(255, Number(value.value) || 0))
  return v.toString(2).split('').map(Number)
})

// A representação binária lida da esquerda para a direita vira uma receita:
// o primeiro bit inicia x, cada bit seguinte é um "×2" e depois um "+bit".
const ops = computed(() => {
  const list = [{ kind: 'init', text: 'x = 0', x: 0, consumed: 0 }]
  let x = 0
  bits.value.forEach((b, idx) => {
    if (idx > 0) {
      x *= 2
      list.push({ kind: 'mul', text: 'x = x × 2', x, consumed: idx })
    }
    x += b
    list.push({ kind: 'add', text: `x = x + ${b}`, x, consumed: idx + 1, bit: b })
  })
  return list
})

watch(ops, () => { i.value = 0 })

const cur = computed(() => ops.value[Math.min(i.value, ops.value.length - 1)])
const digits = computed(() => String(cur.value.x).padStart(3, '0').split(''))
const isLast = computed(() => i.value >= ops.value.length - 1)

function bitClass(idx) {
  if (idx < cur.value.consumed) return 'bit-used'
  if (idx === cur.value.consumed) return 'bit-next'
  return 'bit-todo'
}
</script>

<template>
  <div class="recipe">
    <!-- escolha do número -->
    <div class="pick">
      <span class="why-label">Número</span>
      <input type="range" min="1" max="255" v-model.number="value" class="slider" />
      <input type="number" min="0" max="255" v-model.number="value" class="num font-mono" />
      <span class="bin font-mono">
        = 0b<span v-for="(b, idx) in bits" :key="idx" :class="bitClass(idx)">{{ b }}</span>
      </span>
    </div>

    <div class="cols">
      <!-- coluna das operações -->
      <ol class="ops">
        <li
          v-for="(op, idx) in ops"
          :key="idx"
          class="op font-mono"
          :class="[`op-${op.kind}`, { 'op-active': idx === i, 'op-done': idx < i }]"
          @click="i = idx"
        >
          <span class="op-text">{{ op.text }}</span>
          <span class="op-x">{{ op.x }}</span>
        </li>
      </ol>

      <!-- coluna do valor decimal -->
      <div class="xpanel">
        <span class="why-label">x em decimal</span>
        <div class="digit-row font-mono">
          <div
            v-for="(d, idx) in digits"
            :key="idx"
            class="digit"
            :class="{ 'digit-off': d === '0' && idx < digits.length - String(cur.x).length }"
          >{{ d }}</div>
        </div>
        <div class="xop font-mono" :class="`xop-${cur.kind}`">
          {{ cur.kind === 'mul' ? 'dobrou' : cur.kind === 'add' ? `somou ${cur.bit}` : 'começo' }}
        </div>
        <div class="nav">
          <button class="nbtn" :disabled="i === 0" @click="i = 0">⏮</button>
          <button class="nbtn" :disabled="i === 0" @click="i--">◀</button>
          <button class="nbtn nbtn--main" :disabled="isLast" @click="i++">▶</button>
          <button class="nbtn" :disabled="isLast" @click="i = ops.length - 1">⏭</button>
        </div>
      </div>
    </div>

    <p class="why-p note">
      Repare no que a receita pede: só <strong>×2</strong> e <strong>+0 / +1</strong>.
      Nenhuma divisão, nenhum resto. Se a gente conseguir fazer essas duas operações
      <em>direto em cima dos dígitos decimais</em>, a conversão sai sozinha —
      e é exatamente isso que o Double Dabble faz.
    </p>
  </div>
</template>

<style scoped>
.recipe { display: flex; flex-direction: column; gap: 16px; }

.pick { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.pick .why-label { margin: 0; }
.slider { flex: 1; min-width: 120px; accent-color: #3b82f6; cursor: pointer; }
.num {
  width: 74px; background: #0f172a; border: 1.5px solid #1e293b; border-radius: 6px;
  color: #e2e8f0; font-size: 0.9rem; padding: 4px 8px; text-align: center; outline: none;
}
.num:focus { border-color: #3b82f6; }
.bin { font-size: 0.85rem; color: #475569; white-space: nowrap; }
.bit-used { color: #60a5fa; }
.bit-next { color: #f9a8d4; background: #83184355; border-radius: 3px; }
.bit-todo { color: #334155; }

.cols { display: flex; gap: 16px; flex-wrap: wrap; align-items: flex-start; }

.ops {
  flex: 1 1 260px;
  list-style: none;
  background: #090e1a;
  border: 1.5px solid #1e293b;
  border-radius: 10px;
  padding: 6px;
  max-height: 300px;
  overflow-y: auto;
}
.op {
  display: flex; justify-content: space-between; align-items: center;
  padding: 3px 10px; border-radius: 5px; font-size: 0.85rem;
  color: #334155; cursor: pointer; border-left: 2px solid transparent;
}
.op:hover { background: #0f172a; }
.op-done { color: #64748b; }
.op-active { background: #0f172a; color: #e2e8f0; }
.op-active.op-mul { border-left-color: #7c3aed; }
.op-active.op-add { border-left-color: #2563eb; }
.op-active.op-init { border-left-color: #475569; }
.op-x { color: #475569; font-size: 0.8rem; }
.op-active .op-x { color: #fbbf24; }

.xpanel {
  flex: 0 0 auto; display: flex; flex-direction: column; align-items: center; gap: 8px;
  background: #090e1a; border: 1.5px solid #1e293b; border-radius: 10px; padding: 14px 18px;
  min-width: 190px;
}
.digit-row { display: flex; gap: 5px; }
.digit {
  width: 44px; height: 54px; display: flex; align-items: center; justify-content: center;
  font-size: 1.8rem; font-weight: 700; color: #fbbf24;
  background: #713f1233; border: 1.5px solid #f59e0b55; border-radius: 7px;
}
.digit-off { color: #1e293b; background: #0f172a; border-color: #1e293b; }
.xop { font-size: 0.75rem; letter-spacing: 0.08em; }
.xop-mul { color: #c4b5fd; }
.xop-add { color: #60a5fa; }
.xop-init { color: #475569; }

.nav { display: flex; gap: 4px; margin-top: 2px; }
.nbtn {
  width: 34px; height: 30px; border-radius: 6px; border: 1.5px solid #1e293b;
  background: #0f172a; color: #94a3b8; cursor: pointer; font-size: 0.75rem;
  transition: all 0.15s;
}
.nbtn:hover:not(:disabled) { background: #1e293b; color: #e2e8f0; }
.nbtn:disabled { opacity: 0.3; cursor: not-allowed; }
.nbtn--main { background: #1d4ed8; border-color: #2563eb; color: #fff; }
.nbtn--main:hover:not(:disabled) { background: #2563eb; }

.note { margin-top: 2px; }
</style>
