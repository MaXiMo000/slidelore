import { H, W, type Spec } from '../spec.ts'
import { renderHTML, SLIDE_CSS } from './html.ts'
import { SITE } from '../site.ts'

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

// Presenter: → / space / click = next build step or slide, ← = back, Home / End, F = fullscreen.
const PLAYER = `(()=>{const s=[...document.querySelectorAll('.deck>.sl-slide')];let i=0,k=0;
const last=el=>Math.max(0,...[...el.querySelectorAll('[data-step]')].map(e=>+e.dataset.step));
const fit=()=>document.documentElement.style.setProperty('--z',Math.min(innerWidth/${W},innerHeight/${H}));
function show(){s.forEach((el,j)=>el.hidden=j!==i);const el=s[i];
el.querySelectorAll('[data-step]').forEach(e=>{const st=+e.dataset.step;e.classList.toggle('off',st>k);e.classList.toggle('done',st<k)});
el.classList.remove('sl-play');void el.offsetWidth;el.classList.add('sl-play');history.replaceState(null,'','#'+(i+1))}
function go(d){if(d>0){if(k<last(s[i]))k++;else if(i<s.length-1){i++;k=0}}else if(k>0)k--;else if(i>0){i--;k=last(s[i])}show()}
addEventListener('keydown',e=>{if(['ArrowRight','PageDown',' ','Enter'].includes(e.key))go(1);else if(['ArrowLeft','PageUp','Backspace'].includes(e.key))go(-1);
else if(e.key==='Home'){i=0;k=0;show()}else if(e.key==='End'){i=s.length-1;k=0;show()}else if(e.key==='f')document.documentElement.requestFullscreen?.()});
addEventListener('click',e=>go(e.clientX<innerWidth/4?-1:1));addEventListener('resize',fit);
i=Math.min(s.length-1,Math.max(0,(parseInt(location.hash.slice(1))||1)-1));fit();show()})()`

/** One self-contained HTML file that presents the deck with its builds. Pass @font-face CSS (data URLs keep it offline). */
export function renderDeckHTML(specs: Spec[], opts: { title: string; fontCss: string }): string {
  const slides = specs.map((spec) => renderHTML(spec, { present: true })).join('\n')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(opts.title)}</title>
<meta name="generator" content="Slidelore"><style>${opts.fontCss}${SLIDE_CSS}
html,body{margin:0;height:100%;background:#000;overflow:hidden}
.deck{position:fixed;inset:0;overflow:hidden}
.deck>.sl-slide{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(var(--z,.5))}
.deck .off{visibility:hidden;animation:none!important}.deck .done{animation:none!important}
.mark{position:fixed;right:12px;bottom:8px;font:12px system-ui;color:#fff8;text-decoration:none}
@media print{html,body{overflow:visible;height:auto;background:none}.deck{position:static}.deck>.sl-slide{position:relative;left:auto;top:auto;transform:none;break-after:page}.deck>.sl-slide[hidden]{display:block}.deck .off{visibility:visible}.mark{display:none}}
</style></head><body><main class="deck">${slides}</main>
<a class="mark" href="${SITE}" target="_blank" rel="noopener">Made with Slidelore</a>
<script>${PLAYER}</script></body></html>`
}
