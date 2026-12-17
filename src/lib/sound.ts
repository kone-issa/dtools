/**
 * Completion sounds synthesized with the Web Audio API: no audio files, no
 * network. Browsers only let a page start audio after a user gesture, so
 * `primeAudio()` is called from Start/Resume clicks; later sounds (even in a
 * background tab) reuse that unlocked context.
 */
export type SoundId = 'chime' | 'bell' | 'digital' | 'soft';

export const TIMER_SOUNDS: { id: SoundId; label: string }[] = [
  { id: 'chime', label: 'Chime' },
  { id: 'bell', label: 'Bell' },
  { id: 'digital', label: 'Digital beep' },
  { id: 'soft', label: 'Soft pulse' },
];

export function isSoundId(value: unknown): value is SoundId {
  return TIMER_SOUNDS.some((sound) => sound.id === value);
}

interface Note {
  /** Seconds after the start of the sound. */
  at: number;
  frequency: number;
  length: number;
  type: OscillatorType;
  /** Relative loudness, 0–1. */
  gain: number;
}

const tone = (at: number, frequency: number, length: number, type: OscillatorType = 'sine', gain = 1): Note => ({ at, frequency, length, type, gain });

const PATTERNS: Record<SoundId, Note[]> = {
  chime: [tone(0, 1046.5, 0.9), tone(0.18, 1318.5, 0.9), tone(0.36, 1568, 1.3)],
  bell: [tone(0, 880, 2.2), tone(0, 1760, 1.2, 'sine', 0.35), tone(0, 2637, 0.7, 'sine', 0.15)],
  digital: [0, 0.22, 0.6, 0.82, 1.2, 1.42].map((at) => tone(at, 1975, 0.12, 'square', 0.35)),
  soft: [tone(0, 523.25, 0.8, 'triangle'), tone(0.45, 659.25, 1.1, 'triangle')],
};

type AudioContextConstructor = typeof AudioContext;

let context: AudioContext | null = null;
let playing: { stop: () => void } | null = null;

function getAudioContextClass(): AudioContextConstructor | undefined {
  const scope = window as unknown as { AudioContext?: AudioContextConstructor; webkitAudioContext?: AudioContextConstructor };
  return scope.AudioContext ?? scope.webkitAudioContext;
}

export function isAudioSupported(): boolean {
  return typeof window !== 'undefined' && getAudioContextClass() !== undefined;
}

/** Creates or resumes the audio context. Call it from a user gesture (click, key press). */
export function primeAudio(): void {
  const AudioContextClass = getAudioContextClass();
  if (!AudioContextClass) return;
  // Creating a context before any user interaction only yields a locked one (and a console warning).
  const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  if (!context && activation && !activation.hasBeenActive) return;
  try {
    context ??= new AudioContextClass();
    if (context.state === 'suspended') void context.resume().catch(() => {});
  } catch {
    context = null;
  }
}

/**
 * Plays a sound once. Any sound still playing is stopped first, so sounds never
 * stack up. Resolves to false if audio is unavailable or still locked.
 */
export async function playSound(id: SoundId, volume: number): Promise<boolean> {
  primeAudio();
  const ctx = context;
  if (!ctx) return false;
  if (ctx.state !== 'running') {
    try {
      await ctx.resume();
    } catch {
      return false;
    }
    if ((ctx.state as AudioContextState) !== 'running') return false;
  }

  playing?.stop();
  const level = Math.min(1, Math.max(0, volume / 100)) * 0.5;
  const master = ctx.createGain();
  master.gain.value = level;
  master.connect(ctx.destination);
  const start = ctx.currentTime + 0.02;
  const oscillators = PATTERNS[id].map((note) => {
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = note.type;
    oscillator.frequency.value = note.frequency;
    const t = start + note.at;
    envelope.gain.setValueAtTime(0.0001, t);
    envelope.gain.exponentialRampToValueAtTime(note.gain, t + 0.015);
    envelope.gain.exponentialRampToValueAtTime(0.0001, t + note.length);
    oscillator.connect(envelope).connect(master);
    oscillator.start(t);
    oscillator.stop(t + note.length + 0.05);
    return oscillator;
  });

  const handle = {
    stop: () => {
      for (const oscillator of oscillators) {
        try {
          oscillator.stop();
        } catch {
          // Already stopped.
        }
      }
      master.disconnect();
      if (playing === handle) playing = null;
    },
  };
  playing = handle;
  const end = Math.max(...PATTERNS[id].map((note) => note.at + note.length)) + 0.2;
  window.setTimeout(() => {
    if (playing === handle) handle.stop();
  }, end * 1000);
  return true;
}
