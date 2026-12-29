import type { Sound } from "./story-atmosphere"

// Create audio only from a visitor's explicit click. No downloads, no microphone.
export function playSoundscape(context: AudioContext, sound: Sound = "rain", pace = 1) {
  const volume = context.createGain()
  volume.gain.value = 0
  volume.connect(context.destination)

  // Two uncorrelated, filtered layers have different loop lengths and slow swells.
  function layer(seconds: number, low: number, high: number, gain: number, cycle: number, amount = .13) {
    const noise = context.createBuffer(2, Math.round(context.sampleRate * seconds), context.sampleRate)
    for (let channel = 0; channel < 2; channel++) {
      const data = noise.getChannelData(channel)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    const source = context.createBufferSource()
    source.buffer = noise
    source.loop = true
    const bass = context.createBiquadFilter()
    bass.type = "highpass"
    bass.frequency.value = low
    const treble = context.createBiquadFilter()
    treble.type = "lowpass"
    treble.frequency.value = high
    const level = context.createGain()
    level.gain.value = gain
    const swell = context.createOscillator()
    swell.frequency.value = 1 / (cycle * pace)
    const depth = context.createGain()
    depth.gain.value = gain * amount
    swell.connect(depth).connect(level.gain)
    source.connect(bass).connect(treble).connect(level).connect(volume)
    source.start()
    swell.start()
  }
  function tone(hz: number, gain: number, cycle: number) {
    const source = context.createOscillator()
    source.frequency.value = hz
    const tremolo = context.createOscillator()
    tremolo.frequency.value = 1 / (cycle * pace)
    const depth = context.createGain()
    const level = context.createGain()
    level.gain.value = gain
    depth.gain.value = gain * .76
    tremolo.connect(depth).connect(level.gain)
    source.connect(level).connect(volume)
    source.start()
    tremolo.start()
  }

  // A quiet loop of individual transients. No JS timers are needed for playback.
  function accents(kind: "fire" | "rails" | "clock" | "garden") {
    const rate = context.sampleRate
    const clip = context.createBuffer(1, Math.round(8 * pace * rate), rate)
    const data = clip.getChannelData(0)
    const count = { clock: 8, rails: 16, fire: 38, garden: 6 }[kind]
    for (let i = 0; i < count; i++) {
      const offset = kind === "rails" ? i % 2 * -.26 : kind === "clock" ? 0 : Math.random() * .65
      const start = Math.floor((i + offset) * data.length / count)
      const length = { fire: .009, rails: .12, clock: .045, garden: .21 }[kind]
      const pitch = (i % 2 ? 810 : 1100) * (kind === "rails" ? .11 : 1)
      for (let j = 0; j < length * rate && start + j < data.length; j++) {
        const t = j / rate
        const pulse = kind === "garden" ? .036 * Math.sin(2 * Math.PI * (1770 + 4600 * t) * t)
          : kind === "fire" ? .14 * (Math.random() - .5)
          : .085 * Math.sin(2 * Math.PI * pitch * t) + .042 * (Math.random() - .5)
        data[start + j] += pulse * Math.min(1, 800 * t) * Math.exp(-6 * t / length)
      }
    }
    const player = context.createBufferSource()
    player.buffer = clip
    player.loop = true
    player.connect(volume)
    player.start()
  }

  switch (sound) {
    case "rain":
      layer(4.3, 85, 750, .63, 13)
      layer(6.1, 920, 5400, .125, 8)
      break
    case "waves":
      layer(5.1, 60, 360, .72, 8, .73)
      layer(4.7, 380, 3200, .17, 7, .92)
      break
    case "wind":
      layer(5.3, 130, 650, .52, 9, .65)
      layer(3.9, 370, 580, .16, 7, .8)
      break
    case "space":
      layer(4.8, 55, 320, .26, 8, .44)
      tone(98, .024, 13)
      tone(146.83, .019, 17)
      tone(293.66, .006, 6)
      break
    case "hum":
      layer(3.7, 45, 350, .42, 10)
      tone(96 / pace, .026, 7)
      break
    default:
      if (sound === "rails") layer(4.4, 60, 350, .56, 5)
      else if (sound === "garden") layer(5.2, 150, 1200, .16, 8, .54)
      else if (sound === "fire") layer(4.6, 90, 920, .33, 4, .53)
      else layer(3.8, 90, 680, .12, 6)
      accents(sound)
  }
  // Keep the intermittent clock audible without letting the continuous rain dominate.
  const gain: Record<Sound, number> = {
    rain: .15, waves: .16, wind: .19, rails: .24, clock: .52, fire: .25, hum: .24, space: .24, garden: .29,
  }
  volume.gain.linearRampToValueAtTime(gain[sound], context.currentTime + 1.15)
  return () => {
    if (context.state === "closed") return
    if (volume.gain.cancelAndHoldAtTime) volume.gain.cancelAndHoldAtTime(context.currentTime)
    else volume.gain.cancelScheduledValues(context.currentTime)
    volume.gain.setTargetAtTime(0, context.currentTime, .025)
    window.setTimeout(() => { void context.close().catch(() => {}) }, 150)
  }
}
