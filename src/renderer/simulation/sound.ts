import type { LiveState } from '@parts/art-types';

const VOLUME = 0.045;

let audio: AudioContext | null = null;
const voices = new Map<string, { tone: OscillatorNode; gain: GainNode; frequency: number }>();

const clicks = new Map<string, number>();

/** A relay is heard when its contact moves. */
function click(): void {
  audio ??= new AudioContext();
  const now = audio.currentTime;
  const tone = new OscillatorNode(audio, { type: 'square', frequency: 1900 });
  const gain = new GainNode(audio, { gain: 0.09 });
  gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.018);
  tone.connect(gain).connect(audio.destination);
  tone.start(now);
  tone.stop(now + 0.02);
}

/** Plays what the buzzers of the circuit play. */
export function playSounds(states: ReadonlyMap<string, LiveState>, on: boolean): void {
  for (const [part, state] of states) {
    if (typeof state['clicks'] === 'number') {
      if (on && state['clicks'] > (clicks.get(part) ?? 0)) click();
      clicks.set(part, state['clicks']);
    }
    if (typeof state['frequency'] !== 'number') continue;
    const frequency = on ? state['frequency'] : 0;
    let voice = voices.get(part);
    if (!voice) {
      if (frequency === 0) continue;
      audio ??= new AudioContext();
      const tone = new OscillatorNode(audio, { type: 'square', frequency });
      const gain = new GainNode(audio, { gain: 0 });
      tone.connect(gain).connect(audio.destination);
      tone.start();
      voices.set(part, (voice = { tone, gain, frequency: 0 }));
    }
    if (voice.frequency === frequency) continue;
    const now = audio!.currentTime;
    if (frequency > 0) voice.tone.frequency.setValueAtTime(frequency, now);
    // A very short ramp avoids clicks.
    voice.gain.gain.setTargetAtTime(frequency > 0 ? VOLUME : 0, now, 0.004);
    voice.frequency = frequency;
  }
}

export function silence(): void {
  for (const { tone, gain } of voices.values()) {
    gain.disconnect();
    tone.stop();
  }
  voices.clear();
  clicks.clear();
}

export interface PlayedNote {
  hertz: number;
  /** Milliseconds of the sound, and until the next note begins. */
  sound: number;
  time: number;
}
/** Plays notes one after the other and says which one is heard; `null` at the end. Gives a way to stop it. */
export function playNotes(notes: readonly PlayedNote[], onNote: (index: number | null) => void): () => void {
  audio ??= new AudioContext();
  const begin = audio.currentTime + 0.05;
  const tone = new OscillatorNode(audio, { type: 'square' });
  const gain = new GainNode(audio, { gain: 0 });
  tone.connect(gain).connect(audio.destination);
  tone.start();
  const timers: number[] = [];
  let at = 0;
  notes.forEach(({ hertz, sound, time }, index) => {
    const from = begin + at / 1000;
    tone.frequency.setValueAtTime(hertz, from);
    gain.gain.setTargetAtTime(VOLUME, from, 0.004);
    gain.gain.setTargetAtTime(0, from + sound / 1000, 0.004);
    timers.push(window.setTimeout(() => onNote(index), 50 + at));
    at += time;
  });
  const stop = () => {
    timers.forEach((timer) => window.clearTimeout(timer));
    gain.disconnect();
    tone.stop();
  };
  timers.push(
    window.setTimeout(() => {
      stop();
      onNote(null);
    }, 50 + at),
  );
  return stop;
}
