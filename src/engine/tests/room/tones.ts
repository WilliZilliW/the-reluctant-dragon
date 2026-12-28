/** Makes a sound out of a formula, so that the test pages need no files. `wave` gives -1 to 1 for a time in seconds. */
export function tone(seconds: number, wave: (t: number) => number, rate = 16_000): string {
  const count = Math.round(seconds * rate);
  const data = new DataView(new ArrayBuffer(44 + count * 2));
  const word = (at: number, text: string) => {
    for (const [i, c] of [...text].entries()) data.setUint8(at + i, c.charCodeAt(0));
  };
  word(0, 'RIFF');
  data.setUint32(4, 36 + count * 2, true);
  word(8, 'WAVEfmt ');
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true);
  data.setUint16(22, 1, true);
  data.setUint32(24, rate, true);
  data.setUint32(28, rate * 2, true);
  data.setUint16(32, 2, true);
  data.setUint16(34, 16, true);
  word(36, 'data');
  data.setUint32(40, count * 2, true);
  for (let i = 0; i < count; i++) {
    const value = Math.min(Math.max(wave(i / rate), -1), 1);
    data.setInt16(44 + i * 2, value * 32_000, true);
  }
  return URL.createObjectURL(new Blob([data.buffer], { type: 'audio/wav' }));
}

const TURN = 2 * Math.PI;

/** A tune out of notes in hertz, each as long as the others. */
export const tune = (notes: number[], each: number, gain = 0.25): string =>
  tone(notes.length * each, (t) => {
    const at = t % each;
    return Math.sin(TURN * (notes[Math.floor(t / each)] ?? 0) * t) * gain * Math.exp(-at * 3);
  });

/** Something like speech: a hum in syllables, with a pause in the middle. */
export const babble = (seconds: number, pitch: number): string =>
  tone(seconds, (t) => {
    const part = t / seconds;
    if (part > 0.45 && part < 0.55) return 0;
    const syllable = Math.max(Math.sin(TURN * 4 * t), 0);
    return (Math.sin(TURN * pitch * t) + 0.5 * Math.sin(TURN * pitch * 2.02 * t)) * 0.4 * syllable;
  });

export const thud = (pitch: number): string =>
  tone(0.12, (t) => Math.sin(TURN * pitch * t) * Math.exp(-t * 40));
