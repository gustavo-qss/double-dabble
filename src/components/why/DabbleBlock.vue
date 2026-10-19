<script setup>
import { computed } from 'vue'

const rows = computed(() =>
  Array.from({ length: 16 }, (_, v) => {
    const fix = v >= 5
    const out = v <= 9 ? (fix ? v + 3 : v) : null
    return {
      v,
      inBits: v.toString(2).padStart(4, '0').split(''),
      fix,
      out,
      outBits: out === null ? ['–', '–', '–', '–'] : out.toString(2).padStart(4, '0').split(''),
      impossible: v > 9,
    }
  })
)
</script>

<template>
  <div class="tt">
    <p class="why-p">
      O bloco verde do seu circuito é a coisa mais simples da história: entram 4 bits,
      saem 4 bits, e a única regra é <strong>se o valor for ≥ 5, soma 3</strong>.
      Sem memória, sem clock — é pura combinatória.
    </p>

    <div class="tt-wrap">
      <table class="tt-table font-mono">
        <thead>
          <tr>
            <th>dígito</th>
            <th>entra</th>
            <th>≥ 5</th>
            <th>sai</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.v" :class="{ 'row-dead': r.impossible, 'row-fix': r.fix && !r.impossible }">
            <td class="td-v">{{ r.v }}</td>
            <td>
              <span class="bits">
                <span v-for="(b, i) in r.inBits" :key="i" class="bb" :class="b === '1' ? 'bb-on' : ''">{{ b }}</span>
              </span>
            </td>
            <td :class="r.fix ? 'yes' : 'no'">{{ r.impossible ? '' : (r.fix ? 'sim' : '·') }}</td>
            <td>
              <span class="bits">
                <span v-for="(b, i) in r.outBits" :key="i" class="bb"
                  :class="[b === '1' ? 'bb-on' : '', b === '1' && i === 0 ? 'bb-msb' : '', r.impossible ? 'bb-dead' : '']">{{ b }}</span>
              </span>
            </td>
            <td class="td-note">
              <template v-if="r.impossible">nunca acontece</template>
              <template v-else-if="r.fix">{{ r.v }} + 3 = {{ r.out }} — o bit 8 liga e o deslocamento o leva embora</template>
              <template v-else>passa igual</template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="why-p">
      As seis últimas linhas nunca acontecem: um dígito BCD válido vai de 0 a 9, então
      de 10 a 15 o bloco pode fazer o que quiser — são <em>don't cares</em>, e é por isso
      que ele sai tão barato em portas lógicas. O detector de "≥ 5" é só
      <span class="why-k">b3 + b2·(b1 + b0)</span>, e o "+3" é um somador de 4 bits
      com a constante <span class="why-k">0011</span> entrando quando o detector liga.
    </p>
  </div>
</template>

<style scoped>
.tt { display: flex; flex-direction: column; gap: 14px; }
.tt-wrap { overflow-x: auto; }
.tt-table { border-collapse: collapse; font-size: 0.8rem; min-width: 460px; }
.tt-table th {
  text-align: left; font-size: 0.66rem; font-weight: 600; color: #475569;
  padding: 4px 10px; border-bottom: 1.5px solid #1e293b;
}
.tt-table td { padding: 3px 10px; color: #94a3b8; }
.td-v { font-weight: 700; color: #e2e8f0; width: 48px; }
.td-note { font-size: 0.72rem; color: #475569; }
.row-fix { background: #78350f1a; }
.row-dead { opacity: 0.4; }
.row-dead .td-v { color: #475569; }
.yes { color: #fcd34d; font-size: 0.72rem; }
.no { color: #334155; }

.bits { display: flex; gap: 3px; }
.bb {
  width: 22px; height: 26px; display: flex; align-items: center; justify-content: center;
  font-size: 0.8rem; font-weight: 700;
  background: #0f172a; color: #334155; border: 1.5px solid #1e293b; border-radius: 4px;
}
.bb-on { background: #1e3a8a; color: #93c5fd; border-color: #2563eb66; }
.bb-msb { background: #78350f; color: #fcd34d; border-color: #d97706; }
.bb-dead { background: transparent; border-color: transparent; color: #1e293b; }
</style>
