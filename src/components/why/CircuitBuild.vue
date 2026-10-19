<script setup>
import { computed, ref } from 'vue'

/**
 * Reconstrução simbólica do circuito combinacional (o Double Dabble "desenrolado"):
 * a cada estágio entra mais um bit da entrada, e os blocos DABBLE vão aparecendo
 * só onde um dígito pode de fato chegar a 5.
 */
const stages = [
  {
    k: 0,
    h: ['0', '0', '0', '0'], t: ['0', '0', '0', '0'], o: ['0', '0', '0', '0'],
    inp: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'],
    newBlocks: [],
    title: 'O espaço de trabalho',
    note: 'Vinte fios: doze do espaço BCD (centenas, dezenas, unidades) e os oito bits da entrada, de a = 128 até h = 1. Nada ligado ainda.',
  },
  {
    k: 3,
    h: ['0', '0', '0', '0'], t: ['0', '0', '0', '0'], o: ['0', 'a', 'b', 'c'],
    inp: ['d', 'e', 'f', 'g', 'h', '0', '0', '0'],
    newBlocks: [],
    title: 'Os três primeiros bits são de graça',
    note: 'O valor parcial de 3 bits vai no máximo até 7 — nenhum dígito decimal consegue estourar ainda. Por isso a, b e c entram direto nas unidades, sem bloco nenhum no caminho.',
  },
  {
    k: 4,
    h: ['0', '0', '0', '0'], t: ['0', '0', '0', 'T3'], o: ['T2', 'T1', 'T0', 'd'],
    inp: ['e', 'f', 'g', 'h', '0', '0', '0', '0'],
    newBlocks: ['T'],
    title: 'Primeiro DABBLE',
    note: 'Agora as unidades podem valer até 7, e 7 ≥ 5: dobrar estouraria a casa. Entra o primeiro bloco. Repare no que ele faz com a fiação: T3, o bit mais alto da saída corrigida, é ligado na casa de baixo das DEZENAS — ele é o vai-um. T2 T1 T0 descem uma posição e o bit d ocupa o buraco que sobrou.',
  },
  {
    k: 5,
    h: ['0', '0', '0', '0'], t: ['0', '0', 'T3', 'U3'], o: ['U2', 'U1', 'U0', 'e'],
    inp: ['f', 'g', 'h', '0', '0', '0', '0', '0'],
    newBlocks: ['U'],
    title: 'As dezenas ainda não precisam de nada',
    note: 'Com 4 bits o valor parcial é no máximo 15, então as dezenas valem 0 ou 1. Um não chega nem perto de 5 — as dezenas só deslizam para a esquerda, sem lógica alguma.',
  },
  {
    k: 6,
    h: ['0', '0', '0', '0'], t: ['0', 'T3', 'U3', 'V3'], o: ['V2', 'V1', 'V0', 'f'],
    inp: ['g', 'h', '0', '0', '0', '0', '0', '0'],
    newBlocks: ['V'],
    title: 'Continua só uma fileira',
    note: 'Valor parcial ≤ 31 → as dezenas chegam no máximo a 3. Ainda abaixo de 5, ainda sem bloco lá em cima.',
  },
  {
    k: 7,
    h: ['0', '0', '0', 'W3'], t: ['W2', 'W1', 'W0', 'X3'], o: ['X2', 'X1', 'X0', 'g'],
    inp: ['h', '0', '0', '0', '0', '0', '0', '0'],
    newBlocks: ['W', 'X'],
    title: 'Nasce o segundo andar',
    note: 'Valor parcial ≤ 63 — e 63 já passou de 50, então as dezenas finalmente podem valer 5 ou 6. É aqui que o circuito deixa de ser uma fileira: W corrige as dezenas, X corrige as unidades. E W3 vira o vai-um das CENTENAS.',
  },
  {
    k: 8,
    h: ['0', '0', 'W3', 'Y3'], t: ['Y2', 'Y1', 'Y0', 'Z3'], o: ['Z2', 'Z1', 'Z0', 'h'],
    inp: ['0', '0', '0', '0', '0', '0', '0', '0'],
    newBlocks: ['Y', 'Z'],
    title: 'Último bit — e acabou',
    note: 'Valor parcial ≤ 127: dezenas podem chegar a 9, unidades também. Dois blocos. As centenas nunca ganham um: 255 dá no máximo 2 centenas, e 2 < 5. Elas nem precisam dos quatro bits — só de dois.',
  },
]

const si = ref(0)
const stage = computed(() => stages[si.value])
const blockCount = computed(() =>
  stages.slice(0, si.value + 1).reduce((n, s) => n + s.newBlocks.length, 0)
)
const isLast = computed(() => si.value === stages.length - 1)

