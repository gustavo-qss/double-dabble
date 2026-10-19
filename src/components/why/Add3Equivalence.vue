<script setup>
import { computed, ref } from 'vue'

const d = ref(7)          // dígito decimal atual (0..9)
const inBit = ref(1)      // bit que entra pela direita no deslocamento

const needsFix = computed(() => d.value >= 5)         // 2d passa de 9?
const carry = computed(() => (d.value * 2 >= 10 ? 1 : 0))
const newDigit = computed(() => (d.value * 2) % 10 + inBit.value)

// caminho B: soma 3 antes, desloca depois
const corrected = computed(() => (needsFix.value ? d.value + 3 : d.value))
const shifted = computed(() => corrected.value * 2 + inBit.value) // 5 bits

function bits(v, n = 4) {
  return (v & ((1 << n) - 1)).toString(2).padStart(n, '0').split('')
}
</script>

<template>
  <div class="eq">
    <!-- controles -->
    <div class="pick">
      <span class="why-label">Dígito</span>
      <input type="range" min="0" max="9" v-model.number="d" class="slider" />
      <span class="dbox font-mono" :class="{ 'dbox-hot': needsFix }">{{ d }}</span>
      <span class="why-label bit-lbl">bit entrando</span>
      <button class="bitbtn font-mono" :class="{ 'bitbtn-on': inBit === 1 }" @click="inBit = inBit ? 0 : 1">
        {{ inBit }}
      </button>
    </div>

    <!-- dois caminhos -->
    <div class="paths">
      <!-- A -->
      <div class="path">
        <div class="path-head">
          <span class="path-tag path-tag-a">A</span>
          <span class="path-title">conserta <em>depois</em></span>
        </div>
        <div class="lines font-mono">
          <div class="line">
            <span class="ltag">dobra</span>
            <span class="lval">{{ d }} × 2 = <strong :class="carry ? 'hot' : 'cold'">{{ d * 2 }}</strong></span>
          </div>
          <div class="line" v-if="carry">
            <span class="ltag">passou de 9</span>
            <span class="lval">+ 6 → {{ d * 2 + 6 }} = <strong class="violet">0x1{{ (d * 2) % 10 }}</strong></span>
          </div>
          <div class="line" v-else>
            <span class="ltag">passou de 9?</span>
            <span class="lval dim">não — nada a fazer</span>
          </div>
          <div class="line">
            <span class="ltag">entra o bit</span>
            <span class="lval">+ {{ inBit }}</span>
          </div>
        </div>
      </div>

      <!-- B -->
      <div class="path path--b">
        <div class="path-head">
          <span class="path-tag path-tag-b">B</span>
          <span class="path-title">conserta <em>antes</em> &nbsp;— o Double Dabble</span>
        </div>
        <div class="lines font-mono">
          <div class="line">
            <span class="ltag">{{ d }} ≥ 5 ?</span>
            <span class="lval" v-if="needsFix">sim → + 3 = <strong class="amber">{{ corrected }}</strong></span>
            <span class="lval dim" v-else>não — passa direto</span>
          </div>
          <div class="line line-bits">
            <span class="ltag">nibble</span>
            <span class="bitrow">
              <span v-for="(b, i) in bits(corrected)" :key="i"
                class="bb" :class="[b === '1' ? 'bb-on' : '', i === 0 && b === '1' ? 'bb-msb' : '']">{{ b }}</span>
            </span>
            <span class="lnote" v-if="needsFix">o bit de valor 8 ligou</span>
          </div>
          <div class="line line-bits">
            <span class="ltag">desloca ←</span>
            <span class="bitrow">
              <span class="bb bb-carry">{{ (shifted >> 4) & 1 }}</span>
              <span v-for="(b, i) in bits(shifted)" :key="i" class="bb" :class="b === '1' ? 'bb-on' : ''">{{ b }}</span>
            </span>
            <span class="lnote">o que sai vira o vai-um</span>
          </div>
        </div>
      </div>
    </div>

    <!-- resultado comum -->
    <div class="verdict font-mono">
      <span class="v-side">
        <span class="v-lbl">vai-um</span>
        <span class="v-val violet">{{ carry }}</span>
      </span>
      <span class="v-eq">=</span>
      <span class="v-side">
        <span class="v-lbl">dígito</span>
        <span class="v-val green">{{ newDigit }}</span>
      </span>
      <span class="v-msg">os dois caminhos dão exatamente o mesmo resultado</span>
    </div>

    <div class="algebra font-mono">
      ( d + 3 ) × 2 &nbsp;=&nbsp; 2d + 6
    </div>

    <p class="why-p">
      Esse é o truque inteiro. Somar <strong>6 depois</strong> de dobrar é a mesma coisa que
      somar <strong>3 antes</strong> — e somar antes é melhor, porque aí o bit que precisa ir
      para a casa de cima já está no lugar certo: o deslocamento o empurra sozinho.
      <strong>O vai-um deixa de ser uma operação e vira um fio.</strong>
    </p>

    <p class="why-p">
      E a condição <span class="why-k">≥ 5</span> não é um número mágico:
      <span class="why-k">2d ≥ 10 ⟺ d ≥ 5</span>. É exatamente o conjunto dos dígitos cujo
      dobro não cabe mais numa casa decimal.
      <template v-if="!needsFix">
        Com {{ d }}, somar 3 estragaria a conta: ({{ d }}+3)×2 = {{ (d + 3) * 2 }},
        e o certo é {{ d * 2 }}.
      </template>
    </p>
  </div>
