/* hodophile · calm generative ambient soundtrack (Web Audio, no files).
   Starts softly on the first click anywhere; toggle lives in the nav. */
(() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  let ctx, master, wet, playing = false, timer = null, started = false;
  const pref = (() => { try { return localStorage.getItem('hp-sound'); } catch (e) { return null; } })();

  // ---- toggle UI ----
  const btn = document.createElement('button');
  btn.className = 'sound'; btn.type = 'button'; btn.setAttribute('aria-label', 'Toggle ambient sound');
  btn.innerHTML = '<span class="sound__bars"><i></i><i></i><i></i><i></i></span><span class="sound__txt">Sound</span>';
  const host = document.querySelector('.nav__right') || document.querySelector('.pv__top');
  host ? host.prepend(btn) : document.body.appendChild(btn);
  const hint = document.createElement('div');
  hint.className = 'sound-hint'; hint.textContent = 'Click anywhere for sound';
  if (pref !== 'off') document.body.appendChild(hint);
  setTimeout(() => hint.classList.add('is-in'), 2600);
  setTimeout(() => hint.classList.remove('is-in'), 9000);

  const css = document.createElement('style');
  css.textContent = `
  .sound{display:inline-flex;align-items:center;gap:8px;background:none;border:0;color:inherit;cursor:pointer;font-size:.8125rem;font-weight:500;padding:6px 4px;opacity:.85}
  .sound:hover{opacity:1}
  .sound__bars{display:inline-flex;align-items:flex-end;gap:2px;height:12px}
  .sound__bars i{width:2px;height:3px;background:currentColor;border-radius:1px;transition:height .3s}
  .sound.is-on .sound__bars i{animation:sbar 1.1s ease-in-out infinite}
  .sound.is-on .sound__bars i:nth-child(2){animation-delay:.2s}.sound.is-on .sound__bars i:nth-child(3){animation-delay:.45s}.sound.is-on .sound__bars i:nth-child(4){animation-delay:.7s}
  @keyframes sbar{0%,100%{height:3px}50%{height:12px}}
  .sound-hint{position:fixed;left:50%;bottom:24px;transform:translate(-50%,20px);opacity:0;z-index:95;background:rgba(17,19,21,.82);color:#fff;font-size:.78rem;letter-spacing:.04em;padding:9px 16px;border-radius:999px;backdrop-filter:blur(8px);pointer-events:none;transition:all .8s cubic-bezier(.16,1,.3,1)}
  .sound-hint.is-in{opacity:1;transform:translate(-50%,0)}
  @media (max-width:960px){.sound__txt{display:none}}`;
  document.head.appendChild(css);

  // ---- audio graph ----
  function impulse(sec, decay) {
    const len = ctx.sampleRate * sec, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
    return buf;
  }
  function build() {
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; lp.Q.value = .3;
    const rev = ctx.createConvolver(); rev.buffer = impulse(5.5, 2.6);
    wet = ctx.createGain(); wet.gain.value = .55;
    const dry = ctx.createGain(); dry.gain.value = .5;
    lp.connect(dry); lp.connect(rev); rev.connect(wet);
    dry.connect(comp); wet.connect(comp); comp.connect(master); master.connect(ctx.destination);
    master._in = lp;
  }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function pad(notes, t, dur) {
    notes.forEach((m, k) => {
      [-4, 4].forEach(det => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = k === 0 ? 'sine' : 'triangle';
        o.frequency.value = hz(m); o.detune.value = det;
        const peak = (k === 0 ? .085 : .045);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(peak, t + 3.2);
        g.gain.setValueAtTime(peak, t + dur - 1);
        g.gain.linearRampToValueAtTime(0, t + dur + 4);
        o.connect(g); g.connect(master._in); o.start(t); o.stop(t + dur + 4.2);
      });
    });
  }
  function bell(m, t, vel = .05) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = hz(m);
    o2.type = 'sine'; o2.frequency.value = hz(m) * 2.01;
    const g2 = ctx.createGain(); g2.gain.value = .25;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + 4.5);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(master._in);
    o.start(t); o2.start(t); o.stop(t + 4.6); o2.stop(t + 4.6);
  }
  // Dmaj9 · Bm11 · Gmaj7(#11) · Aadd9 : warm, open, unhurried
  const chords = [[38, 50, 57, 61, 64, 66], [35, 47, 54, 57, 61, 64], [31, 43, 50, 54, 57, 61], [33, 45, 52, 57, 59, 64]];
  const scale = [62, 64, 66, 69, 71, 74, 76, 78, 81];
  let step = 0;
  function schedule() {
    const t = ctx.currentTime + .1, dur = 9;
    pad(chords[step % chords.length], t, dur);
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) bell(scale[Math.floor(Math.random() * scale.length)], t + 1.5 + Math.random() * (dur - 2), .025 + Math.random() * .03);
    step++;
    timer = setTimeout(schedule, dur * 1000 - 600);
  }

  function on() {
    if (!ctx) build();
    ctx.resume();
    if (!started) { started = true; schedule(); }
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(.9, ctx.currentTime + 4);
    playing = true; btn.classList.add('is-on'); hint.classList.remove('is-in');
    try { localStorage.setItem('hp-sound', 'on'); } catch (e) {}
  }
  function off() {
    if (!ctx) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2);
    playing = false; btn.classList.remove('is-on');
    try { localStorage.setItem('hp-sound', 'off'); } catch (e) {}
  }

  btn.addEventListener('click', e => { e.stopPropagation(); playing ? off() : on(); });
  // first click/tap anywhere starts the music, unless the visitor turned it off before
  const first = e => {
    if (e.target.closest('.sound')) return;
    document.removeEventListener('pointerdown', first, true);
    if (pref !== 'off') on();
  };
  document.addEventListener('pointerdown', first, true);
  document.addEventListener('visibilitychange', () => { if (!ctx) return; document.hidden ? ctx.suspend() : (playing && ctx.resume()); });
})();
