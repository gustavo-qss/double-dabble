import { ref, computed, watch } from 'vue'
import { generateSteps } from '@/utils/algorithm'

export function useDoubleDabble() {
  const inputValue = ref(243)
  const steps = ref([])
  const currentIndex = ref(0)
  const isPlaying = ref(false)
  const speed = ref(1) // multiplier
  let playTimer = null

  // Regenerate steps when input changes
  watch(inputValue, (val) => {
    stop()
    steps.value = generateSteps(val)
    currentIndex.value = 0
  }, { immediate: true })

  const currentStep = computed(() => steps.value[currentIndex.value] ?? null)
  const totalSteps = computed(() => steps.value.length)
  const isFirst = computed(() => currentIndex.value === 0)
  const isLast = computed(() => currentIndex.value >= totalSteps.value - 1)

  const baseDelay = computed(() => {
    // ms between auto-steps
    const map = { 0.25: 2400, 0.5: 1600, 1: 900, 2: 450, 4: 200 }
    return map[speed.value] ?? 900
  })

  function stepForward() {
    if (!isLast.value) currentIndex.value++
  }

  function stepBack() {
    if (!isFirst.value) currentIndex.value--
  }

  function reset() {
    stop()
    currentIndex.value = 0
  }

  function goToEnd() {
    stop()
    currentIndex.value = totalSteps.value - 1
  }

  function play() {
    if (isLast.value) reset()
    isPlaying.value = true
    scheduleNext()
  }

  function pause() {
    isPlaying.value = false
    clearTimeout(playTimer)
  }

  function stop() {
    isPlaying.value = false
    clearTimeout(playTimer)
  }

  function togglePlay() {
    isPlaying.value ? pause() : play()
  }

  function scheduleNext() {
    clearTimeout(playTimer)
    if (!isPlaying.value) return
    playTimer = setTimeout(() => {
      if (isLast.value) {
        isPlaying.value = false
        return
      }
      stepForward()
      scheduleNext()
    }, baseDelay.value)
  }

  // When speed changes mid-play, reschedule
  watch(speed, () => {
    if (isPlaying.value) {
      clearTimeout(playTimer)
      scheduleNext()
    }
  })

  function goToStep(i) {
    stop()
    currentIndex.value = Math.max(0, Math.min(i, totalSteps.value - 1))
  }

  return {
    inputValue,
    steps,
    currentIndex,
    currentStep,
    totalSteps,
    isFirst,
    isLast,
    isPlaying,
    speed,
    stepForward,
    stepBack,
    reset,
    goToEnd,
    goToStep,
    togglePlay,
    play,
    pause,
  }
}