</template>

<style scoped>
.eq { display: flex; flex-direction: column; gap: 14px; }

.pick { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.pick .why-label { margin: 0; }
.slider { flex: 1; min-width: 120px; accent-color: #3b82f6; cursor: pointer; }
.dbox {
  width: 42px; height: 38px; display: flex; align-items: center; justify-content: center;
  font-size: 1.3rem; font-weight: 700; color: #94a3b8;
  background: #0f172a; border: 1.5px solid #1e293b; border-radius: 6px;
}
.dbox-hot { color: #fcd34d; background: #78350f44; border-color: #d97706; }
.bit-lbl { margin: 0 0 0 8px; }
.bitbtn {
  width: 34px; height: 34px; border-radius: 6px; cursor: pointer; font-size: 0.95rem;
  font-weight: 700; background: #0f172a; color: #334155; border: 1.5px solid #1e293b;
}
.bitbtn-on { background: #831843; color: #f9a8d4; border-color: #ec4899; }

.paths { display: flex; gap: 12px; flex-wrap: wrap; }
.path {
  flex: 1 1 280px;
  background: #090e1a; border: 1.5px solid #1e293b; border-radius: 10px; padding: 12px 14px;
  display: flex; flex-direction: column; gap: 10px;
}
.path--b { border-color: #16a34a55; background: #091a0e22; }
.path-head { display: flex; align-items: center; gap: 8px; }
.path-tag {
  width: 20px; height: 20px; border-radius: 5px; font-size: 0.7rem; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  font-family: 'JetBrains Mono', monospace;
}
.path-tag-a { background: #1e293b; color: #94a3b8; }
.path-tag-b { background: #14532d; color: #86efac; }
.path-title { font-size: 0.8rem; color: #94a3b8; }
.path-title em { color: #e2e8f0; font-style: normal; font-weight: 600; }

.lines { display: flex; flex-direction: column; gap: 7px; }
.line { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 0.85rem; }
.ltag { font-size: 0.72rem; color: #475569; min-width: 78px; }
.lval { color: #94a3b8; }
.lval strong { font-weight: 700; }
.lnote { font-size: 0.68rem; color: #475569; }
.dim { color: #475569; }
.hot { color: #fcd34d; }
.cold { color: #86efac; }
.amber { color: #fcd34d; }
.violet { color: #c4b5fd; }
.green { color: #86efac; }

.bitrow { display: flex; gap: 3px; }
.bb {
  width: 24px; height: 28px; display: flex; align-items: center; justify-content: center;
  font-size: 0.85rem; font-weight: 700;
  background: #0f172a; color: #334155; border: 1.5px solid #1e293b; border-radius: 4px;
}
.bb-on { background: #1e3a8a; color: #93c5fd; border-color: #2563eb66; }
.bb-msb { background: #78350f; color: #fcd34d; border-color: #d97706; }
.bb-carry { background: #4c1d95; color: #c4b5fd; border-color: #7c3aed; margin-right: 6px; }

.verdict {
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
  background: #0d1628; border: 1.5px solid #16a34a55; border-radius: 10px; padding: 10px 16px;
}
.v-side { display: flex; align-items: center; gap: 8px; }
.v-lbl { font-size: 0.7rem; color: #475569; text-transform: uppercase; letter-spacing: 0.1em; }
.v-val { font-size: 1.4rem; font-weight: 700; }
.v-eq { color: #334155; }
.v-msg { font-size: 0.78rem; color: #86efac; margin-left: auto; }

.algebra {
  text-align: center; font-size: 1.15rem; font-weight: 700; color: #e2e8f0;
  background: #090e1a; border: 1.5px dashed #334155; border-radius: 10px; padding: 12px;
  letter-spacing: 0.02em;
}
</style>