function cell(sym) {
  if (sym.length === 1 && sym >= '0' && sym <= '9') return { base: sym, sub: '', kind: 'const' }
  if (sym.length === 1) return { base: sym, sub: '', kind: 'input' }
  return { base: sym[0], sub: sym.slice(1), kind: 'block' }
}

function isNew(sym) {
  return sym.length > 1 && stage.value.newBlocks.includes(sym[0])
}

// tabela de limites: por que cada bloco existe (ou não)
const bounds = [
  { bit: 'd', max: 7, ones: true, tens: false, blocks: 'T' },
  { bit: 'e', max: 15, ones: true, tens: false, blocks: 'U' },
  { bit: 'f', max: 31, ones: true, tens: false, blocks: 'V' },
  { bit: 'g', max: 63, ones: true, tens: true, blocks: 'W + X' },
  { bit: 'h', max: 127, ones: true, tens: true, blocks: 'Y + Z' },
]

// figura "o deslocamento é fiação"
const topCells = ['t3', 't2', 't1', 't0', 'o3', 'o2', 'o1', 'o0']
const botCells = ['t2', 't1', 't0', 'o3', 'o2', 'o1', 'o0', 'bit']
const X = (i) => 60 + i * 44
</script>

<template>
  <div class="cb">
    <!-- ── stepper simbólico ─────────────────────────────── -->
    <div class="stage-head">
      <div class="stage-title">
        <span class="stage-n font-mono">{{ si }}</span>
        {{ stage.title }}
      </div>
      <div class="stage-meta font-mono">
        <span class="meta-chip">{{ stage.k }}/8 bits</span>
        <span class="meta-chip meta-chip--green">{{ blockCount }} bloco{{ blockCount === 1 ? '' : 's' }}</span>
      </div>
    </div>

    <!-- display estilo simulador -->
    <div class="display">
      <div class="groups">
        <div class="group">
          <div class="group-cells font-mono">
            <div v-for="(s, i) in stage.h" :key="i" class="scell" :class="[`k-${cell(s).kind}`, { 'k-new': isNew(s) }]">
              {{ cell(s).base }}<sub v-if="cell(s).sub">{{ cell(s).sub }}</sub>
            </div>
          </div>
          <div class="group-label">BCD (centenas)</div>
        </div>
        <div class="group">
          <div class="group-cells font-mono">
            <div v-for="(s, i) in stage.t" :key="i" class="scell" :class="[`k-${cell(s).kind}`, { 'k-new': isNew(s) }]">
              {{ cell(s).base }}<sub v-if="cell(s).sub">{{ cell(s).sub }}</sub>
            </div>
          </div>
          <div class="group-label">BCD (dezenas)</div>
        </div>
        <div class="group">
          <div class="group-cells font-mono">
            <div v-for="(s, i) in stage.o" :key="i" class="scell" :class="[`k-${cell(s).kind}`, { 'k-new': isNew(s) }]">
              {{ cell(s).base }}<sub v-if="cell(s).sub">{{ cell(s).sub }}</sub>
            </div>
          </div>
          <div class="group-label">BCD (unidades)</div>
        </div>
        <div class="group group--in">
          <div class="group-cells font-mono">
            <div v-for="(s, i) in stage.inp" :key="i" class="scell" :class="`k-${cell(s).kind}`">
              {{ cell(s).base }}
            </div>
          </div>
          <div class="group-label">Entrada</div>
        </div>
      </div>
    </div>

    <!-- blocos desse estágio -->
    <div class="blocks-row">
      <div class="blocks-strip">
        <template v-for="(s, idx) in stages.slice(0, si + 1)" :key="idx">
          <span
            v-for="b in s.newBlocks" :key="b"
            class="blk font-mono" :class="{ 'blk-new': idx === si }"
          >{{ b }}</span>
        </template>
        <span v-if="blockCount === 0" class="blk-none font-mono">— nenhum bloco ainda —</span>
      </div>
      <div class="stage-nav">
        <button class="nbtn" :disabled="si === 0" @click="si = 0">⏮</button>
        <button class="nbtn" :disabled="si === 0" @click="si--">◀</button>
        <button class="nbtn nbtn--main" :disabled="isLast" @click="si++">▶</button>
        <button class="nbtn" :disabled="isLast" @click="si = stages.length - 1">⏭</button>
      </div>
    </div>

    <p class="why-p stage-note">{{ stage.note }}</p>

    <!-- ── o deslocamento é fiação ───────────────────────── -->
    <div class="figure">
      <div class="why-label">o deslocamento não é lógica, é fiação</div>
      <svg viewBox="0 0 470 185" class="wiring">
        <defs>
          <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569" />
          </marker>
        </defs>

        <!-- linha de cima: saída dos blocos -->
        <g v-for="(c, i) in topCells" :key="'t' + i">
          <rect :x="X(i)" y="18" width="36" height="32" rx="5"
            :class="i < 4 ? 'box-tens' : 'box-ones'" />
          <text :x="X(i) + 18" y="39" class="box-txt">{{ c }}</text>
        </g>
        <text x="60" y="12" class="fig-lbl">dezenas</text>
        <text x="236" y="12" class="fig-lbl">unidades (já corrigidas)</text>

        <!-- setas -->
        <line v-for="i in 7" :key="'a' + i"
          :x1="X(i) + 18" y1="54" :x2="X(i - 1) + 18" y2="112"
          class="arrow" marker-end="url(#ah)" />
        <line :x1="X(0) + 18" y1="54" x2="36" y2="92" class="arrow" marker-end="url(#ah)" />
        <text x="4" y="110" class="fig-lbl fig-lbl--v">sobe pras centenas</text>
        <line x1="444" y1="92" :x2="X(7) + 20" y2="112" class="arrow arrow--in" marker-end="url(#ah)" />
        <text x="448" y="84" class="fig-lbl fig-lbl--in" text-anchor="end">próximo bit</text>

        <!-- linha de baixo: depois do deslocamento -->
        <g v-for="(c, i) in botCells" :key="'b' + i">
          <rect :x="X(i)" y="116" width="36" height="32" rx="5"
            :class="i < 4 ? 'box-tens' : (i === 7 ? 'box-in' : 'box-ones')" />
          <text :x="X(i) + 18" y="137" class="box-txt">{{ c }}</text>
        </g>
        <text x="60" y="166" class="fig-lbl">dezenas</text>
        <text x="236" y="166" class="fig-lbl">unidades</text>
      </svg>
      <p class="why-p">
        Num circuito combinacional, deslocar não custa nada: é só ligar cada saída
        uma casa à esquerda. Todo o trabalho sobra para o bloco DABBLE, que faz uma
        única coisa — <strong>se o dígito for ≥ 5, soma 3</strong>.
      </p>
    </div>

    <!-- ── tabela dos limites ────────────────────────────── -->
    <div class="bounds">
      <div class="why-label">por que são exatamente 7 blocos</div>
      <table class="btable font-mono">
        <thead>
          <tr>
            <th>antes de entrar</th>
            <th>valor parcial ≤</th>
            <th>unidades ≥ 5?</th>
            <th>dezenas ≥ 5?</th>
            <th>blocos</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="b in bounds" :key="b.bit">
            <td class="td-bit">{{ b.bit }}</td>
            <td>{{ b.max }}</td>
            <td :class="b.ones ? 'yes' : 'no'">{{ b.ones ? 'pode' : 'não' }}</td>
            <td :class="b.tens ? 'yes' : 'no'">{{ b.tens ? 'pode' : 'não' }}</td>
            <td class="td-blk">{{ b.blocks }}</td>
          </tr>
          <tr class="trow-total">
            <td colspan="4">centenas: precisariam de valor ≥ 500 — impossível em 8 bits</td>
            <td class="td-blk">7</td>
          </tr>
        </tbody>
      </table>
      <p class="why-p">
        Uma casa só ganha um bloco quando o valor parcial consegue colocar um 5 nela:
        <span class="why-k">≥ 5</span> para as unidades,
        <span class="why-k">≥ 50</span> para as dezenas,
        <span class="why-k">≥ 500</span> para as centenas.
        Como o valor parcial dobra a cada bit (1, 3, 7, 15, 31, 63, 127, 255), as
        dezenas só acordam no sétimo bit e as centenas nunca acordam.
        <strong>É daí que vem o formato de triângulo do circuito</strong> —
        5 blocos nas unidades + 2 nas dezenas + 0 nas centenas.
      </p>
      <p class="why-p">
        E tem um detalhe bonito no seu build: as centenas nunca passam de 2
        (255 → 2 5 5), então os bits <span class="why-k">CENTENA 8</span> e
        <span class="why-k">CENTENA 4</span> são zero para sempre. Por isso eles ficam
        sem fio nenhum, apagados.
      </p>
    </div>
  </div>
