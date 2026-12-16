import type { ActionResult, Feedback } from '../engine/types'

// Each impact mixes a short, filtered noise burst with a damped resonant body.
// Delay (ms), resonance (Hz), decay (ms), amplitude, noise mix.
type Impact = readonly [number, number, number, number, number]
const tap: Impact = [0, 480, 12, .09, .65]
const blocked: Impact[] = [[0, 130, 32, .12, .3]]
const cues: Partial<Record<Feedback, Impact[]>> = {
  selected: [tap],
  inspect: [[0, 890, 23, .06, .4], [45, 1180, 15, .04, .25]],
  failed: [[0, 205, 20, .12, .48], [96, 122, 28, .09, .4]],
  unlock: [[0, 450, 15, .1, .6], [62, 1420, 39, .09, .45]],
  lock: [[0, 920, 20, .09, .7], [68, 385, 18, .14, .55]],
  remove: [[0, 240, 30, .09, .85], [68, 335, 16, .1, .7]],
  attach: [[0, 280, 23, .11, .8], [58, 178, 35, .17, .55]],
  adjust: [[0, 300, 33, .07, .95], [115, 530, 16, .17, .55], [129, 1150, 26, .07, .45]],
  passed: [
    [0, 670, 9, .1, .75], [32, 310, 24, .2, .72], [41, 1350, 22, .1, .65],
    [125, 193, 33, .18, .55], [136, 820, 26, .12, .8], [168, 1490, 36, .05, .35],
  ],
}

function synthesize(ctx: AudioContext, impacts: Impact[]) {
  const rate = ctx.sampleRate
  const duration = Math.max(...impacts.map(([delay,,decay]) => delay + decay * 6))
  const buffer = ctx.createBuffer(1, Math.ceil(rate * duration / 1000), rate)
  const samples = buffer.getChannelData(0)
  for (const [delay, hz, decay, level, mix] of impacts) {
    let noise = 0
    const start = Math.floor(delay * rate / 1000)
    for (let i = start; i < samples.length; i++) {
      const time = (i - start) / rate
      const phase = 2 * Math.PI * hz * time
      const tone = Math.sin(phase) + .28 * Math.sin(phase * 2.17)
      noise = noise * .58 + (Math.random() - .5)
      const attack = Math.min(1, time * 3200)
      const envelope = attack * Math.exp(-time * 1000 / decay)
      samples[i] = samples[i]! + level * envelope * (tone * (1 - mix) + noise * mix)
    }
  }
  return buffer
}

export function createSound(onUnavailable: () => void) {
  let context: AudioContext | undefined
  let current: AudioBufferSourceNode | undefined
  const stop = () => {
    current?.stop()
    current = undefined
  }
  function play(impacts: Impact[]) {
    // Only created in response to user input. No downloads or microphone access.
    try {
      const ctx = context ??= new AudioContext()
      if (ctx.state === 'suspended') void ctx.resume().catch(onUnavailable)
      stop()
      current = ctx.createBufferSource()
      current.buffer = synthesize(ctx, impacts)
      current.connect(ctx.destination)
      current.start()
    } catch {
      onUnavailable()
    }
  }
  return {
    stop,
    preview: () => play([tap]),
    ratchet: (returning:boolean) => {
      const ticks=returning?5:11
      const impacts:Impact[]=Array.from({length:ticks},(_,i)=>[i*32,returning?530:860+i*14,12,.07,.69])
      impacts.push([ticks*32,returning?315:205,23,.18,.43])
      play(impacts)
    },
    // Time-expanded comparison of two mechanical events for the repair bench.
    returnTest: (free:boolean,delay=free?165:655) => play([
      [0,704,13,.095,.72], [19,284,24,.15,.51],
      [delay,540,28,.13,.63], [delay+(free?18:50),190,40,.12,.52],
    ]),
    playCue: (cue: Feedback | "blocked") => play(cue === "blocked" ? blocked : cues[cue] ?? [tap]),
    respond(result: ActionResult) {
      if (!result.accepted) return play(blocked)
      if (result.feedback === 'start') return stop()
      const cue = cues[result.feedback]
      if (cue) play(cue)
    },
  }
}
