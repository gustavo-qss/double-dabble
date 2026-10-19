<script setup>
import { computed, ref } from 'vue'

const value = ref(246)

const digits = computed(() => {
  const v = Math.max(0, Math.min(499, Number(value.value) || 0))
  return String(v).padStart(3, '0').split('').map(Number)
})

// dobra dígito a dígito, sem carry ainda
const doubled = computed(() => digits.value.map((d) => d * 2))

// o carry que cada casa manda para a casa da esquerda
const carries = computed(() => doubled.value.map((d) => (d >= 10 ? 1 : 0)))

const finalDigits = computed(() => {
  const out = doubled.value.map((d) => d % 10)
  for (let i = out.length - 1; i > 0; i--) {
    if (carries.value[i]) out[i - 1] += 1
  }
  return out
})

// o dígito usado na demonstração do "+6": o primeiro (da direita) que estourou
const demo = computed(() => {
  for (let i = doubled.value.length - 1; i >= 0; i--) {
    if (doubled.value[i] >= 10) return doubled.value[i]
  }
  return null
})

// nibble de 4 bits para um valor qualquer de 0..15
function nib(v) {
  return (v & 0b1111).toString(2).padStart(4, '0').split('')
}
</script>

<template>
  <div class="dc">
    <div class="pick">
      <span class="why-label">Dobrar</span>
      <input type="range" min="0" max="499" v-model.number="value" class="slider" />
      <input type="number" min="0" max="499" v-model.number="value" class="num font-mono" />
      <span class="hint font-mono">× 2 = {{ Number(value) * 2 }}</span>
    </div>

    <!-- conta armada, dígito a dígito -->
    <div class="grid font-mono">
      <div class="rlabel">original</div>
      <div class="cells">
        <div v-for="(d, i) in digits" :key="i" class="cell">{{ d }}</div>
      </div>

      <div class="rlabel">cada dígito × 2</div>
      <div class="cells">
        <div
          v-for="(d, i) in doubled" :key="i"
          class="cell" :class="{ 'cell-bad': d >= 10 }"
        >{{ d }}</div>
      </div>

      <div class="rlabel rlabel-carry">vai-um</div>
      <div class="cells">
        <div v-for="(c, i) in carries" :key="i" class="cell cell-ghost">
          <span v-if="c && i > 0" class="carry">1</span>
          <span v-else-if="c" class="carry carry-lost">1</span>
          <span v-else>·</span>
        </div>
      </div>

      <div class="rlabel">resultado</div>
      <div class="cells">
        <div v-for="(d, i) in finalDigits" :key="i" class="cell cell-ok">{{ d }}</div>
      </div>
    </div>

    <p class="why-p">
      Dobrar um número decimal é fácil: dobre cada dígito e, quando passar de 9,
      <strong>tire 10 e mande um 1 para a casa da esquerda</strong>.
      O problema é que, em BCD, cada dígito mora numa caixinha de 4 bits —
      e essa caixinha não tem a menor ideia do que é "passar de 9".
    </p>

    <!-- o pulo do gato: somar 6 -->
    <div class="six">
      <div class="six-head why-label">4 bits contam até 15, não até 9</div>
      <div v-if="demo !== null" class="six-rows font-mono">
        <div class="six-row">
          <span class="six-tag">dobro</span>
          <span class="six-val">{{ demo }}</span>
          <span class="six-bits">
            <span v-for="(b, i) in nib(demo)" :key="i" class="bb" :class="b === '1' ? 'bb-on' : ''">{{ b }}</span>
          </span>
          <span class="six-note">cabe nos bits, mas não é um dígito decimal</span>
        </div>
        <div class="six-row">
          <span class="six-tag">+ 6</span>
          <span class="six-val six-val-amber">{{ demo + 6 }}</span>
          <span class="six-bits">
            <span class="bb bb-carry">1</span>
            <span v-for="(b, i) in nib(demo + 6)" :key="i" class="bb" :class="b === '1' ? 'bb-on' : ''">{{ b }}</span>
          </span>
          <span class="six-note">
            o 1 escapa do nibble e vira o vai-um da casa de cima
          </span>
        </div>
      </div>
      <p v-else class="six-empty font-mono">
        nenhum dígito desse número passa de 9 ao dobrar — mexa no slider (tente 246)
      </p>
      <p class="why-p six-why">
        Por que <strong>6</strong>? Porque 6 é a diferença entre a base da caixinha (16)
        e a base que a gente quer (10). Somar 6 empurra o excesso para fora do nibble:
        <span class="why-k">12 + 6 = 18 = 0x12</span>,
        <span class="why-k">13 + 6 = 19 = 0x13</span>, e assim por diante.
      </p>
    </div>
  </div>
</template>

<style scoped>
.dc { display: flex; flex-direction: column; gap: 16px; }

.pick { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.pick .why-label { margin: 0; }
.slider { flex: 1; min-width: 120px; accent-color: #3b82f6; cursor: pointer; }
.num {
  width: 74px; background: #0f172a; border: 1.5px solid #1e293b; border-radius: 6px;
  color: #e2e8f0; font-size: 0.9rem; padding: 4px 8px; text-align: center; outline: none;
}
.num:focus { border-color: #3b82f6; }
.hint { font-size: 0.8rem; color: #60a5fa; white-space: nowrap; }

.grid {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: 4px 14px;
  background: #090e1a;
  border: 1.5px solid #1e293b;
  border-radius: 10px;
  padding: 14px 18px;
}
.rlabel { font-size: 0.7rem; color: #475569; text-align: right; white-space: nowrap; }
.rlabel-carry { color: #d97706; }
.cells { display: flex; gap: 6px; }
.cell {
  width: 46px; height: 38px; display: flex; align-items: center; justify-content: center;
  font-size: 1.1rem; font-weight: 700; color: #94a3b8;
  background: #0f172a; border: 1.5px solid #1e293b; border-radius: 6px;
}
.cell-bad { color: #fcd34d; background: #78350f44; border-color: #d97706; }
.cell-ok  { color: #86efac; background: #14532d44; border-color: #16a34a; }
.cell-ghost { background: transparent; border-color: transparent; height: 22px; color: #1e293b; }
.carry { color: #fcd34d; font-size: 0.95rem; }
.carry-lost { color: #ef4444; }

.six {
  background: #090e1a; border: 1.5px solid #1e293b; border-radius: 10px; padding: 14px 18px;
  display: flex; flex-direction: column; gap: 10px;
}
.six-head { margin: 0; }
.six-rows { display: flex; flex-direction: column; gap: 8px; }
.six-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.six-tag { font-size: 0.75rem; color: #475569; width: 46px; }
.six-val {
  min-width: 34px; text-align: center; font-weight: 700; font-size: 1rem;
  border-radius: 5px; padding: 2px 6px;
  color: #fcd34d; background: #78350f44; border: 1.5px solid #d97706;
}
.six-val-amber { color: #86efac; background: #14532d44; border-color: #16a34a; }
.six-bits { display: flex; gap: 3px; }
.bb {
  width: 24px; height: 28px; display: flex; align-items: center; justify-content: center;
  font-size: 0.85rem; font-weight: 700;
  background: #0f172a; color: #334155; border: 1.5px solid #1e293b; border-radius: 4px;
}
.bb-on { background: #1e3a8a; color: #93c5fd; border-color: #2563eb66; }
.bb-carry { background: #4c1d95; color: #c4b5fd; border-color: #7c3aed; margin-right: 6px; }
.six-note { font-size: 0.75rem; color: #64748b; }
.six-empty { font-size: 0.8rem; color: #475569; }
.six-why { margin-top: 2px; }
</style>
