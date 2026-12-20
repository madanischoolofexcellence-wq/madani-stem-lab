/* ===== Info cards: tap any object to learn everything about it ===== */
export type Lang = 'bn' | 'en';
export type Txt = { bn: string; en: string } | string;
export type InfoRow = [Txt, Txt, (boolean | number)?];
export interface InfoCard {
  t: Txt;            // title
  sub?: Txt;         // short label under the title
  c?: string;        // main colour
  c2?: string;       // second colour
  pic?: string;      // CSS background for the round picture
  rows?: InfoRow[];  // fact boxes
  did?: Txt;         // "Did you know?"
  more?: Txt;        // short paragraph
}
export const _B = (bn: string, en: string): { bn: string; en: string } => ({ bn, en });
export const INFO: Record<string, InfoCard> = {};
export function addInfo(o: Record<string, InfoCard>): void { Object.assign(INFO, o); }

let getLang: () => Lang = () => 'bn';
const CSS = `#info{position:fixed;z-index:8;top:64px;right:12px;width:min(380px,calc(100vw - 24px));max-height:calc(100vh - var(--capH,80px) - 90px);overflow:auto;background:#fff8e8;color:#1d1a4a;border-radius:26px;box-shadow:0 8px 0 #0006,0 0 0 4px #ffffff55;transform:translateX(120%);transition:transform .35s cubic-bezier(.2,.9,.3,1.2);font-family:'Baloo Da 2',system-ui,sans-serif}
#info.on{transform:none}
@media (max-width:700px){#info{top:auto;left:8px;right:8px;width:auto;bottom:calc(var(--capH,80px) + 12px);max-height:44vh;border-radius:22px;transform:translateY(140%)}#info.on{transform:none}#info .hd{min-height:62px;padding:10px 54px 8px 76px;border-radius:22px 22px 0 0}#info .pic{width:52px;height:52px;left:12px;top:8px}#info h3{font-size:20px;margin-top:2px}#info .sub{font-size:12.5px}#info .bd{padding:8px 10px 10px}#info .x{width:34px;height:34px;top:8px;right:8px}}
#info:not(.on){visibility:hidden;box-shadow:none;transition:transform .3s,visibility 0s .3s}
#info .hd{position:relative;padding:16px 16px 10px 104px;min-height:96px;border-radius:26px 26px 0 0;color:#fff}
#info .pic{position:absolute;left:14px;top:12px;width:78px;height:78px;border-radius:50%;box-shadow:0 4px 0 #0004,inset -10px -10px 18px #0005,inset 8px 8px 14px #fff6;border:3px solid #fff}
#info h3{margin:6px 0 0;font-size:27px;line-height:1.1;text-shadow:0 2px 0 #0007,0 0 10px #0008}
#info .sub{display:inline-block;margin-top:5px;background:#0005;border-radius:999px;padding:1px 12px 0;font-weight:700;font-size:14px}
#info .x{position:absolute;right:10px;top:10px;width:38px;height:38px;border-radius:50%;border:0;background:#fff;color:#1d1a4a;font:800 20px sans-serif;cursor:pointer;box-shadow:0 3px 0 #0004}
#info .bd{padding:12px 14px 14px}
#info .grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#info .f{background:#fff;border-radius:16px;padding:7px 10px 5px;box-shadow:0 3px 0 #1d1a4a1f}
#info .f b{display:block;font-size:12px;opacity:.65;font-weight:700;line-height:1.2}
#info .f span{display:block;font-size:17px;font-weight:800;line-height:1.25}
#info .f.w{grid-column:1/3}
#info .did{margin-top:10px;background:#ffe9a8;border-radius:18px;padding:9px 12px 7px;font-size:16px;font-weight:700;line-height:1.45}
#info .did i{font-style:normal;display:block;font-size:13px;color:#7a5a00}
#info .more{margin:10px 2px 0;font-size:15.5px;line-height:1.55}
#info .bt{display:flex;gap:8px;margin-top:12px}
#info .bt button{flex:1;border:0;border-radius:999px;padding:9px 10px 7px;font:800 16px 'Baloo Da 2',sans-serif;cursor:pointer;box-shadow:0 3px 0 #0004}
#info .say{background:#ffc531;color:#1d1a4a}#info .ok{background:#1d1a4a;color:#fff}
@media (orientation:portrait),(max-width:640px){#info{top:auto;right:8px;left:8px;width:auto;bottom:calc(var(--capH,80px) + 18px);max-height:52vh;transform:translateY(130%)}#info.on{transform:none}#info .hd{min-height:84px;padding-left:94px}#info .pic{width:68px;height:68px}#info h3{font-size:23px}}`;
let el: HTMLDivElement | null = null;
let cur: InfoCard | null = null;
const tx = (o?: Txt): string => (o == null ? '' : typeof o === 'string' ? o : o[getLang()] || o.en);