</template>

<style scoped>
.cb { display: flex; flex-direction: column; gap: 16px; }

.stage-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.stage-title { font-size: 0.95rem; font-weight: 600; color: #e2e8f0; display: flex; align-items: center; gap: 10px; }
.stage-n {
  width: 26px; height: 26px; border-radius: 6px; display: flex; align-items: center; justify-content: center;
  background: #1e3a8a; color: #93c5fd; font-size: 0.8rem; font-weight: 700;
}
.stage-meta { display: flex; gap: 6px; }
.meta-chip {
  font-size: 0.68rem; padding: 3px 8px; border-radius: 5px;
  background: #0f172a; border: 1px solid #1e293b; color: #64748b;
}
.meta-chip--green { color: #86efac; border-color: #16a34a55; background: #14532d33; }

/* display estilo simulador */
.display {
  background: #141a33; border: 1.5px solid #2a3356; border-radius: 10px; padding: 10px 12px;
  overflow-x: auto;
}
.groups { display: flex; gap: 8px; min-width: min-content; }
.group { display: flex; flex-direction: column; gap: 4px; }
.group-cells {
  display: flex; gap: 2px; padding: 4px 6px;
  border: 1.5px solid #3b4675; border-radius: 6px;
}
.group--in .group-cells { border-color: #4a5586; }
.group-label { font-size: 0.6rem; color: #8a93c0; text-align: center; letter-spacing: 0.04em; }
.scell {
  width: 24px; height: 32px; display: flex; align-items: center; justify-content: center;
  font-size: 1.05rem; font-weight: 600; border-bottom: 2px solid #3b4675;
  transition: color 0.2s, text-shadow 0.2s;
}
.scell sub { font-size: 0.55em; line-height: 1; }
.k-const { color: #4b5583; }
.k-input { color: #e2e8f0; }
.k-block { color: #4ade80; }
.k-new { text-shadow: 0 0 10px #4ade8099; }

/* blocos acumulados */
.blocks-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.blocks-strip { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
.blk {
  width: 34px; height: 30px; display: flex; align-items: center; justify-content: center;
  border-radius: 5px; font-size: 0.85rem; font-weight: 700;
  background: #14532d55; border: 1.5px solid #16a34a66; color: #86efac;
}
.blk-new { background: #16a34a; border-color: #4ade80; color: #04260f; box-shadow: 0 0 14px #16a34a66; }
.blk-none { font-size: 0.75rem; color: #334155; }

.stage-nav { display: flex; gap: 4px; }
.nbtn {
  width: 34px; height: 30px; border-radius: 6px; border: 1.5px solid #1e293b;
  background: #0f172a; color: #94a3b8; cursor: pointer; font-size: 0.75rem; transition: all 0.15s;
}
.nbtn:hover:not(:disabled) { background: #1e293b; color: #e2e8f0; }
.nbtn:disabled { opacity: 0.3; cursor: not-allowed; }
.nbtn--main { background: #1d4ed8; border-color: #2563eb; color: #fff; }
.nbtn--main:hover:not(:disabled) { background: #2563eb; }

.stage-note { min-height: 3.2em; }

/* figura */
.figure {
  background: #090e1a; border: 1.5px solid #1e293b; border-radius: 10px;
  padding: 14px 18px; display: flex; flex-direction: column; gap: 10px;
}
.wiring { width: 100%; max-width: 560px; margin: 0 auto; display: block; }
.box-tens { fill: #4c1d9544; stroke: #7c3aed88; stroke-width: 1.5; }
.box-ones { fill: #1e3a8a44; stroke: #2563eb88; stroke-width: 1.5; }
.box-in   { fill: #83184344; stroke: #ec489988; stroke-width: 1.5; }
.box-txt {
  font-family: 'JetBrains Mono', monospace; font-size: 11px; fill: #cbd5e1;
  text-anchor: middle; dominant-baseline: middle;
}
.fig-lbl { font-family: 'Inter', sans-serif; font-size: 9px; fill: #475569; }
.fig-lbl--v { fill: #a78bfa; }
.fig-lbl--in { fill: #f472b6; }
.arrow { stroke: #475569; stroke-width: 1.5; }
.arrow--in { stroke: #be185d; }

/* tabela */
.bounds {
  background: #090e1a; border: 1.5px solid #1e293b; border-radius: 10px;
  padding: 14px 18px; display: flex; flex-direction: column; gap: 10px;
}
.btable { width: 100%; border-collapse: collapse; font-size: 0.78rem; }
.btable th {
  text-align: left; font-weight: 600; color: #475569; font-size: 0.68rem;
  padding: 4px 8px; border-bottom: 1.5px solid #1e293b; white-space: nowrap;
}
.btable td { padding: 5px 8px; color: #94a3b8; border-bottom: 1px solid #0f172a; }
.td-bit { color: #e2e8f0; font-weight: 700; }
.td-blk { color: #86efac; font-weight: 700; }
.yes { color: #fcd34d; }
.no { color: #334155; }
.trow-total td { color: #475569; font-size: 0.72rem; border-bottom: none; }
</style>
