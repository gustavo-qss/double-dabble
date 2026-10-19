<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import RecipeTrace from './why/RecipeTrace.vue'
import DoubleCarry from './why/DoubleCarry.vue'
import Add3Equivalence from './why/Add3Equivalence.vue'
import CircuitBuild from './why/CircuitBuild.vue'
import DabbleBlock from './why/DabbleBlock.vue'

const emit = defineEmits(['open-sim'])

const sections = [
  { id: 'receita', n: '01', label: 'A receita' },
  { id: 'dobrar', n: '02', label: 'Dobrar em decimal' },
  { id: 'tres', n: '03', label: 'Por que +3' },
  { id: 'bit', n: '04', label: 'O bit que entra' },
  { id: 'circuito', n: '05', label: 'O circuito' },
  { id: 'bloco', n: '06', label: 'Dentro do bloco' },
]

const active = ref('receita')
let observer = null

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) active.value = e.target.id
      }
    },
    { rootMargin: '-120px 0px -65% 0px' }
  )
  sections.forEach((s) => {
    const el = document.getElementById(s.id)
    if (el) observer.observe(el)
  })
})

onUnmounted(() => observer?.disconnect())

function goTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div class="why">
    <!-- ── intro ─────────────────────────────────────────── -->
    <header class="hero">
      <div class="eyebrow font-mono">por que isso funciona</div>
      <h1 class="h1">Somar 3 e deslocar.<br />Mas por que <em>3</em>?</h1>
      <p class="lede">
        O Double Dabble parece um truque tirado do nada: "se o dígito for maior ou igual a 5,
        some 3, depois desloque". Nenhuma dessas duas constantes é arbitrária — e, quando você
        vê de onde elas vêm, o circuito inteiro (inclusive o formato de triângulo dele)
        deixa de ser decorado e vira consequência.
      </p>
      <div class="srcs">
        <a class="src" href="https://youtu.be/hEDQpqhY2MA?list=PLFt_AvWsXl0dPhqVsKt1Ni_46ARyiCGSq&t=1450"
          target="_blank" rel="noopener">
          <span class="src-tag">vídeo</span>
          Sebastian Lague — Visualizing Data with 7-Segment Displays (24:10)
        </a>
        <a class="src" href="https://yons.ch/posts/why-the-double-dabble-algorithm-works/"
          target="_blank" rel="noopener">
          <span class="src-tag">texto</span>
          Yonatan Schachter — Why The Double Dabble Algorithm Works
        </a>
      </div>
    </header>

    <!-- ── navegação das seções ──────────────────────────── -->
    <nav class="secnav">
      <button
        v-for="s in sections" :key="s.id"
        class="secbtn font-mono"
        :class="{ 'secbtn--active': active === s.id }"
        @click="goTo(s.id)"
      >
        <span class="secbtn-n">{{ s.n }}</span>{{ s.label }}
      </button>
    </nav>

    <!-- ── 01 ────────────────────────────────────────────── -->
    <section id="receita" class="sec">
      <div class="sec-head">
        <span class="sec-n font-mono">01</span>
        <h2 class="h2">Um número não é uma string: é uma receita</h2>
      </div>
      <p class="why-p">
        <span class="why-k">0b10101</span> não é "um monte de bits". Lido da esquerda para a
        direita, ele é uma sequência de instruções: comece em zero e, para cada bit,
        <strong>dobre o que você tem e some o bit</strong>. O resultado é o número — e a receita
        é a mesma independente da base em que você faz as contas. Se você executar essa receita
        com uma calculadora decimal na mão, o que sobra no visor é a representação decimal.
      </p>
      <div class="why-panel">
        <RecipeTrace />
      </div>
    </section>

    <!-- ── 02 ────────────────────────────────────────────── -->
    <section id="dobrar" class="sec">
      <div class="sec-head">
        <span class="sec-n font-mono">02</span>
        <h2 class="h2">Então só falta dobrar em decimal</h2>
      </div>
      <p class="why-p">
        A receita precisa de duas operações: <strong>×2</strong> e <strong>+bit</strong>.
        Fazer isso em cima de dígitos decimais é escola primária — o único detalhe é o vai-um.
      </p>
      <div class="why-panel">
        <DoubleCarry />
      </div>
    </section>

    <!-- ── 03 ────────────────────────────────────────────── -->
    <section id="tres" class="sec">
      <div class="sec-head">
        <span class="sec-n font-mono">03</span>
        <h2 class="h2">O +6 vira +3 quando muda de lado</h2>
      </div>
      <p class="why-p">
        Somar 6 <em>depois</em> de dobrar conserta o dígito, mas exige detectar o estouro e
        propagar o vai-um na mão. A sacada é fazer a correção <em>antes</em> do deslocamento:
        como tudo vai ser dobrado, basta somar a metade.
      </p>
      <div class="why-panel">
        <Add3Equivalence />
      </div>
    </section>

    <!-- ── 04 ────────────────────────────────────────────── -->
    <section id="bit" class="sec">
      <div class="sec-head">
        <span class="sec-n font-mono">04</span>
        <h2 class="h2">E o bit que entra? Nunca estraga nada</h2>
      </div>
      <div class="why-panel small-panel">
        <div class="proof font-mono">
          <div class="proof-line">depois de dobrar, o dígito das unidades é <strong class="g">par</strong></div>
          <div class="proof-line">o maior dígito par é <strong class="g">8</strong></div>
          <div class="proof-line">8 + 1 = <strong class="g">9</strong> — ainda é um dígito</div>
        </div>
        <p class="why-p">
          Por isso o "+0 ou +1" da receita não precisa de correção nenhuma: o bit que entra
          cai no buraco deixado pelo deslocamento e pronto. No circuito, isso é literalmente
          um fio ligando o bit de entrada à casa mais baixa das unidades.
        </p>
      </div>
    </section>

    <!-- ── 05 ────────────────────────────────────────────── -->
    <section id="circuito" class="sec">
      <div class="sec-head">
        <span class="sec-n font-mono">05</span>
        <h2 class="h2">Agora o circuito se monta sozinho</h2>
      </div>
      <p class="why-p">
        No simulador de lógica não existe clock nem registrador: a conversão inteira é
        desenrolada no espaço. Cada estágio é um bit entrando, cada deslocamento é fiação,
        e os blocos DABBLE aparecem apenas onde uma casa decimal <em>consegue</em> chegar a 5.
        Avance os estágios e veja o triângulo nascer.
      </p>
      <div class="why-panel">
        <CircuitBuild />
      </div>
    </section>

    <!-- ── 06 ────────────────────────────────────────────── -->
    <section id="bloco" class="sec">
      <div class="sec-head">
        <span class="sec-n font-mono">06</span>
        <h2 class="h2">Dentro do bloco verde</h2>
      </div>
      <div class="why-panel">
        <DabbleBlock />
      </div>
    </section>

    <!-- ── fecho ─────────────────────────────────────────── -->
    <section class="sec outro">
      <h2 class="h2">Resumindo em quatro linhas</h2>
      <ol class="recap">
        <li><span class="recap-n font-mono">1</span> Ler os bits da esquerda para a direita é "dobre e some o bit".</li>
        <li><span class="recap-n font-mono">2</span> Dobrar em decimal estoura quando o dígito é ≥ 5 — e aí vale +6 no nibble.</li>
        <li><span class="recap-n font-mono">3</span> Somar 6 depois de dobrar = somar 3 antes, e aí o vai-um sai sozinho no deslocamento.</li>
        <li><span class="recap-n font-mono">4</span> Cada casa só precisa de lógica depois que o valor parcial consegue enchê-la.</li>
      </ol>
      <button class="cta" @click="emit('open-sim')">
        ver o algoritmo rodando passo a passo →
      </button>
    </section>
  </div>
