// Alleen in de web-app (web/bouw.mjs), het gewone spel weet hier niets van: op het beginscherm van een iPhone, zonder internet, geluid, en niet zoomen of terugvegen.
(() => {
  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, los = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches; document.documentElement.dataset.web = los ? 'app' : 'pagina';
  // geluid, ook als het schuifje van de iPhone op stil staat (net als andere spellen met geluid: uitzetten kan in Options)
  try { navigator.audioSession.type = 'playback'; } catch {}
  // Safari zoomt anders met twee vingers of een dubbele tik
  for (const n of ['gesturestart', 'gesturechange', 'dblclick']) addEventListener(n, e => e.preventDefault(), { passive: false });
  // na het draaien geeft iOS eerst nog de oude maat: even later nog eens meten
  const opnieuw = () => { for (const t of [90, 300, 700]) setTimeout(() => dispatchEvent(new Event('resize')), t); }; addEventListener('orientationchange', opnieuw); addEventListener('pageshow', opnieuw);
  // het scherm blijft aan, ook als je met een controller speelt
  let slot = null; const wakker = async () => { try { if (!slot && document.visibilityState === 'visible') { slot = await navigator.wakeLock.request('screen'); slot.addEventListener('release', () => { slot = null; }); } } catch {} }; for (const n of ['pointerup', 'keydown']) addEventListener(n, wakker, { passive: true }); document.addEventListener('visibilitychange', wakker);
  // ---- zonder internet, en vanzelf bijwerken (sw.js). Een nieuwe versie wordt stil opgehaald en gebruikt zodra je Kling weer opent, nooit midden in het spel ----
  if ('serviceWorker' in navigator && isSecureContext) {
    const had = !!navigator.serviceWorker.controller, begin = performance.now(); let om = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && om) location.reload(); });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { if (r.waiting && had && performance.now() - begin < 4000) { om = true; r.waiting.postMessage('nu'); return; } let laatst = Date.now(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - laatst > 36e5) { laatst = Date.now(); r.update().catch(() => {}); } }); }).catch(() => {}); navigator.storage?.persist?.().catch(() => {});
  }
  // ---- in Safari: eerst uitleggen hoe je hem op het beginscherm zet ----
  if (!iOS || los) return; let al = false; try { al = sessionStorage.getItem('kling-hier') === '1'; } catch {} if (al) return;
  const toon = () => {
    const d = document.createElement('div'); d.id = 'zetop'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-labelledby', 'zetop-t'); d.innerHTML = `<style>
#zetop{position:fixed;inset:0;z-index:99;overflow:auto;touch-action:pan-y;background:radial-gradient(120% 90% at 50% 0,#17434d,#0a1015 70%);color:#e6f6f4;font:600 17px/1.4 "Chakra Petch",system-ui,sans-serif;display:grid;place-items:center;padding:max(22px,env(safe-area-inset-top)) max(22px,env(safe-area-inset-right)) max(22px,env(safe-area-inset-bottom)) max(22px,env(safe-area-inset-left))}
#zetop>div{width:min(420px,100%);display:grid;gap:14px;justify-items:start}#zetop img{width:76px;height:76px;border-radius:18px}#zetop h2{margin:0;font-size:25px;line-height:1.15;text-wrap:balance}#zetop p{margin:0;color:#a9c9c8}#zetop ol{margin:0;padding:0;list-style:none;display:grid;gap:9px;width:100%}#zetop li{display:grid;grid-template-columns:34px 1fr;align-items:center;gap:12px;background:#0f2a31;border-radius:12px;padding:11px 14px}#zetop li>b{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#35f0d8;color:#04201d;font-size:18px}#zetop svg{width:19px;height:22px;vertical-align:-4px;margin:0 2px}#zetop button{min-height:48px;padding:0 20px;border-radius:12px;box-shadow:inset 0 0 0 2px #4fb8ac;color:#8ff5e8;font:700 17px "Chakra Petch",system-ui,sans-serif;touch-action:manipulation}
@media (orientation:landscape){#zetop>div{width:min(640px,100%);gap:9px}#zetop img{display:none}#zetop ol{grid-template-columns:1fr 1fr 1fr}#zetop li{grid-template-columns:1fr;gap:6px;align-content:start}}</style>
<div><img src="icoon-180.png" alt=""><h2 id="zetop-t">Put Kling on your Home Screen</h2><p>Then it fills the whole screen and also works without internet.</p>
<ol><li><b>1</b><span>Tap Share <svg viewBox="0 0 19 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8H2.5v12.5h14V8H13M9.5 14V1.5M5.8 5 9.5 1.4 13.200 5"/></svg> in Safari. Do you not see it? Look behind the three dots.</span></li><li><b>2</b><span>Choose Add to Home Screen.</span></li><li><b>3</b><span>Open Kling from your Home Screen.</span></li></ol>
<p>Do this first: what you play in Safari does not move along.</p><button type="button">Play here instead</button></div>`; d.querySelector('button').onclick = () => { try { sessionStorage.setItem('kling-hier', '1'); } catch {} d.remove(); }; for (const n of ['pointerdown', 'pointerup', 'touchstart', 'keydown']) d.addEventListener(n, e => e.stopPropagation()); document.body.append(d);
  };
  if (document.body) toon(); else addEventListener('DOMContentLoaded', toon);
})();
