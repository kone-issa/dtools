/**
 * Completion sounds synthesized with the Web Audio API: no audio files, no
 * network. Browsers only let a page start audio after a user gesture, so
 * `primeAudio()` is called from Start/Resume clicks; later sounds (even in a
 * background tab) reuse that unlocked context.
 */
export type SoundId = 'chime' | 'bell' | 'marimba' | 'success' | 'alarm' | 'digital' | 'soft';

export const TIMER_SOUNDS: { id: SoundId; label: string }[] = [
  { id: 'chime', label: 'Bright chime' },
  { id: 'bell', label: 'Desk bell' },
  { id: 'marimba', label: 'Marimba' },
  { id: 'success', label: 'Level up' },
  { id: 'alarm', label: 'Alarm clock' },
  { id: 'digital', label: 'Digital watch' },
  { id: 'soft', label: 'Soft keys' },
];

export function isSoundId(value: unknown): value is SoundId {
  return TIMER_SOUNDS.some((sound) => sound.id === value);
}

/** One struck or held note, built from several partials (harmonics) for a richer tone. */
interface Voice {
  /** Seconds after the start of the sound. */
  at: number;
  frequency: number;
  /** Seconds until the note has faded out. */
  length: number;
  wave?: OscillatorType;
  /** Peak loudness, 0–1. */
  gain?: number;
  /** `[frequency ratio, relative gain]` pairs; defaults to the fundamental only. */
  partials?: [number, number][];
  /** Held at full level then released (beeps), instead of decaying (bells, mallets). */
  held?: boolean;
  /** Low-pass filter cutoff in Hz, to round off bright waves. */
  cutoff?: number;
}

const SEMITONES: Record<string, number> = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };

/** Frequency of a note name such as "A4" or "C#5". */
function note(name: string): number {
  const match = /^([A-G])(#?)(\d)$/.exec(name);
  if (!match) throw new Error(`Unknown note ${name}`);
  const semitone = SEMITONES[match[1]] + (match[2] ? 1 : 0);
  return 440 * 2 ** (semitone / 12 + (Number(match[3]) - 4));
}

/** Repeats a phrase `times` times, `every` seconds apart. */
function repeat(voices: Voice[], times: number, every: number): Voice[] {
  return Array.from({ length: times }, (_, index) => voices.map((voice) => ({ ...voice, at: voice.at + index * every }))).flat();
}

const BELL_PARTIALS: [number, number][] = [
  [1, 1],
  [2.76, 0.45],
  [5.4, 0.22],
  [8.93, 0.1],
];
const MALLET_PARTIALS: [number, number][] = [
  [1, 1],
  [3.99, 0.28],
  [10.6, 0.06],
];
const CHIME_PARTIALS: [number, number][] = [
  [1, 1],
  [2, 0.32],
  [3.01, 0.14],
  [4.2, 0.05],
];
const KEYS_PARTIALS: [number, number][] = [
  [1, 1],
  [2, 0.25],
  [3, 0.08],
];

const square = (at: number, name: string, length: number): Voice => ({ at, frequency: note(name), length, wave: 'square', gain: 0.3, held: true, cutoff: 4200 });

const PATTERNS: Record<SoundId, Voice[]> = {
  // Sparkling rising arpeggio, played twice.
  chime: repeat(
    ['C6', 'E6', 'G6', 'C7'].map((name, index) => ({ at: index * 0.12, frequency: note(name), length: 1.4, gain: 0.55, partials: CHIME_PARTIALS })),
    2,
    1.25,
  ),
  // A reception-desk bell struck twice: metallic, long ring.
  bell: repeat([{ at: 0, frequency: note('G5'), length: 2.4, gain: 0.8, partials: BELL_PARTIALS }], 2, 1.1),
  // Warm wooden pentatonic run ending on a longer top note, twice.
  marimba: repeat(
    [
      ...['E5', 'G5', 'A5', 'C6', 'D6'].map((name, index) => ({ at: index * 0.11, frequency: note(name), length: 0.55, gain: 0.7, partials: MALLET_PARTIALS })),
      { at: 0.6, frequency: note('E6'), length: 1.1, gain: 0.75, partials: MALLET_PARTIALS },
    ],
    2,
    1.6,
  ),
  // Upbeat game-style "level complete" fanfare.
  success: [
    ...['C5', 'E5', 'G5', 'C6', 'E6', 'G6'].map((name, index) => square(index * 0.085, name, 0.16)),
    square(0.56, 'C7', 0.55),
    { at: 0.56, frequency: note('G6'), length: 0.55, wave: 'triangle', gain: 0.5, held: true },
    square(1.4, 'G6', 0.14),
    square(1.56, 'C7', 0.75),
    { at: 1.56, frequency: note('E6'), length: 0.75, wave: 'triangle', gain: 0.5, held: true },
  ],
  // Mechanical alarm clock: a hammer rattling between two bells, in three bursts.
  alarm: repeat(
    Array.from({ length: 16 }, (_, index) => ({ at: index * 0.055, frequency: index % 2 ? 2350 : 2100, length: 0.09, gain: 0.6, partials: BELL_PARTIALS })),
    3,
    1.15,
  ),
  // Wristwatch beeping: four quick beeps, three times.
  digital: repeat(
    [0, 0.13, 0.26, 0.39].map((at): Voice => ({ at, frequency: 2093, length: 0.08, wave: 'square', gain: 0.35, held: true, cutoff: 6000 })),
    3,
    0.95,
  ),
  // Gentle electric-piano chord swell, twice.
  soft: repeat(
    ['A4', 'C#5', 'E5', 'A5'].map((name, index): Voice => ({ at: index * 0.06, frequency: note(name), length: 1.6, wave: 'triangle', gain: 0.45, partials: KEYS_PARTIALS })),
    2,
    1.5,
  ),
};

/** Output gain at 100 % volume, tuned so the loudest sound peaks just below full scale. */
const OUTPUT_LEVEL = 1.15;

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
 * Schedules a sound on any audio context (live or offline) starting at `start`
 * seconds; returns its nodes so it can be stopped early.
 */
export function buildSound(ctx: BaseAudioContext, id: SoundId, volume: number, start: number): { oscillators: OscillatorNode[]; output: AudioNode[] } {
  // Notes are driven hard into a compressor so every sound is dense and loud;
  // the volume is applied after it, so the slider changes the level evenly.
  const drive = ctx.createGain();
  drive.gain.value = 2.4;
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -20;
  compressor.knee.value = 6;
  compressor.ratio.value = 8;
  compressor.attack.value = 0.002;
  compressor.release.value = 0.18;
  const master = ctx.createGain();
  // Perceived loudness grows roughly with the square of the gain, so the slider feels even.
  master.gain.value = Math.min(1, Math.max(0, volume / 100)) ** 2 * OUTPUT_LEVEL;
  drive.connect(compressor).connect(master).connect(ctx.destination);

  const oscillators: OscillatorNode[] = [];
  for (const voice of PATTERNS[id]) {
    const t = start + voice.at;
    const peak = voice.gain ?? 0.6;
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0.0001, t);
    envelope.gain.exponentialRampToValueAtTime(peak, t + 0.004);
    if (voice.held) envelope.gain.setValueAtTime(peak, t + Math.max(0.005, voice.length - 0.02));
    envelope.gain.exponentialRampToValueAtTime(0.0001, t + voice.length);

    let output: AudioNode = envelope;
    if (voice.cutoff) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = voice.cutoff;
      envelope.connect(filter);
      output = filter;
    }
    output.connect(drive);

    for (const [ratio, partialGain] of voice.partials ?? [[1, 1]]) {
      const frequency = voice.frequency * ratio;
      if (frequency >= ctx.sampleRate / 2) continue;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = voice.wave ?? 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.value = partialGain;
      oscillator.connect(gain).connect(envelope);
      oscillator.start(t);
      oscillator.stop(t + voice.length + 0.05);
      oscillators.push(oscillator);
    }
  }

  return { oscillators, output: [drive, compressor, master] };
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
  const { oscillators, output } = buildSound(ctx, id, volume, ctx.currentTime + 0.03);

  const handle = {
    stop: () => {
      for (const oscillator of oscillators) {
        try {
          oscillator.stop();
        } catch {
          // Already stopped.
        }
      }
      output.forEach((node) => node.disconnect());
      if (playing === handle) playing = null;
    },
  };
  playing = handle;
  const end = Math.max(...PATTERNS[id].map((voice) => voice.at + voice.length)) + 0.3;
  window.setTimeout(() => {
    if (playing === handle) handle.stop();
  }, end * 1000);
  return true;
}

/** Length of a sound in seconds. */
function soundLength(id: SoundId): number {
  return Math.max(...PATTERNS[id].map((voice) => voice.at + voice.length));
}

/** Longest time an alarm keeps ringing if nobody stops it. */
export const ALARM_LOOP_LIMIT_MS = 3 * 60 * 1000;

let stopLoop: (() => void) | null = null;

/**
 * Plays a sound again and again (with a short pause) until `stopAlarmLoop()` is
 * called or the limit is reached; `onEnd` is called when it stops for any
 * reason. Starting a new loop stops the previous one.
 */
export function startAlarmLoop(id: SoundId, volume: number, onEnd: () => void): void {
  stopLoop?.();
  const endsAt = Date.now() + ALARM_LOOP_LIMIT_MS;
  let timer: number | null = null;
  let active = true;

  const stop = () => {
    if (!active) return;
    active = false;
    if (timer !== null) window.clearTimeout(timer);
    playing?.stop();
    if (stopLoop === stop) stopLoop = null;
    onEnd();
  };
  stopLoop = stop;

  const ring = async () => {
    if (!active) return;
    if (Date.now() >= endsAt) return stop();
    // Audible tabs are not throttled by browsers, so this timer stays on time in the background.
    if (!(await playSound(id, volume))) return stop();
    if (active) timer = window.setTimeout(() => void ring(), (soundLength(id) + 0.7) * 1000);
  };
  void ring();
}

export function stopAlarmLoop(): void {
  stopLoop?.();
}

export function isAlarmLooping(): boolean {
  return stopLoop !== null;
}
