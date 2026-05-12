# 🔢 Double Dabble Visualizer

<div align="center">

**Uma visualização interativa e animada do algoritmo Double Dabble — conversão de binário para BCD passo a passo.**

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-gustavo--qss.github.io-4f46e5?style=for-the-badge)](https://gustavo-qss.github.io/double-dabble/)
[![Vue 3](https://img.shields.io/badge/Vue-3-42b883?style=for-the-badge&logo=vue.js)](https://vuejs.org/)
[![GSAP](https://img.shields.io/badge/GSAP-Animations-88ce02?style=for-the-badge)](https://gsap.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)

</div>

---

## ✨ O que é este projeto?

O **Double Dabble Visualizer** é uma ferramenta educacional que anima o algoritmo Double Dabble em tempo real. Você escolhe qualquer número de **0 a 255**, aperta play, e assiste cada passo da conversão acontecer — bits se deslocando, nibbles sendo verificados, somas de +3 aparecendo em destaque.

Ideal para estudantes de Sistemas Digitais, Arquitetura de Computadores ou qualquer pessoa curiosa sobre como hardware converte binário em decimal sem usar divisão.

---

## 🧠 Como o algoritmo funciona?

O Double Dabble converte um número binário para **BCD (Binary Coded Decimal)** — uma representação onde cada dígito decimal ocupa 4 bits separados.

### A regra é simples:

> Para cada bit do número de entrada (do MSB ao LSB):
> 1. **Verifique** cada nibble BCD (ones → tens → hundreds)
> 2. Se um nibble for **≥ 5**, some **3** a ele
> 3. **Desloque** todos os bits uma posição à esquerda, puxando o próximo bit da entrada

### Por que somar 3?

A base decimal tem 10 valores (0–9), mas um nibble de 4 bits cabe até 15. Ao somar 3 antes do shift, garantimos que valores ≥ 5 "transbordem" corretamente para o próximo nibble após o shift — equivalente ao carry de uma multiplicação por 2 na base 10.

### Exemplo: 243 → `0b11110011`

```
 HUNDREDS   TENS    ONES   │  BINARY INPUT
 ────────  ──────  ──────  │  ────────────
 0000      0000    0000    │  11110011     ← início
 0000      0000    0001    │  1110011      ← shift (bit '1' entra)
 0000      0000    0011    │  110011       ← shift
 0000      0000    0111    │  10011        ← shift (ones = 7 ≥ 5 → +3)
 0000      0000    1010    │  10011        ← +3 aplicado
 0000      0001    0101    │  0011         ← shift (ones = 5 ≥ 5 → +3)
 0000      0001    1000    │  0011         ← +3 aplicado
 0000      0011    0000    │  011          ← shift
 0000      0110    0000    │  11           ← shift (tens = 6 ≥ 5 → +3)
 0000      1001    0000    │  11           ← +3 aplicado
 0001      0010    0001    │  1            ← shift
 0010      0100    0011    │  (vazio)      ← shift final

   2         4       3    = 243 ✓
```

---

## 🎮 Como usar o visualizador

| Controle | Função |
|---|---|
| **Slider / Campo numérico** | Escolhe o valor de entrada (0–255) |
| **▶ Play / ⏸ Pause** | Inicia ou pausa a animação automática |
| **◀ / ▶** | Navega um passo por vez |
| **↺ Reset** | Volta ao início |
| **⏭ End** | Pula para o resultado final |
| **Velocidade** | 0.25× a 4× — controla o ritmo da animação |
| **Timeline** | Clique em qualquer ponto para pular direto ao passo |

### Legenda de cores dos bits

| Cor | Significado |
|---|---|
| 🔵 Azul | Bit 1 neutro |
| ⬛ Escuro | Bit 0 neutro |
| 💠 Azul brilhante | Nibble sendo verificado (CHECK) |
| 🟠 Âmbar | Nibble ≥ 5, prestes a receber +3 |
| 🟢 Verde | Nibble após receber +3 (ADD3) |
| 🟣 Roxo | Bits durante o shift |
| 🩷 Rosa | Bit recém-chegado do input para o BCD |
| ⬛ Quase preto | Bit já consumido do input |
| 🟡 Dourado | Resultado final |

---

## 🚀 Rodando localmente

```bash
# Clone o repositório
git clone https://github.com/gustavo-qss/double-dabble.git
cd double-dabble

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

Acesse **http://localhost:5173** no navegador.

```bash
# Build para produção
npm run build
```

---

## 🛠️ Stack

| Tecnologia | Uso |
|---|---|
| [Vue 3](https://vuejs.org/) + `<script setup>` | Framework reativo, composables |
| [Vite 8](https://vite.dev/) | Build tool e dev server |
| [GSAP](https://gsap.com/) | Animações de shift, pulse e add3 |
| [Tailwind CSS v4](https://tailwindcss.com/) | Estilização utilitária |
| [@vueuse/core](https://vueuse.org/) | Utilitários reativos |
| GitHub Actions | CI/CD → deploy automático no GitHub Pages |

---

## 📁 Estrutura do projeto

```
src/
├── utils/
│   └── algorithm.js          # Algoritmo puro — gera todos os passos com snapshots
├── composables/
│   └── useDoubleDabble.js    # Estado reativo + controles de playback
└── components/
    ├── DoubleDabbleVisualizer.vue  # Orquestrador principal + animações GSAP
    ├── NibbleGroup.vue             # Grupo de 4 bits com animação de +3
    ├── BinaryPanel.vue             # Painel de entrada binária
    ├── BitCell.vue                 # Célula individual com estados de cor
    ├── StepBanner.vue              # Descrição do passo atual
    └── Controls.vue                # Play/Pause/Step/Speed/Input
```

---

## 📚 Referências

- [Wikipedia — Double Dabble](https://en.wikipedia.org/wiki/Double_dabble)
- [Why The Double Dabble Algorithm Works — Yonatan Schachter](https://yonatanschachter.com/posts/double-dabble/)

---

<div align="center">

Feito com ☕ e muitos bits

</div>
