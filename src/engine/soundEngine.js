import { Howl, Howler } from 'howler'

function createToneWavDataUri(notes, sampleRate = 22050) {
  const segments = notes.map(({ freq, endFreq, duration, volume = 0.25, type = 'sine' }) => {
    const length = Math.floor(sampleRate * duration)
    const buffer = new Float32Array(length)
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate
      const frac = i / length
      const f = endFreq ? freq + (endFreq - freq) * frac : freq
      const env = Math.min(1, i / (sampleRate * 0.012)) * Math.max(0, 1 - frac)
      let sample = 0
      if (type === 'triangle') {
        sample = (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * f * t))
      } else if (type === 'saw') {
        sample = 2 * (f * t - Math.floor(0.5 + f * t))
      } else if (type === 'noise') {
        sample = (Math.random() * 2 - 1) * 0.55
      } else {
        sample = Math.sin(2 * Math.PI * f * t)
      }
      buffer[i] = sample * volume * env
    }
    return buffer
  })

  const totalSamples = segments.reduce((sum, arr) => sum + arr.length, 0)
  const wavBytes = new ArrayBuffer(44 + totalSamples * 2)
  const view = new DataView(wavBytes)

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i))
    }
  }

  writeStr(0, 'RIFF')
  view.setUint32(4, 36 + totalSamples * 2, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeStr(36, 'data')
  view.setUint32(40, totalSamples * 2, true)

  let offset = 44
  for (const seg of segments) {
    for (let i = 0; i < seg.length; i++) {
      const clamped = Math.max(-1, Math.min(1, seg[i]))
      view.setInt16(offset, clamped * 0x7fff, true)
      offset += 2
    }
  }

  const bytes = new Uint8Array(wavBytes)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return `data:audio/wav;base64,${btoa(binary)}`
}

let sounds = null

function getSounds() {
  if (sounds || typeof window === 'undefined') return sounds
  try {
    sounds = {
      tap: new Howl({
        src: [createToneWavDataUri([{ freq: 520, duration: 0.05, volume: 0.15, type: 'triangle' }])],
        format: ['wav'],
      }),
      whoosh: new Howl({
        src: [createToneWavDataUri([{ freq: 320, endFreq: 980, duration: 0.24, volume: 0.2, type: 'noise' }])],
        format: ['wav'],
      }),
      heartbeat: new Howl({
        src: [
          createToneWavDataUri([
            { freq: 95, endFreq: 60, duration: 0.14, volume: 0.3 },
            { freq: 60, duration: 0.12, volume: 0.01 },
            { freq: 110, endFreq: 65, duration: 0.16, volume: 0.28 },
          ]),
        ],
        format: ['wav'],
      }),
      ding: new Howl({
        src: [
          createToneWavDataUri([
            { freq: 880, duration: 0.08, volume: 0.22 },
            { freq: 1174.66, duration: 0.2, volume: 0.24 },
          ]),
        ],
        format: ['wav'],
      }),
      tick: new Howl({
        src: [createToneWavDataUri([{ freq: 740, duration: 0.04, volume: 0.14, type: 'triangle' }])],
        format: ['wav'],
      }),
      coin: new Howl({
        src: [
          createToneWavDataUri([
            { freq: 987.77, duration: 0.06, volume: 0.18 },
            { freq: 1318.51, duration: 0.14, volume: 0.2 },
          ]),
        ],
        format: ['wav'],
      }),
      star: new Howl({
        src: [
          createToneWavDataUri([
            { freq: 659.25, duration: 0.07, volume: 0.22 },
            { freq: 987.77, duration: 0.14, volume: 0.24 },
          ]),
        ],
        format: ['wav'],
      }),
      bossHit: new Howl({
        src: [
          createToneWavDataUri([
            { freq: 140, endFreq: 55, duration: 0.28, volume: 0.32, type: 'saw' },
            { freq: 220, duration: 0.12, volume: 0.22, type: 'triangle' },
          ]),
        ],
        format: ['wav'],
      }),
      suspense: new Howl({
        src: [
          createToneWavDataUri([
            { freq: 330, duration: 0.08, volume: 0.12 },
            { freq: 392, duration: 0.08, volume: 0.12 },
          ]),
        ],
        format: ['wav'],
      }),
      win: new Howl({
        src: [
          createToneWavDataUri([
            { freq: 523.25, duration: 0.09, volume: 0.22 },
            { freq: 659.25, duration: 0.11, volume: 0.24 },
            { freq: 783.99, duration: 0.18, volume: 0.26 },
          ]),
        ],
        format: ['wav'],
      }),
      loss: new Howl({
        src: [
          createToneWavDataUri([
            { freq: 200, endFreq: 130, duration: 0.18, volume: 0.24, type: 'saw' },
            { freq: 140, endFreq: 105, duration: 0.22, volume: 0.24, type: 'saw' },
          ]),
        ],
        format: ['wav'],
      }),
      fanfare: new Howl({
        src: [
          createToneWavDataUri([
            { freq: 523.25, duration: 0.09, volume: 0.24 },
            { freq: 659.25, duration: 0.09, volume: 0.24 },
            { freq: 783.99, duration: 0.1, volume: 0.25 },
            { freq: 1046.5, duration: 0.28, volume: 0.28 },
          ]),
        ],
        format: ['wav'],
      }),
    }
  } catch {
    sounds = null
  }
  return sounds
}

let isMuted = false

export function triggerHaptic(pattern = 10) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern)
    }
  } catch {
    // Ignore unsupported devices
  }
}

export function prefersReducedMotion() {
  try {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  } catch {
    return false
  }
}

export const soundEngine = {
  setMuted(muted) {
    isMuted = muted
    Howler.mute(muted)
  },
  getMuted() {
    return isMuted
  },
  playTap() {
    triggerHaptic(8)
    if (!isMuted) getSounds()?.tap?.play()
  },
  playWhoosh() {
    triggerHaptic(15)
    if (!isMuted) getSounds()?.whoosh?.play()
  },
  playHeartbeat() {
    if (!isMuted) getSounds()?.heartbeat?.play()
  },
  playDing() {
    triggerHaptic(20)
    if (!isMuted) getSounds()?.ding?.play()
  },
  playTick() {
    if (!isMuted) getSounds()?.tick?.play()
  },
  playCoin() {
    if (!isMuted) getSounds()?.coin?.play()
  },
  playStarStamp() {
    triggerHaptic(25)
    if (!isMuted) getSounds()?.star?.play()
  },
  playBossHit() {
    triggerHaptic([35, 30, 50])
    if (!isMuted) getSounds()?.bossHit?.play()
  },
  playSuspense() {
    if (!isMuted) getSounds()?.suspense?.play()
  },
  playWin() {
    triggerHaptic([20, 35, 25])
    if (!isMuted) getSounds()?.win?.play()
  },
  playLoss() {
    triggerHaptic([55, 35, 55])
    if (!isMuted) getSounds()?.loss?.play()
  },
  playFanfare() {
    triggerHaptic([25, 30, 45])
    if (!isMuted) getSounds()?.fanfare?.play()
  },
}
