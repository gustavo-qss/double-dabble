/**
 * Double Dabble algorithm step generator.
 *
 * Produces a flat list of steps that the UI consumes one at a time.
 * Each step contains:
 *   - type        : 'INIT' | 'CHECK' | 'ADD3' | 'SHIFT' | 'DONE'
 *   - nibble      : 'hundreds' | 'tens' | 'ones' | null
 *   - nibbleValue : decimal value of the nibble before the action
 *   - nibbleValueAfter : decimal value after +3 (ADD3 only)
 *   - iteration   : which of the N shift iterations (0-based)
 *   - description : human-readable explanation
 *   - state       : full snapshot of bit arrays at this moment
 */
export function generateSteps(inputValue) {
  const n = 8 // bits for 0-255
  const binary = inputValue.toString(2).padStart(n, '0').split('').map(Number)

  // BCD scratch space: [h3,h2,h1,h0, t3,t2,t1,t0, o3,o2,o1,o0]
  let hundreds = [0, 0, 0, 0]
  let tens = [0, 0, 0, 0]
  let ones = [0, 0, 0, 0]
  let remaining = [...binary] // bits not yet shifted in
  let consumed = 0 // how many bits consumed so far

  const steps = []

  const snapshot = () => ({
    hundreds: [...hundreds],
    tens: [...tens],
    ones: [...ones],
    binary: [...binary],
    consumed,
  })

  const nibbleVal = (arr) => parseInt(arr.join(''), 2)

  // INIT
  steps.push({
    type: 'INIT',
    nibble: null,
    nibbleValue: null,
    nibbleValueAfter: null,
    iteration: 0,
    description: `Inicializando: ${inputValue} = 0b${binary.join('')}`,
    state: snapshot(),
  })

  for (let i = 0; i < n; i++) {
    // --- CHECK & possibly ADD3 for each nibble ---
    for (const nibble of ['ones', 'tens', 'hundreds']) {
      const arr = nibble === 'hundreds' ? hundreds : nibble === 'tens' ? tens : ones
      const val = nibbleVal(arr)

      steps.push({
        type: 'CHECK',
        nibble,
        nibbleValue: val,
        nibbleValueAfter: null,
        iteration: i,
        description: `Iteração ${i + 1}: ${nibbleName(nibble)} = ${val} ${val >= 5 ? '≥ 5 → somar 3' : '< 5 → ok'}`,
        state: snapshot(),
      })

      if (val >= 5) {
        const newVal = val + 3
        const newBits = newVal.toString(2).padStart(4, '0').split('').map(Number)
        if (nibble === 'hundreds') hundreds = newBits
        else if (nibble === 'tens') tens = newBits
        else ones = newBits

        steps.push({
          type: 'ADD3',
          nibble,
          nibbleValue: val,
          nibbleValueAfter: newVal,
          iteration: i,
          description: `${nibbleName(nibble)}: ${val} (${arr.join('')}) + 3 = ${newVal} (${newBits.join('')})`,
          state: snapshot(),
        })
      }
    }

    // --- SHIFT ---
    const incomingBit = binary[consumed]
    consumed++

    // Shift the full 12-bit BCD left by 1, bringing incomingBit into ones[3]
    const full12 = [...hundreds, ...tens, ...ones]
    full12.shift() // remove MSB (hundreds[0])
    full12.push(incomingBit)
    hundreds = full12.slice(0, 4)
    tens = full12.slice(4, 8)
    ones = full12.slice(8, 12)

    steps.push({
      type: 'SHIFT',
      nibble: null,
      nibbleValue: null,
      nibbleValueAfter: null,
      iteration: i,
      incomingBit,
      description: `Shift ${i + 1}/8: bit '${incomingBit}' entra em ONES`,
      state: snapshot(),
    })
  }

  // DONE
  const h = nibbleVal(hundreds)
  const t = nibbleVal(tens)
  const o = nibbleVal(ones)
  steps.push({
    type: 'DONE',
    nibble: null,
    nibbleValue: null,
    nibbleValueAfter: null,
    iteration: n,
    description: `Resultado: ${h}${t}${o} = ${inputValue} ✓`,
    state: snapshot(),
  })

  return steps
}

function nibbleName(nibble) {
  return nibble === 'hundreds' ? 'HUNDREDS' : nibble === 'tens' ? 'TENS' : 'ONES'
}