function speak(d: InfoCard): void {
  try {
    speechSynthesis.cancel();
    const s = tx(d.t) + '। ' + tx(d.sub) + '। ' + (d.rows || []).map(r => tx(r[0]) + ': ' + tx(r[1])).join('। ') + '। ' + tx(d.did) + ' ' + tx(d.more);
    const u = new SpeechSynthesisUtterance(s);
    const bn = getLang() === 'bn';
    u.lang = bn ? 'bn-BD' : 'en-US';
    const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith(bn ? 'bn' : 'en'));
    if (v) u.voice = v;
    u.rate = 0.92;
    speechSynthesis.speak(u);
  } catch { /* speech not available */ }
}

function render(): void {
  const d = cur;
  if (!d || !el) return;
  const bn = getLang() === 'bn';
  const pic = d.pic ? `background:${d.pic}` : `background:radial-gradient(circle at 35% 30%,#fff8,${d.c || '#54b8ff'} 45%,${d.c2 || d.c || '#2a3a8a'})`;
  el.innerHTML = `<div class="hd" style="background:linear-gradient(135deg,${d.c || '#54b8ff'},${d.c2 || '#2b2a8c'})"><div class="pic" style="${pic}"></div><button class="x" aria-label="${bn ? 'বন্ধ' : 'Close'}">✕</button><h3>${tx(d.t)}</h3>${d.sub ? `<span class="sub">${tx(d.sub)}</span>` : ''}</div>
 <div class="bd"><div class="grid">${(d.rows || []).map(r => `<div class="f${r[2] ? ' w' : ''}"><b>${tx(r[0])}</b><span>${tx(r[1])}</span></div>`).join('')}</div>
 ${d.did ? `<div class="did"><i>${bn ? 'জানো কি?' : 'Did you know?'}</i>${tx(d.did)}</div>` : ''}${d.more ? `<p class="more">${tx(d.more)}</p>` : ''}
 <div class="bt"><button class="say">${bn ? 'শুনি' : 'Listen'}</button><button class="ok">${bn ? 'ঠিক আছে' : 'OK'}</button></div></div>`;
  (el.querySelector('.x') as HTMLButtonElement).onclick = hideInfo;
  (el.querySelector('.ok') as HTMLButtonElement).onclick = hideInfo;
  (el.querySelector('.say') as HTMLButtonElement).onclick = () => speak(d);
}

export function showInfo(d: InfoCard | string): boolean {
  const card = typeof d === 'string' ? INFO[d] : d;
  if (!card || !el) return false;
  cur = card; render(); el.scrollTop = 0; el.classList.add('on');
  return true;
}
export function hideInfo(): void {
  el?.classList.remove('on'); cur = null;
  try { speechSynthesis.cancel(); } catch { /* ignore */ }
}
export function infoRerender(): void { if (cur) render(); }

/** Call once per page. getLanguage tells the cards which language to show. */
export function initInfo(getLanguage: () => Lang): void {
  getLang = getLanguage;
  if (el) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  el = document.createElement('div'); el.id = 'info'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-live', 'polite');
  document.body.appendChild(el);
  addEventListener('keydown', e => { if (e.key === 'Escape') hideInfo(); });
  // the engine and older pages call these through window
  Object.assign(window, { showInfo, hideInfo, infoRerender, INFO });
}
