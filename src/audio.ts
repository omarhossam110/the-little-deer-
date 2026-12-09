import { SONG_FILE } from './config'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let noise: AudioBuffer | null = null
let muted = false
try { muted = localStorage.getItem('toty-muted') === '1' } catch { /* ignore */ }

const song: HTMLAudioElement | null = typeof Audio !== 'undefined' ? new Audio(SONG_FILE) : null
if (song) { song.loop = true; song.preload = 'auto'; song.volume = 0 }
let fade: number | undefined

export const isMuted = () => muted

export function initAudio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (AC) {
      ctx = new AC()
      master = ctx.createGain()
      master.gain.value = muted ? 0 : 1
      master.connect(ctx.destination)
      noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 2), ctx.sampleRate)
      const d = noise.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
  }
  ctx?.resume()
}

export function startMusic() {
  if (!song) return
  song.muted = muted
  song.play().then(() => {
    window.clearInterval(fade)
    fade = window.setInterval(() => {
      song.volume = Math.min(0.6, song.volume + 0.02)
      if (song.volume >= 0.6) window.clearInterval(fade)
    }, 80)
  }).catch(() => { /* file missing or blocked: stay silent */ })
}

export function setMuted(m: boolean) {
  muted = m
  try { localStorage.setItem('toty-muted', m ? '1' : '0') } catch { /* ignore */ }
  if (master) master.gain.value = m ? 0 : 1
  if (song) song.muted = m
}

function noiseBurst(dur: number, f0: number, f1: number, peak: number, q = 0.8, type: BiquadFilterType = 'bandpass') {
  if (!ctx || !master || !noise || muted) return
  const t = ctx.currentTime
  const src = ctx.createBufferSource()
  src.buffer = noise
  const f = ctx.createBiquadFilter()
  f.type = type
  f.Q.value = q
  f.frequency.setValueAtTime(f0, t)
  f.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.75)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(peak, t + dur * 0.2)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(g).connect(master)
  src.start(t, Math.random() * 0.4, dur + 0.05)
}

function tone(freq: number, dur: number, peak: number, type: OscillatorType = 'sine', delay = 0, glide = 0) {
  if (!ctx || !master || muted) return
  const t = ctx.currentTime + delay
  const o = ctx.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(peak, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + dur + 0.05)
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 987.77, 1174.66, 1318.5]

export const sfx = {
  flip() { noiseBurst(0.55, 900, 3400, 0.2) },
  open() { tone(110, 0.7, 0.18, 'sine', 0, 55); noiseBurst(0.9, 600, 2600, 0.16) },
  whoosh() { noiseBurst(1.5, 300, 2400, 0.22, 0.6, 'lowpass'); tone(80, 1.4, 0.1, 'sine', 0, 220) },
  chime(i = 0) {
    const f = PENTA[Math.max(0, Math.min(PENTA.length - 1, i))]
    tone(f, 1.6, 0.11); tone(f * 2, 1.1, 0.035, 'triangle')
  },
  light() { tone(196, 0.5, 0.12, 'sine', 0, 98); tone(PENTA[2], 1.4, 0.07) },
  snap() { tone(PENTA[3], 0.9, 0.1); tone(PENTA[5], 1.3, 0.06, 'sine', 0.05) },
  ripple() { tone(329.63, 1.5, 0.07, 'sine', 0, 300) },
  reveal() { [0, 2, 4, 5, 7].forEach((n, k) => { tone(PENTA[n], 2.2, 0.09, 'sine', k * 0.13); tone(PENTA[n] * 2, 1.6, 0.025, 'triangle', k * 0.13) }) },
}
