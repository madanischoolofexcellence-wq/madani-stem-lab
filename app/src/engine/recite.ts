/* Quran recitation by Sheikh Mahmoud Khalil al-Husary (murattal), streamed verse by verse from everyayah.com.
   Needs internet; when offline the card simply says so and the lesson carries on. */
export const QARI = { bn: 'শায়খ মাহমুদ খলিল আল-হুসারি', en: 'Sheikh Mahmoud Khalil al-Husary' };
const BASE = 'https://everyayah.com/data/Husary_128kbps/';
export type Ref = [number, number] | [number, number, number];

const pad = (n: number) => String(n).padStart(3, '0');
export const reciteUrl = (s: number, v: number) => `${BASE}${pad(s)}${pad(v)}.mp3`;

/** Expand refs like [56,75,76] (a range) into single verses. */
export function verses(refs: Ref[]): [number, number][] {
  const out: [number, number][] = [];
  for (const r of refs) { const [s, a, b] = r; for (let v = a; v <= (b ?? a); v++) out.push([s, v]); }
  return out;
}

let audio: HTMLAudioElement | null = null;
let token = 0;

export function stopRecite(): void { token++; if (audio) { audio.pause(); audio.src = ''; audio = null; } }

/** Play the verses one after another. onState(true) when sound starts, onState(false) at the end or on error. */
export function recite(refs: Ref[], onState?: (playing: boolean, err?: boolean) => void): void {
  stopRecite();
  const my = ++token, list = verses(refs);
  let i = 0;
  const next = () => {
    if (my !== token) return;
    if (i >= list.length) { audio = null; onState?.(false); return; }
    const [s, v] = list[i++];
    audio = new Audio(reciteUrl(s, v));
    audio.onended = next;
    audio.onerror = () => { if (my === token) { audio = null; onState?.(false, true); } };
    audio.play().then(() => { if (i === 1) onState?.(true); }).catch(() => { if (my === token) onState?.(false, true); });
  };
  next();
}
