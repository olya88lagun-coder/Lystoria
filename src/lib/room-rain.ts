// Create audio only from a visitor's explicit click. No downloads, no microphone.
export function playRoomRain(context: AudioContext) {
  const volume = context.createGain()
  volume.gain.value = 0
  volume.connect(context.destination)

  // Two uncorrelated, filtered layers have different loop lengths and slow swells.
  function layer(seconds: number, low: number, high: number, gain: number, cycle: number) {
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
    swell.frequency.value = 1 / cycle
    const depth = context.createGain()
    depth.gain.value = gain * .13
    swell.connect(depth).connect(level.gain)
    source.connect(bass).connect(treble).connect(level).connect(volume)
    source.start()
    swell.start()
  }
  layer(4.3, 85, 750, .63, 13)
  layer(6.1, 920, 5400, .125, 8)
  volume.gain.linearRampToValueAtTime(.26, context.currentTime + 1.15)
  return () => {
    if (context.state === "closed") return
    volume.gain.cancelScheduledValues(context.currentTime)
    volume.gain.setTargetAtTime(0, context.currentTime, .025)
    window.setTimeout(() => { void context.close().catch(() => {}) }, 150)
  }
}