</template>

<style scoped>
.why {
  max-width: 820px;
  margin: 0 auto;
  padding: 28px 20px 80px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* hero */
.hero { display: flex; flex-direction: column; gap: 14px; padding: 12px 0 28px; }
.eyebrow { font-size: 0.7rem; letter-spacing: 0.22em; color: #475569; text-transform: uppercase; }
.h1 {
  font-size: 2.3rem; line-height: 1.12; font-weight: 700; letter-spacing: -0.02em;
  color: #e2e8f0;
}
.h1 em {
  font-style: normal;
  background: linear-gradient(135deg, #fbbf24, #f0abfc);
  -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
}
.lede { font-size: 1rem; line-height: 1.7; color: #94a3b8; max-width: 64ch; }

.srcs { display: flex; flex-direction: column; gap: 6px; margin-top: 4px; }
.src {
  display: flex; align-items: center; gap: 8px;
  font-size: 0.78rem; color: #64748b; text-decoration: none;
  padding: 6px 10px; border-radius: 7px; border: 1px solid #1e293b; background: #0d1628;
  transition: all 0.15s; width: fit-content; max-width: 100%;
}
.src:hover { border-color: #334155; color: #cbd5e1; }
.src-tag {
  font-family: 'JetBrains Mono', monospace; font-size: 0.6rem; letter-spacing: 0.1em;
  text-transform: uppercase; color: #60a5fa; background: #1e3a8a44;
  border-radius: 4px; padding: 2px 6px;
}

/* nav das seções */
.secnav {
  position: sticky; top: 52px; z-index: 20;
  display: flex; gap: 4px; flex-wrap: wrap;
  padding: 8px; margin-bottom: 8px;
  background: #0a0f1ee6; backdrop-filter: blur(8px);
  border: 1.5px solid #1e293b; border-radius: 10px;
}
.secbtn {
  display: flex; align-items: center; gap: 6px;
  font-size: 0.7rem; padding: 5px 9px; border-radius: 6px;
  background: transparent; border: 1px solid transparent; color: #475569;
  cursor: pointer; transition: all 0.15s;
}
.secbtn:hover { color: #94a3b8; background: #0f172a; }
.secbtn-n { color: #334155; font-size: 0.62rem; }
.secbtn--active { background: #1e3a8a44; border-color: #2563eb55; color: #93c5fd; }
.secbtn--active .secbtn-n { color: #60a5fa; }

/* seções */
.sec {
  display: flex; flex-direction: column; gap: 12px;
  padding: 28px 0;
  scroll-margin-top: 110px;
}
.sec + .sec { border-top: 1px solid #111c33; }
.sec-head { display: flex; align-items: baseline; gap: 10px; }
.sec-n { font-size: 0.75rem; color: #334155; }
.h2 { font-size: 1.25rem; font-weight: 600; color: #e2e8f0; letter-spacing: -0.01em; }
.small-panel { display: flex; flex-direction: column; gap: 12px; }

.proof { display: flex; flex-direction: column; gap: 6px; }
.proof-line {
  font-size: 0.85rem; color: #64748b;
  padding: 6px 12px; background: #090e1a; border-left: 2px solid #16a34a66; border-radius: 0 6px 6px 0;
}
.g { color: #86efac; }

/* fecho */
.outro { gap: 16px; }
.recap { list-style: none; display: flex; flex-direction: column; gap: 8px; }
.recap li {
  display: flex; align-items: flex-start; gap: 10px;
  font-size: 0.9rem; line-height: 1.6; color: #94a3b8;
}
.recap-n {
  flex-shrink: 0; width: 22px; height: 22px; border-radius: 5px; margin-top: 1px;
  display: flex; align-items: center; justify-content: center;
  background: #1e293b; color: #94a3b8; font-size: 0.7rem; font-weight: 700;
}
.cta {
  align-self: flex-start;
  font-family: 'Inter', sans-serif; font-size: 0.85rem; font-weight: 600;
  padding: 10px 18px; border-radius: 8px; cursor: pointer;
  background: #1d4ed8; border: 1.5px solid #2563eb; color: #fff;
  transition: all 0.15s;
}
.cta:hover { background: #2563eb; }

@media (max-width: 640px) {
  .h1 { font-size: 1.7rem; }
  .secnav { top: 48px; }
}
</style>
