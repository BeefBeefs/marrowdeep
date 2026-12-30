/* Marrowdeep audio: everything is synthesised with WebAudio, no files.
   Sound effects listen to the bus; music is written bar by bar while it plays, every place with its own tune, instrument and habit.
   Starts on the first click or key. Loudness, clicks, harshness and repeats are measured by tools/sound-test.js: run it after every change. */
(function (root) {
  'use strict';
  const MD = root.MD;
  let ac = null, master, sfx, mus, sfxWet, musWet, beat, beatWet, lull, lullWet, swell, verb, noiseBuf, voices = 0, biome = -1, mode = 'camp', nextBar = 0, bar = 0, timer = null, duck = 1, held = 1;
  const prefs = () => (MD.Meta && MD.Meta.save && MD.Meta.save.prefs) || { sound: true, music: true };
  const vol = (v, d) => v === true || v == null ? d : v === false ? 0 : +v * d;   // prefs may be bool or 0..1
  const last = {}; let foot = 0, footAt = -9, touched = 0, tired = 1, seen = -1, nextBeat = 0, heartAt = 0, ranAt = -1, vel = 1, load = 0, loadAt = 0;
  const gate = (k, ms) => { const n = performance.now(); if (n - (last[k] || 0) < ms) return false; last[k] = n; return true; };

  let over = false;
  function init() {
    if (over) return;
    if (ac) { if (ac.state !== 'running' || master.gain.value < 0.5) open(); return; }
    const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
    try { ac = new AC(); } catch (e) { return; }
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(ac.destination);
    master = ac.createGain(); master.gain.value = 0.95; master.connect(comp);
    sfx = ac.createGain(); sfx.connect(master); mus = ac.createGain(); mus.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // a stone room: decaying noise impulse
    const len = Math.floor(ac.sampleRate * 2.4), ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const b = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.35; b[i] = lp * Math.pow(1 - i / len, 3.2); } }
    verb = ac.createConvolver(); verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = 0.9; verb.connect(vg); vg.connect(master);
    sfxWet = ac.createGain(); sfxWet.connect(verb); musWet = ac.createGain(); musWet.connect(verb);   // echo sends follow the same volumes
    beat = ac.createGain(); beat.connect(mus); beatWet = ac.createGain(); beatWet.connect(musWet); lull = ac.createGain(); lull.connect(mus); lullWet = ac.createGain(); lullWet.connect(musWet); swell = ac.createGain(); swell.connect(sfx);      // the drums can stop, and a blow that never lands can be cut short
    apply(); if (!timer) timer = setInterval(schedule, 200);
  }
  function apply() { if (!ac) return; const p = prefs(), t = ac.currentTime; for (const g of [sfx, sfxWet]) g.gain.setTargetAtTime(vol(p.sound, 0.8), t, 0.05); for (const g of [mus, musWet]) g.gain.setTargetAtTime(vol(p.music, 0.6) * duck * tired * held, t, duck < 1 || held < 1 ? 0.5 : tired < 1 ? 6 : 0.2); for (const g of [beat, beatWet]) g.gain.setTargetAtTime(held < 1 ? 0 : 1, t, 0.04); }
  const still = v => { if (duck !== v) { duck = v; apply(); } };      // how much of the music is left

  /* voices */
  function echo(g, o) { if (!o.wet) return; const w = ac.createGain(); w.gain.value = o.wet; g.connect(w); w.connect(o.out === mus ? musWet : o.out === beat ? beatWet : o.out === lull ? lullWet : sfxWet); }
  function count(src, o) { if (o.out === mus || o.out === beat || o.out === lull) return; voices++; src.onended = () => { voices--; }; }      // the music never takes a voice from the effects
  /* a: rise, h: held, d: dying away; vel (set by busy) makes effects softer where there are many of them */
  function tone(f, o) {
    if (!ac) return; o = Object.assign({ type: 'triangle', a: 0.004, d: 0.2, g: 0.2, to: null, wet: 0.25, out: sfx, at: 0, lp: 0, h: 0 }, o); if (o.out === sfx || o.out === swell) o.g *= vel;
    const t = Math.max(ac.currentTime, o.at || 0), os = ac.createOscillator(), g = ac.createGain(); os.type = o.type; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + o.a + o.h + o.d);
    if (o.det) os.detune.value = o.det;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g, t + o.a); if (o.h) g.gain.setValueAtTime(o.g, t + o.a + o.h); g.gain.exponentialRampToValueAtTime(0.0001, t + o.a + o.h + o.d);
    let n = os; if (o.lp) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; os.connect(fl); n = fl; }
    n.connect(g); g.connect(o.out); echo(g, o); count(os, o);
    os.start(t); os.stop(t + o.a + o.h + o.d + 0.05);
  }
  function noise(o) {
    if (!ac) return; o = Object.assign({ f: 1200, q: 1, type: 'bandpass', a: 0.002, d: 0.12, g: 0.25, to: null, wet: 0.15, at: 0, out: sfx }, o); if (o.out === sfx || o.out === swell) o.g *= vel;
    const t = Math.max(ac.currentTime, o.at || 0), s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; fl.type = o.type; fl.Q.value = o.q; fl.frequency.setValueAtTime(o.f, t); if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t + o.a + o.d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g, t + o.a); g.gain.exponentialRampToValueAtTime(0.0001, t + o.a + o.d);
    s.connect(fl); fl.connect(g); g.connect(o.out); echo(g, o); count(s, o);
    s.start(t, Math.random()); s.stop(t + o.a + o.d + 0.05);
  }
  const r = (a, b) => a + Math.random() * (b - a);

  /* sound effects */
  const FX = {
    /* his blow: how it comes, and how and on what it lands (SWINGS, EDGES and STUFF below). Without a tool a thud is only something heavy that falls */
    swing(miss, how) { voice(take(SWINGS[how] || SWINGS.blade), miss ? 1.18 : 1, 0, miss ? 1.5 : 1); },
    thud(c, k = 1, how, on) { if (how) return landed(c, k, how, on); noise({ f: r(260, 420), type: 'lowpass', d: 0.1, g: (c ? 0.32 : 0.26) * k }); tone(r(95, 125), { to: 48, d: 0.12, g: (c ? 0.24 : 0.18) * k, wet: 0.1 }); noise({ f: r(950, 1500), q: 0.8, d: 0.05, g: (c ? 0.32 : 0.26) * k, wet: 0.2 }); if (c) { noise({ f: 3400, d: 0.07, g: 0.16, q: 3 }); tone(r(620, 700), { to: 300, d: 0.12, g: 0.09, type: 'square', lp: 2400 }); } },
    clang() { tone(r(860, 980), { type: 'square', d: 0.16, g: 0.05, lp: 4200 }); tone(r(1300, 1420), { d: 0.22, g: 0.07 }); noise({ f: 4200, d: 0.05, g: 0.12 }); },
    hurt(k = 1, style) { for (const v of take(HURTS[style] || HURTS.plain)) voice(v, k); },
    whoosh() { noise({ f: 400, to: 1800, a: 0.02, d: 0.18, g: 0.24, q: 0.8 }); },
    die(big, family, quick) { (ENDS[family] || ENDS.undead)(ac.currentTime, big, big && !quick); },
    fire() { noise({ f: 300, to: 1500, a: 0.03, d: 0.4, g: 0.24, q: 0.6, wet: 0.35 }); tone(120, { to: 60, d: 0.35, g: 0.2 }); },
    frost() { for (let i = 0; i < 5; i++) tone(r(1500, 3400), { at: ac.currentTime + i * 0.025, d: 0.25, g: 0.035, type: 'sine', wet: 0.6 }); noise({ f: 4200, d: 0.2, g: 0.08 }); },
    storm() { noise({ f: 2100, to: 200, d: 0.35, g: 0.3, q: 0.5, wet: 0.5 }); tone(1900, { to: 90, d: 0.14, g: 0.1, type: 'sawtooth' }); },
    venom() { for (let i = 0; i < 4; i++) tone(r(180, 420), { at: ac.currentTime + i * 0.05, to: r(500, 800), d: 0.08, g: 0.1, type: 'sine' }); },
    shadow() { tone(220, { to: 55, d: 0.6, g: 0.18, type: 'sawtooth', lp: 500, wet: 0.7 }); tone(233, { to: 58, d: 0.6, g: 0.14, type: 'sawtooth', lp: 500, wet: 0.7 }); },
    phys() { voice(SWINGS.blade[0], 1); FX.thud(true, 0.8); },
    /* the flask: a cork, and three gulps */
    gulp() { const t = ac.currentTime; tone(r(700, 780), { to: 1150, d: 0.03, g: 0.07, type: 'sine', wet: 0.1 }); [0.09, 0.22, 0.35].forEach((q, i) => tone(r(265, 285) - i * 22, { at: t + q, to: 150, a: 0.012, d: 0.1, g: 0.13, wet: 0.1 })); },
    buff() { [392, 523, 659].forEach((f, i) => tone(f, { at: ac.currentTime + i * 0.05, d: 0.35, g: 0.06, wet: 0.5 })); },
    coin() { tone(r(1900, 2100), { d: 0.09, g: 0.045, type: 'square', lp: 4200 }); tone(r(2700, 2900), { at: ac.currentTime + 0.04, d: 0.16, g: 0.055 }); },
    marrow() { tone(r(480, 560), { to: r(700, 800), d: 0.12, g: 0.095, type: 'sine', wet: 0.4 }); },
    /* what the lid is made of, and then what is under it, which is always the same */
    chest(stuff) { (LIDS[stuff] || LIDS.wood)(ac.currentTime); [523, 659, 784, 1047].forEach((f, i) => tone(f, { at: ac.currentTime + 0.12 + i * 0.07, d: 0.3, g: 0.07, wet: 0.5 })); },
    level() { [392, 494, 587, 784].forEach((f, i) => tone(f, { at: ac.currentTime + i * 0.06, d: 0.4, g: 0.08, wet: 0.5 })); },
    bell(small) { [220, 441, 663, 1105, 1490].slice(small ? 1 : 0, small ? 3 : 5).forEach((f, i) => tone(f, { d: small ? 1.1 : 2.6 - i * 0.4, g: (small ? 0.06 : 0.075) / (i + 1), type: 'sine', wet: 0.6 })); },      // small: another floor of the same place
    toll() { [98, 197, 294, 415].forEach((f, i) => tone(f, { d: 3.4 - i * 0.5, g: 0.135 / (i + 1), type: 'sine', wet: 0.8 })); },
    /* left, right, never twice the same */
    step(on) { foot ^= 1; const k = r(0.85, 1.1), g = GROUND[on] || GROUND.stone; voice(g[0], k, 0, 1, foot ? 1.2 : 1); voice(g[1], k); },
    trap(kind) { (TRAPS[kind] || TRAPS.spikes)(ac.currentTime); },
    /* a stone that comes out of the wall, and something that will not open */
    scrape() { const t = ac.currentTime; noise({ f: 520, to: 900, q: 1.6, a: 0.06, d: 0.34, g: 0.3, wet: 0.4 }); noise({ f: 240, type: 'lowpass', a: 0.05, d: 0.36, g: 0.2, wet: 0.3 }); tone(110, { at: t + 0.4, to: 62, d: 0.14, g: 0.2, wet: 0.3 }); [523, 659, 784].forEach((f, i) => tone(f, { at: t + 0.42 + i * 0.07, d: 0.3, g: 0.07, wet: 0.5 })); },
    rattle() { const t = ac.currentTime; for (const q of [0, 0.09, 0.24, 0.33]) { noise({ at: t + q, f: r(1700, 2300), q: 3, d: 0.04, g: 0.2, wet: 0.2 }); tone(r(300, 360), { at: t + q, to: 190, d: 0.06, g: 0.08, type: 'square', lp: 1600 }); } },
    buy() { tone(294, { d: 0.18, g: 0.12, wet: 0.4 }); tone(440, { at: ac.currentTime + 0.06, d: 0.3, g: 0.1, wet: 0.5 }); noise({ f: 1800, d: 0.06, g: 0.1 }); },
    /* somebody on the way who wants a word: knuckles on the wall, for want of a door. What comes of it: they shake on it (little: nothing changed hands), or the door is shut in his face */
    caller() { const t = ac.currentTime; [[0, 0.34], [0.15, 0.42], [0.34, 0.38]].forEach(([q, g]) => rap(t + q, g, sfx)); },
    agreed(little) { const t = ac.currentTime; noise({ f: 720, q: 0.9, a: 0.006, d: 0.07, g: 0.26, wet: 0.2 }); if (little) return tone(349, { at: t + 0.09, a: 0.02, d: 0.3, g: 0.06, wet: 0.4 }); noise({ at: t + 0.12, f: 620, q: 0.9, a: 0.006, d: 0.06, g: 0.18, wet: 0.2 }); [349, 440, 523].forEach((f, i) => tone(f, { at: t + 0.16 + i * 0.13, a: 0.015, d: 0.3 + i * 0.12, g: 0.075, wet: 0.5 })); },
    shut() { const t = ac.currentTime; noise({ f: 620, to: 430, q: 9, a: 0.05, d: 0.12, g: 0.3, wet: 0.3 }); tone(108, { at: t + 0.16, to: 52, d: 0.2, g: 0.24, wet: 0.4 }); noise({ at: t + 0.16, f: 380, type: 'lowpass', d: 0.13, g: 0.42, wet: 0.5 }); noise({ at: t + 0.25, f: 2100, q: 3, d: 0.03, g: 0.13, wet: 0.3 }); [[0.38, 196, 0.14], [0.56, 147, 0.36]].forEach(([q, f, d]) => tone(f, { at: t + q, a: 0.015, to: f * 0.94, d, g: 0.1, type: 'square', lp: 620, wet: 0.3 })); },
    /* a lid that has not been moved for a while */
    creak() { const t = ac.currentTime; noise({ f: 340, to: 620, q: 9, a: 0.12, d: 0.3, g: 1, wet: 0.5 }); noise({ at: t + 0.34, f: 560, to: 820, q: 10, a: 0.08, d: 0.22, g: 0.9, wet: 0.5 }); },
    /* dead, but for some reason not */
    spared() { const t = ac.currentTime; for (const q of [0, 0.2]) { tone(86, { at: t + q, a: 0.01, to: 46, d: 0.16, g: 0.2, type: 'sine', wet: 0.1 }); noise({ at: t + q, a: 0.01, f: 430, q: 1.2, d: 0.08, g: 0.22, wet: 0.1 }); } [220, 330].forEach((f, i) => tone(f, { at: t + 0.42 + i * 0.12, a: 0.03, d: 0.6, g: 0.07, wet: 0.6 })); },
    /* a hand of cards, laid out one by one */
    hand() { const t = ac.currentTime; for (let i = 0; i < 3; i++) noise({ at: t + i * 0.09, f: 1600 + i * 160, to: 2900, a: 0.015, d: 0.09, g: 0.15, q: 0.9, wet: 0.2 }); [392, 587].forEach((f, i) => tone(f, { at: t + 0.28 + i * 0.09, a: 0.01, d: 0.45, g: 0.06, wet: 0.5 })); },
    deed() { [330, 415, 494, 659].forEach((f, i) => tone(f, { at: ac.currentTime + i * 0.09, d: 0.6, g: 0.07, wet: 0.6 })); },
    drop(q) { const t = ac.currentTime; tone(880 + q * 110, { type: 'square', d: 0.12, g: 0.06, lp: 5000, wet: 0.5 }); [523, 659, 784, 1047, 1319].slice(0, q + 1).forEach((f, i) => tone(f, { at: t + 0.09 + i * 0.09, d: 0.9 + q * 0.3, g: 0.08, type: 'sine', wet: 0.8 })); if (q >= 3) [98, 147].forEach(f => tone(f, { d: 2.5, g: 0.14, type: 'sine', wet: 0.8 })); },
    /* a Relic or a Mythic hangs still in the light (js/ui/find.js): the drop has rung out by then, this is the answer to it */
    find(q) { const t = ac.currentTime, top = q > 3; noise({ f: 300, to: 90, type: 'lowpass', d: 0.3, g: 0.2, wet: 0.4 }); tone(top ? 73 : 98, { a: 0.01, d: 1.1, g: 0.13, type: 'sine', wet: 0.5 }); (top ? [294, 440, 587, 880] : [392, 587, 784]).forEach((f, i) => tone(f, { at: t + 0.02 + i * (top ? 0.07 : 0.05), a: 0.012, d: 1.2 + (top ? 0.6 : 0), g: 0.055, type: 'triangle', lp: 2600, wet: 0.7 })); if (top) for (let i = 0; i < 6; i++) tone(1760 + (i * 7 % 5) * 220, { at: t + 0.34 + i * 0.09, d: 0.3, g: 0.022, type: 'sine', wet: 0.8 }); },
    equip() { noise({ f: 900, to: 2600, q: 0.8, d: 0.14, g: 0.12 }); tone(r(520, 560), { at: ac.currentTime + 0.07, d: 0.16, g: 0.07, type: 'square', lp: 2600, wet: 0.3 }); },
    enhance() { for (const [i, f] of [[0, 1180], [1, 1240]]) { tone(f, { at: ac.currentTime + i * 0.13, type: 'square', d: 0.18, g: 0.05, lp: 5200, wet: 0.4 }); noise({ at: ac.currentTime + i * 0.13, f: 3800, d: 0.04, g: 0.14, q: 2 }); } },
    salvage() { noise({ f: 1400, to: 300, d: 0.32, g: 0.22, q: 0.7 }); for (let i = 0; i < 4; i++) tone(r(700, 1500), { at: ac.currentTime + i * 0.05, type: 'square', d: 0.04, g: 0.03, lp: 3000 }); },
    bury() { noise({ f: 500, type: 'lowpass', d: 0.9, g: 0.4, wet: 0.5 }); FX.toll(); },
    deny() { tone(150, { to: 110, d: 0.14, g: 0.14, type: 'square', lp: 700, wet: 0 }); },
    click(off) { noise({ f: off ? 1350 : 1900, d: 0.035, g: off ? 0.17 : 0.2, q: 2, wet: 0 }); },
    shrine() { [262, 392, 523, 784].forEach(f => tone(f, { a: 0.25, d: 1.1, g: 0.05, type: 'sine', wet: 0.8 })); },
    /* the landings: who is met there, what he does, and his bolt */
    keeper() { for (const [f, g] of [[55, 0.18], [58.3, 0.11], [82.4, 0.08], [110, 0.07]]) tone(f, { a: 0.35, d: 2.2, g, type: 'sawtooth', lp: 520, wet: 0.6 }); noise({ f: 160, type: 'lowpass', d: 0.7, g: 0.32, wet: 0.5 }); },
    page() { const t = ac.currentTime; for (const q of [0, 0.42, 0.95]) noise({ at: t + q, f: r(2200, 3000), to: 4200, d: 0.16, g: 0.09, q: 0.7, wet: 0.3 }); },
    latch() { const t = ac.currentTime; noise({ f: 320, type: 'lowpass', d: 0.3, g: 0.4, wet: 0.7 }); tone(92, { to: 60, d: 0.3, g: 0.26, wet: 0.6 }); noise({ at: t + 0.16, f: 2400, d: 0.04, g: 0.14, q: 3, wet: 0.5 }); },
    boltback() { const t = ac.currentTime; noise({ f: 1500, to: 2300, q: 5, a: 0.05, d: 0.42, g: 0.24, wet: 0.5 }); tone(196, { at: t + 0.42, to: 130, d: 0.22, g: 0.2, type: 'square', lp: 1100, wet: 0.7 }); noise({ at: t + 0.42, f: 420, type: 'lowpass', d: 0.22, g: 0.5, wet: 0.7 }); [147, 220, 294].forEach((f, i) => tone(f, { at: t + 0.7 + i * 0.12, a: 0.05, d: 1.6, g: 0.07, type: 'sine', wet: 0.8 })); },
    queue() { const t = ac.currentTime; for (const q of [0, 0.22]) { tone(2093, { at: t + q, d: 0.7, g: 0.07, type: 'sine', wet: 0.5 }); tone(3140, { at: t + q, d: 0.4, g: 0.035, type: 'sine', wet: 0.5 }); } for (let i = 0; i < 6; i++) noise({ at: t + 0.4 + i * 0.13 + r(0, 0.04), f: r(200, 340), type: 'lowpass', d: 0.1, g: 0.16, wet: 0.4 }); },
    unpick() { const t = ac.currentTime; for (let i = 0; i < 12; i++) noise({ at: t + i * 0.04, f: 1800 + i * 190, q: 4, d: 0.028, g: 0.13, wet: 0.15 }); for (const q of [0.56, 0.66]) { noise({ at: t + q, f: 5200, q: 3, d: 0.03, g: 0.2, wet: 0.3 }); tone(2600, { at: t + q, d: 0.05, g: 0.03, type: 'square', lp: 6000 }); } },
    /* the same chord, a voice more and a little sharper every time */
    louder(n) { const k = Math.min(8, n), v = [0, 7, 3, 12, 1, 15, 6, 13].slice(0, 3 + (k >> 1)), up = Math.pow(2, k / 24); v.forEach((q, i) => { const f = 196 * up * Math.pow(2, q / 12); tone(f, { at: ac.currentTime + i * 0.05, a: 0.12, d: 1.1 + k * 0.08, g: 0.045 + k * 0.007, type: 'sawtooth', lp: 900 + k * 130, wet: 0.7, det: r(-9, 9) }); }); noise({ f: 1000 + k * 80, q: 5, a: 0.1, d: 0.9, g: 0.03 + k * 0.006, wet: 0.7 }); },
    mark() { const t = ac.currentTime, w = 2.3 / pace(); for (const q of [0, 0.24]) noise({ at: t + q, f: 2300, to: 3600, q: 2.5, a: 0.03, d: 0.17, g: 0.17, wet: 0.3 }); tone(73, { a: w * 0.9, d: 0.2, to: 147, g: 0.16, type: 'sawtooth', lp: 420, wet: 0.4 }); for (let i = 0; i < 5; i++) tone(1240, { at: t + 0.4 + (w - 0.4) * (1 - Math.pow(1 - i / 5, 1.5)), d: 0.03, g: 0.06, type: 'square', lp: 4000, wet: 0.4 }); },
    marked() { const t = ac.currentTime; tone(96, { to: 26, d: 0.7, g: 0.31, type: 'sine', wet: 0.4 }); noise({ f: 700, to: 90, type: 'lowpass', d: 0.6, g: 0.42, wet: 0.5 }); for (let i = 0; i < 7; i++) tone(r(200, 620), { at: t + 0.1 + i * 0.07 + r(0, 0.04), type: 'square', d: 0.04, g: 0.04, lp: 1800, wet: 0.4 }); },
    rent() { const t = ac.currentTime; for (let i = 0; i < 6; i++) tone(2300 - i * 170, { at: t + i * 0.055, d: 0.08, g: 0.045, type: 'square', lp: 6000, wet: 0.3 }); tone(330, { to: 98, a: 0.1, d: 0.7, g: 0.12, type: 'sawtooth', lp: 600, wet: 0.4 }); noise({ at: t + 0.85, f: 1500, d: 0.07, g: 0.22, q: 2, wet: 0.3 }); tone(1976, { at: t + 0.88, d: 0.5, g: 0.07, type: 'sine', wet: 0.5 }); },
    letgo() { noise({ f: 300, to: 1100, q: 0.7, a: 0.4, d: 0.5, g: 0.24, wet: 0.7 }); [110, 116.5, 165].forEach(f => tone(f, { a: 0.5, d: 1.2, g: 0.13, type: 'sawtooth', lp: 640, wet: 0.7 })); },
    knock(n) { const h = n > 2; rap(ac.currentTime, h ? 0.72 : 0.55, sfx, h); if (h) { tone(52, { to: 27, d: 0.9, g: 0.22, type: 'sine', wet: 0.4 }); for (let i = 0; i < 6; i++) noise({ at: ac.currentTime + 0.2 + i * 0.09 + r(0, 0.05), f: r(900, 2600), q: 3, d: 0.03, g: 0.07, wet: 0.5 }); } },
    rise() { const t = ac.currentTime; for (let i = 0; i < 9; i++) noise({ at: t + i * 0.13 + r(0, 0.05), f: r(260, 700), to: 180, type: 'lowpass', d: 0.2, g: 0.24, wet: 0.4 }); [49, 51.9, 73.4].forEach(f => tone(f, { a: 1, d: 2, g: 0.13, type: 'sawtooth', lp: 360, wet: 0.7 })); },
    snuff() { noise({ f: 1300, to: 180, q: 0.6, a: 0.02, d: 0.45, g: 0.32, wet: 0.6 }); tone(1480, { at: ac.currentTime + 0.5, to: 1396, a: 0.8, d: 2.4, g: 0.03, type: 'sine', wet: 0.9 }); },
    giveway() { noise({ f: 620, to: 70, type: 'lowpass', a: 0.3, d: 3, g: 0.34, wet: 0.6 }); for (let i = 0; i < 12; i++) tone(r(120, 420), { at: ac.currentTime + 0.3 + i * i * 0.021 + r(0, 0.05), type: 'square', d: 0.05, g: 0.03, lp: 1300, wet: 0.5 }); },
    /* somebody of note stands up, and the same somebody lies down */
    foe() { tone(82, { to: 41, a: 0.01, d: 0.7, g: 0.24, type: 'sine', wet: 0.4 }); [131, 139, 196, 262].forEach((f, i) => tone(f, { at: ac.currentTime + 0.05, a: 0.05, d: 1.3, g: 0.06, type: 'sawtooth', lp: 1100, wet: 0.6, det: i * 4 - 6 })); noise({ f: 300, type: 'lowpass', a: 0.01, d: 0.4, g: 0.24, wet: 0.5 }); },
    fell() { const t = ac.currentTime; tone(60, { at: t + 0.12, to: 28, a: 0.01, d: 1, g: 0.22, type: 'sine', wet: 0.4 }); [196, 294, 392, 587].forEach((f, i) => tone(f, { at: t + 0.35 + i * 0.12, a: 0.01, d: 1.4, g: 0.07, wet: 0.7 })); },
    /* a boss gathers himself (as long as the sim takes for it), and what comes of it */
    wind(shape, type) { const t = ac.currentTime, w = WIND / pace(); swell.gain.cancelScheduledValues(t); swell.gain.setValueAtTime(0.45, t); (WINDS[shape] || WINDS.slam)(t, w, AIR[type] || AIR.phys); },
    blow(shape, type, n) { (BLOWS[shape] || BLOWS.slam)(ac.currentTime, AIR[type] || AIR.phys, n || 1); },
    broken() { const t = ac.currentTime; noise({ f: 2500, d: 0.06, g: 0.24, q: 2, wet: 0.3 }); noise({ f: 700, to: 200, type: 'lowpass', d: 0.2, g: 0.22 }); tone(262, { at: t + 0.03, to: 92, d: 0.34, g: 0.15, type: 'sawtooth', lp: 900, wet: 0.3 }); tone(587, { at: t + 0.3, d: 0.4, g: 0.07, wet: 0.5 }); },
    /* half his life: something about him is not as it was */
    half(turn) { const t = ac.currentTime; tone(73, { to: 36, a: 0.01, d: 0.8, g: 0.2, type: 'sine', wet: 0.4 }); for (const f of [147, 156]) tone(f, { a: 0.12, d: 0.9, g: 0.05, type: 'sawtooth', lp: 800, wet: 0.6 }); (TURNS[turn] || TURNS.crack)(t); },
    /* he says something. The words are on the screen, this is only the voice; the same line always sounds the same */
    say(family, text) { const [f, lp, type, k = 1] = VOICES[family] || VOICES.undead, l = String(text || ''), n = MD.clamp(Math.round(l.length / 8), 3, 7); let at = ac.currentTime; for (let i = 0; i < n; i++) { const c = (l.charCodeAt(i * 5 % (l.length || 1)) || 7) * 7 % 11, long = i === n - 1; tone(f * (0.92 + c * 0.018) * (long ? 0.86 : 1), { at, to: f * (long ? 0.7 : 0.9), type, a: 0.025, h: long ? 0.08 : 0.03, d: 0.1, g: 0.13 * k, lp: lp * (0.7 + c * 0.06), wet: 0.4 }); noise({ at, f: lp * 2.2, q: 2, a: 0.015, d: 0.06, g: 0.05, wet: 0.3 }); at += 0.12 + c * 0.007; } },
    /* somebody runs off with the gold, somebody is patched up, somebody has had enough */
    theft() { const t = ac.currentTime; noise({ f: 1500, to: 600, a: 0.01, d: 0.14, g: 0.16, q: 1 }); [2500, 2230, 1870, 1500].forEach((f, i) => tone(f, { at: t + 0.04 + i * 0.06, d: 0.09, g: 0.05 - i * 0.007, type: 'square', lp: 4200 })); },
    mend() { const t = ac.currentTime; [233, 311, 294].forEach((f, i) => tone(f, { at: t + i * 0.09, a: 0.03, d: 0.3, g: 0.075, type: 'sine', wet: 0.6 })); noise({ f: 700, to: 1300, a: 0.08, d: 0.2, g: 0.07, q: 3, wet: 0.4 }); },
    rage() { for (const f of [88, 93]) tone(f, { to: f * 1.7, a: 0.16, h: 0.08, d: 0.3, g: 0.12, type: 'sawtooth', lp: 720, wet: 0.35 }); noise({ f: 380, to: 1100, a: 0.14, d: 0.32, g: 0.2, q: 1.2, wet: 0.3 }); },
    /* a boon taken without him, the next card of the same hand, and something the book has not seen before */
    habit() { const t = ac.currentTime; noise({ f: 1500, d: 0.04, g: 0.12, q: 1.5, wet: 0.1 }); [330, 294].forEach((f, i) => tone(f, { at: t + 0.04 + i * 0.09, d: 0.22, g: 0.075, wet: 0.4 })); },
    deal() { noise({ f: 1700, to: 3000, a: 0.015, d: 0.1, g: 0.15, q: 0.9, wet: 0.2 }); },
    first() { const t = ac.currentTime; noise({ f: 1500, to: 2800, a: 0.04, d: 0.2, g: 0.15, q: 0.8, wet: 0.3 }); noise({ at: t + 0.3, f: 520, type: 'lowpass', d: 0.08, g: 0.24, wet: 0.3 }); [440, 659, 587, 880].forEach((f, i) => tone(f, { at: t + 0.42 + i * 0.13, d: 0.7 + i * 0.15, g: 0.07, type: 'sine', wet: 0.7 })); },
    /* less than a quarter of his life left */
    heart() { const t = ac.currentTime; for (const [q, g] of [[0, 0.13], [0.19, 0.09]]) { tone(82, { at: t + q, a: 0.012, to: 48, d: 0.14, g, type: 'sine', wet: 0 }); noise({ at: t + q, a: 0.012, f: 430, q: 1.2, d: 0.08, g: g * 2.4, wet: 0.1 }); } },
    /* errands: a piece of paper handed over, something crossed off it, all of it done */
    errand() { const t = ac.currentTime; for (const q of [0, 0.2]) noise({ at: t + q, f: r(1700, 2300), to: 3000, a: 0.03, d: 0.14, g: 0.13, q: 0.8, wet: 0.3 }); tone(392, { at: t + 0.4, d: 0.5, g: 0.06, wet: 0.5 }); },
    crossed() { const t = ac.currentTime; noise({ f: 1500, to: 2400, a: 0.02, d: 0.11, g: 0.16, q: 1.2, wet: 0.2 }); [392, 523].forEach((f, i) => tone(f, { at: t + 0.12 + i * 0.09, d: 0.4, g: 0.075, wet: 0.5 })); },
    settled() { const t = ac.currentTime; noise({ f: 800, type: 'lowpass', d: 0.07, g: 0.26, wet: 0.2 }); tone(140, { to: 80, d: 0.09, g: 0.15 }); [294, 392, 494, 587].forEach((f, i) => tone(f, { at: t + 0.16 + i * 0.11, d: 0.7 + i * 0.12, g: 0.075, wet: 0.6 })); },
    /* a keystone lies down, and gets up again */
    rest() { const t = ac.currentTime; [330, 247, 165].forEach((f, i) => tone(f, { at: t + i * 0.11, a: 0.01, d: 0.45 + i * 0.2, g: 0.075, type: 'triangle', lp: 1400, wet: 0.5 })); noise({ at: t + 0.3, f: 320, type: 'lowpass', d: 0.16, g: 0.24, wet: 0.4 }); },
    wake() { const t = ac.currentTime; noise({ f: 420, type: 'lowpass', d: 0.1, g: 0.22, wet: 0.3 }); [165, 247, 330].forEach((f, i) => tone(f, { at: t + 0.05 + i * 0.09, d: 0.4 + i * 0.15, g: 0.085, type: 'triangle', lp: 2600, wet: 0.5 })); },
    stamp() { noise({ f: 900, type: 'lowpass', d: 0.07, g: 0.4, wet: 0.2 }); tone(140, { to: 80, d: 0.08, g: 0.24 }); noise({ at: ac.currentTime + 0.14, f: 3200, to: 4600, d: 0.13, g: 0.08, q: 0.7 }); },
    counter() { tone(1568, { d: 0.9, g: 0.08, type: 'sine', wet: 0.5 }); tone(2349, { d: 0.5, g: 0.04, type: 'sine', wet: 0.5 }); noise({ f: 3000, d: 0.03, g: 0.1, q: 2 }); }
  };
  /* one voice, written down: f is a noise, hz a tone, late so many seconds after the rest. A list has a few takes of the same thing, and none of them comes twice running */
  function voice(v, k, at, long = 1, up = 1) { const w = up * r(0.94, 1.06), o = Object.assign({}, v, { at: (at || ac.currentTime) + (v.late || 0), g: v.g * k, d: v.d * long }); if (v.to) o.to = v.to * w; if (v.hz) tone(v.hz * w, o); else { o.f = v.f * w; noise(o); } }
  const take = l => l[l.n = ((l.n | 0) + 1 + Math.floor(Math.random() * (l.length - 1))) % l.length];
  /* his tools in five groups, and how each comes. What is shot takes a moment to get there */
  const TOOLS = { sword: 'blade', axe: 'blade', scythe: 'blade', cleaver: 'blade', spade: 'blunt', mace: 'blunt', flail: 'blunt', bell: 'blunt', censer: 'blunt', dagger: 'point', spear: 'point', pickaxe: 'point', crossbow: 'bolt', wand: 'magic', staff: 'magic' }, FAR = { bolt: 0.07, magic: 0.08 };
  const SWINGS = {
    blade: [{ f: 700, to: 2150, q: 1.4, a: 0.015, d: 0.11, g: 0.34, wet: 0.05 }, { f: 820, to: 2500, q: 1.7, a: 0.012, d: 0.09, g: 0.36, wet: 0.05 }, { f: 620, to: 1800, q: 1.4, a: 0.02, d: 0.13, g: 0.33, wet: 0.05 }],
    blunt: [{ f: 230, to: 520, q: 1, a: 0.04, d: 0.13, g: 0.42, wet: 0.05 }, { f: 260, to: 440, q: 1.2, a: 0.045, d: 0.15, g: 0.44, wet: 0.05 }, { f: 210, to: 600, q: 0.9, a: 0.035, d: 0.12, g: 0.4, wet: 0.05 }],
    point: [{ f: 2500, to: 3600, q: 2.6, a: 0.004, d: 0.04, g: 0.26, wet: 0.05 }, { f: 2750, to: 3800, q: 2.8, a: 0.004, d: 0.036, g: 0.27, wet: 0.05 }, { f: 2300, to: 3300, q: 2.5, a: 0.005, d: 0.046, g: 0.25, wet: 0.05 }],
    bolt: [{ hz: 235, to: 150, type: 'sawtooth', lp: 1700, d: 0.08, g: 0.085, wet: 0.1 }, { hz: 262, to: 160, type: 'sawtooth', lp: 1500, d: 0.07, g: 0.09, wet: 0.1 }, { hz: 215, to: 145, type: 'sawtooth', lp: 1900, d: 0.095, g: 0.08, wet: 0.1 }],
    magic: [{ hz: 560, to: 1250, type: 'sine', a: 0.02, d: 0.11, g: 0.07, wet: 0.3 }, { hz: 640, to: 1450, type: 'sine', a: 0.015, d: 0.1, g: 0.07, wet: 0.3 }, { hz: 500, to: 1050, type: 'sine', a: 0.025, d: 0.12, g: 0.075, wet: 0.3 }]
  };
  /* what of it is heard when it lands */
  const EDGES = {
    blade: [{ f: 1700, to: 850, q: 1.3, d: 0.09, g: 0.4, wet: 0.2 }, { f: 1900, to: 950, q: 1.4, d: 0.08, g: 0.41, wet: 0.2 }, { f: 1520, to: 760, q: 1.2, d: 0.1, g: 0.39, wet: 0.2 }],
    blunt: [{ f: 360, q: 1.3, d: 0.08, g: 0.5, wet: 0.2 }, { f: 410, q: 1.4, d: 0.07, g: 0.5, wet: 0.2 }, { f: 315, q: 1.3, d: 0.09, g: 0.5, wet: 0.2 }],
    point: [{ hz: 2950, to: 2350, d: 0.04, g: 0.11, wet: 0.2 }, { hz: 3300, to: 2650, d: 0.035, g: 0.11, wet: 0.2 }, { hz: 2650, to: 2100, d: 0.045, g: 0.11, wet: 0.2 }],
    bolt: [{ hz: 330, to: 170, type: 'square', lp: 1300, d: 0.05, g: 0.1, wet: 0.2 }, { hz: 360, to: 180, type: 'square', lp: 1200, d: 0.045, g: 0.1, wet: 0.2 }, { hz: 300, to: 160, type: 'square', lp: 1400, d: 0.055, g: 0.1, wet: 0.2 }],
    magic: [{ hz: 1500, to: 620, type: 'sine', d: 0.09, g: 0.056, wet: 0.35 }, { hz: 1700, to: 700, type: 'sine', d: 0.08, g: 0.056, wet: 0.35 }, { hz: 1320, to: 560, type: 'sine', d: 0.1, g: 0.056, wet: 0.35 }]
  };
  /* and what the other one is made of. Dry wood and shells go with bone, cloth, straw and wax with what is soft */
  const STUFF = {
    flesh: [[{ f: 470, type: 'lowpass', d: 0.09, g: 0.26 }, { hz: 110, to: 48, d: 0.12, g: 0.18, wet: 0.1 }], [{ f: 420, type: 'lowpass', d: 0.1, g: 0.27 }, { hz: 98, to: 46, d: 0.13, g: 0.18, wet: 0.1 }], [{ f: 540, type: 'lowpass', d: 0.08, g: 0.25 }, { hz: 122, to: 52, d: 0.11, g: 0.18, wet: 0.1 }]],
    bone: [[{ hz: 720, to: 590, d: 0.045, g: 0.18, wet: 0.25 }, { hz: 1080, to: 880, d: 0.035, g: 0.12, late: 0.045, wet: 0.25 }], [{ hz: 820, to: 680, d: 0.04, g: 0.18, wet: 0.25 }, { hz: 640, to: 540, d: 0.04, g: 0.12, late: 0.055, wet: 0.25 }], [{ hz: 660, to: 560, d: 0.05, g: 0.18, wet: 0.25 }, { hz: 960, to: 800, d: 0.035, g: 0.12, late: 0.035, wet: 0.25 }]],
    stone: [[{ hz: 455, to: 430, type: 'square', lp: 2300, d: 0.15, g: 0.074, wet: 0.4 }, { f: 1450, q: 3, d: 0.05, g: 0.17, wet: 0 }], [{ hz: 505, to: 480, type: 'square', lp: 2100, d: 0.14, g: 0.074, wet: 0.4 }, { f: 1600, q: 3, d: 0.05, g: 0.17, wet: 0 }], [{ hz: 415, to: 395, type: 'square', lp: 2500, d: 0.16, g: 0.074, wet: 0.4 }, { f: 1300, q: 3, d: 0.055, g: 0.17, wet: 0 }]],
    soft: [[{ f: 500, to: 160, type: 'lowpass', a: 0.03, d: 0.16, g: 0.2, wet: 0.15 }, { hz: 165, to: 410, type: 'sine', a: 0.015, d: 0.1, g: 0.135, late: 0.03, wet: 0.1 }], [{ f: 450, to: 170, type: 'lowpass', a: 0.034, d: 0.17, g: 0.2, wet: 0.15 }, { hz: 180, to: 440, type: 'sine', a: 0.015, d: 0.09, g: 0.135, late: 0.04, wet: 0.1 }], [{ f: 550, to: 150, type: 'lowpass', a: 0.026, d: 0.15, g: 0.2, wet: 0.15 }, { hz: 150, to: 380, type: 'sine', a: 0.018, d: 0.11, g: 0.135, late: 0.025, wet: 0.1 }]]
  };
  const KIN = { undead: 'bone', beast: 'flesh', construct: 'stone', demon: 'flesh', heretic: 'flesh', aberration: 'soft' };
  /* those whose picture is made of something else than the rest of the family */
  const MADE = {
    flesh: 'shambler sexton drowned admiral stoker pesthouse_outpatient pesthouse_matron apiary_keeper saltmine_miner saltmine_foreman library_librarian petscorner_terrier petscorner_hamster cellars_abbot fleet_harbourmaster bakery_baker glasshouse_gardener nursery_nanny hotel_bellhop hotel_bather undersides_feet waitinglist_mason waitinglist_ticket drain_plumber luggage_hatbox luggage_porter the_knocker siren snowblind maw theatre_critic hotel_maid keeper_choir',
    bone: 'coffincrab fleet_crab petscorner_tortoise larderpede weaver toothmother orchard_familytree undersides_taproot hearse pipeorgan clockwork_grandfather theatre_understudy library_catalogue cellars_cask fleet_figurehead nursery_horse bottom_coffin orchard_ladder orchard_cousin luggage_trunk keeper_doorman keeper_surveyor clockwork_cuckoo',
    stone: 'icewight palequeen preserve turnipknight seraph hellknight saltmine_cart observatory_star',
    soft: 'shade library_scribe museum_mummy cellars_spirit bakery_flour theatre_horse orchard_scarefolk apiary_mellified hymnal apiary_effigy parish_scarecrow bakery_gingerbread glasshouse_peacock nursery_bear drain_umbrella luggage_parcel bloattoad pesthouse_leech library_bookworm museum_moth observatory_moth museum_bear undersides_worm bottom_worm voidpriest'
  };
  const made = {}; for (const k in MADE) for (const id of MADE[k].split(' ')) made[id] = k;
  const stuffOf = e => e && (made[e.id] || KIN[e.family]) || 'flesh';
  function landed(c, k, how, on) {
    const t = ac.currentTime + (FAR[how] || 0), m = take(STUFF[on] || STUFF.flesh); if (c) k *= 1.25; voice(take(EDGES[how] || EDGES.blunt), k, t); voice(m[0], k, t); voice(m[1], k, t);
    if (c) { noise({ at: t, f: 3400, d: 0.07, g: 0.16, q: 3 }); tone(r(620, 700), { at: t, to: 300, d: 0.12, g: 0.09, type: 'square', lp: 2400 }); }
  }
  /* how he is struck: the styles of js/gfx/attacks.js. plain is for what has no style: thorns, somebody who bursts, keepers' tricks, and heavy moves, which have a sound of their own */
  const HURTS = {
    plain: [[{ hz: 170, to: 70, d: 0.18, g: 0.24, type: 'sawtooth', lp: 900 }, { f: 500, type: 'lowpass', d: 0.14, g: 0.26, wet: 0.15 }]],
    bite: [[{ f: 1500, q: 2, d: 0.035, g: 0.42, wet: 0.1 }, { hz: 210, to: 95, d: 0.12, g: 0.24, late: 0.05, type: 'sawtooth', lp: 1300 }], [{ f: 1750, q: 2, d: 0.03, g: 0.42, wet: 0.1 }, { hz: 230, to: 105, d: 0.11, g: 0.24, late: 0.06, type: 'sawtooth', lp: 1200 }]],
    claw: [[{ f: 900, to: 2600, q: 1.1, a: 0.025, d: 0.13, g: 0.4, wet: 0.1 }, { hz: 165, to: 80, a: 0.03, d: 0.13, g: 0.17, type: 'sawtooth', lp: 800 }], [{ f: 1050, to: 2300, q: 1.2, a: 0.02, d: 0.15, g: 0.4, wet: 0.1 }, { hz: 178, to: 84, a: 0.03, d: 0.12, g: 0.17, type: 'sawtooth', lp: 800 }]],
    slam: [[{ hz: 88, to: 36, d: 0.26, g: 0.22, type: 'triangle', wet: 0.2 }, { f: 230, type: 'lowpass', d: 0.2, g: 0.28, wet: 0.2 }], [{ hz: 98, to: 38, d: 0.24, g: 0.22, type: 'triangle', wet: 0.2 }, { f: 270, type: 'lowpass', d: 0.18, g: 0.28, wet: 0.2 }]],
    spit: [[{ f: 860, to: 260, q: 0.8, a: 0.01, d: 0.2, g: 0.36, wet: 0.2 }, { hz: 230, to: 540, a: 0.02, d: 0.09, g: 0.13, type: 'sine' }], [{ f: 760, to: 290, q: 0.8, a: 0.012, d: 0.22, g: 0.36, wet: 0.2 }, { hz: 250, to: 500, a: 0.02, d: 0.1, g: 0.13, late: 0.03, type: 'sine' }]],
    spark: [[{ f: 2700, q: 1.4, d: 0.05, g: 0.34, wet: 0.2 }, { hz: 1250, to: 120, d: 0.13, g: 0.13, type: 'sawtooth', lp: 3000, wet: 0.2 }], [{ f: 2400, q: 1.4, d: 0.06, g: 0.34, wet: 0.2 }, { hz: 1050, to: 110, d: 0.15, g: 0.13, type: 'sawtooth', lp: 3000, wet: 0.2 }]],
    grasp: [[{ f: 330, to: 560, q: 4, a: 0.09, d: 0.17, g: 0.42, wet: 0.3 }, { hz: 125, to: 86, a: 0.07, d: 0.22, g: 0.18, type: 'sawtooth', lp: 480, wet: 0.2 }], [{ f: 390, to: 620, q: 4, a: 0.08, d: 0.19, g: 0.42, wet: 0.3 }, { hz: 138, to: 92, a: 0.06, d: 0.22, g: 0.18, type: 'sawtooth', lp: 480, wet: 0.2 }]]
  };
  /* how each of the six families comes to an end; the picture takes 0.85 seconds for it, 1.7 for somebody of note. Six voices, eleven for him */
  const ENDS = {      // big: how heavy. long: his picture takes the 1.7 seconds
    /* bones, one after the other and closer and closer */
    undead(t, big, long) { noise({ f: 1100, to: 260, type: 'lowpass', d: long ? 0.5 : 0.2, g: big ? 0.42 : 0.24, wet: 0.4 }); if (big) tone(88, { to: 38, d: 0.6, g: 0.24, wet: 0.2 }); let q = 0.03; for (let i = 0, n = big ? 9 : 5; i < n; i++) { tone(r(520, 1150), { at: t + q, to: r(420, 520), d: 0.045, g: (big ? 0.18 : 0.16) * (1 - 0.06 * i), wet: 0.3 }); q += (long ? 0.24 : 0.17) * Math.pow(0.8, i) * r(0.8, 1.2); } },
    /* it cracks, and the pieces come down */
    construct(t, big, long) { noise({ f: 1500, q: 1.4, d: 0.06, g: big ? 0.34 : 0.22, wet: 0.4 }); noise({ f: 520, to: 90, type: 'lowpass', a: 0.02, d: long ? 1 : 0.42, g: big ? 0.44 : 0.22, wet: 0.4 }); for (let i = 0, n = big ? 5 : 2; i < n; i++) { const q = t + 0.1 + i * (long ? 0.21 : big ? 0.11 : 0.17) + r(0, 0.05); tone(r(120, 170), { at: q, to: 52, d: 0.11, g: big ? 0.3 : 0.14, wet: 0.2 }); if (i < 4) noise({ at: q, f: r(700, 1100), q: 1.6, d: 0.05, g: big ? 0.32 : 0.15, wet: 0.3 }); } },
    /* a last breath, and then the weight of it */
    beast(t, big, long) { const q = t + (long ? 0.78 : 0.38), l = long ? 2.2 : 1; tone(r(180, 200), { to: 66, a: 0.02, d: 0.22 * l, g: big ? 0.28 : 0.12, type: 'sawtooth', lp: 620, wet: 0.3 }); noise({ f: 680, to: 360, q: 1, a: 0.04, d: 0.18 * l, g: big ? 0.26 : 0.16, wet: 0.3 }); tone(88, { at: q, to: 38, d: 0.16 * l, g: big ? 0.34 : 0.14, wet: 0.2 }); noise({ at: q, f: 300, type: 'lowpass', d: 0.14 * l, g: big ? 0.56 : 0.23, wet: 0.3 }); if (big) tone(70, { at: q + (long ? 0.4 : 0.2), to: 36, d: 0.2, g: 0.16, wet: 0.3 }); },
    /* up in a hiss, with something in it that crackles */
    demon(t, big, long) { noise({ f: 700, to: 2300, q: 0.7, a: 0.04, d: long ? 1.3 : 0.55, g: big ? 0.36 : 0.2, wet: 0.4 }); tone(118, { to: 46, d: long ? 0.6 : 0.24, g: big ? 0.24 : 0.12, wet: 0.2 }); for (let i = 0, n = big ? 9 : 4; i < n; i++) noise({ at: t + 0.08 + i * (big && !long ? 0.07 : 0.13) + r(0, 0.08), f: r(1500, 2900), q: 4, d: 0.022, g: big ? 0.36 : 0.24, wet: 0.2 }); },
    /* a robe with nobody in it any more */
    heretic(t, big, long) { const l = long ? 2 : 1; noise({ f: 1500, to: 520, q: 0.8, a: 0.06, d: 0.2 * l, g: big ? 0.36 : 0.19, wet: 0.3 }); noise({ at: t + 0.2 * l, f: 900, to: 300, q: 0.8, a: 0.07, d: 0.24 * l, g: big ? 0.4 : 0.2, wet: 0.3 }); tone(r(300, 330), { to: 196, a: 0.06, d: 0.4 * l, g: big ? 0.09 : 0.05, type: 'sine', wet: 0.6 }); noise({ at: t + 0.5 * l, f: 260, type: 'lowpass', d: 0.1 * l, g: big ? 0.4 : 0.24, wet: 0.2 }); if (big) tone(88, { at: t + 0.5 * l, to: 40, d: 0.4, g: 0.24, wet: 0.2 }); },
    /* it lets go of its shape, and bubbles while it does */
    aberration(t, big, long) { noise({ f: 760, to: 130, type: 'lowpass', a: 0.05, d: long ? 1.1 : 0.45, g: big ? 0.38 : 0.27, wet: 0.3 }); if (big) tone(92, { to: 38, d: long ? 0.7 : 0.4, g: 0.22, wet: 0.2 }); for (let i = 0, n = big ? 8 : 4; i < n; i++) { const f = r(230, 300) * Math.pow(0.88, i); tone(f, { at: t + 0.05 + i * (big && !long ? 0.07 : 0.13) + r(0, 0.04), to: f * 1.9, a: 0.015, d: 0.07, g: big ? 0.14 : 0.1, type: 'sine', wet: 0.3 }); } },
    /* killed by frost: he stands there white, and then he is in splinters (js/gfx/endings.js). Bones and stone keep their own end */
    splinters(t, big, long) { const q = t + (long ? 0.66 : 0.33); noise({ f: 900, to: 2100, q: 1, a: 0.1, d: long ? 0.5 : 0.22, g: big ? 0.26 : 0.15, wet: 0.3 }); noise({ at: q, f: 1700, q: 1, d: 0.09, g: big ? 0.5 : 0.3, wet: 0.4 }); if (big) tone(88, { at: q, to: 38, d: 0.5, g: 0.24, wet: 0.2 }); for (let i = 0, n = big ? 8 : 4; i < n; i++) tone(r(1500, 2700), { at: q + 0.02 + i * 0.05 + r(0, 0.03), d: 0.05, g: big ? 0.12 : 0.09, type: 'sine', wet: 0.5 }); }
  };
  /* what he walks on. As soft as ever, only different: heel and scrape */
  const GROUND = {
    stone: [{ f: 410, q: 0.7, a: 0.004, d: 0.075, g: 0.19, wet: 0.25 }, { f: 1600, q: 1, a: 0.012, d: 0.05, g: 0.05, wet: 0.2 }],
    wood: [{ hz: 165, to: 128, a: 0.003, d: 0.07, g: 0.04, wet: 0.2 }, { f: 940, q: 2.6, a: 0.003, d: 0.035, g: 0.24, wet: 0.2 }],
    earth: [{ f: 230, type: 'lowpass', a: 0.01, d: 0.1, g: 0.25, wet: 0.1 }, { f: 620, q: 0.7, a: 0.03, d: 0.07, g: 0.09, wet: 0.1 }],
    wet: [{ f: 460, to: 900, q: 1.2, a: 0.01, d: 0.08, g: 0.2, wet: 0.3 }, { f: 1500, to: 2500, q: 1.6, a: 0.03, d: 0.09, g: 0.08, late: 0.03, wet: 0.35 }],
    snow: [{ f: 1000, to: 1500, q: 1.6, a: 0.02, d: 0.08, g: 0.17, wet: 0.1 }, { f: 2300, q: 1.8, a: 0.01, d: 0.05, g: 0.09, late: 0.05, wet: 0.1 }]
  };
  /* what the floor of a place is painted as (js/gfx/textures*.js, areas-*.js); every other one is stone. Carpet and quilts go with earth, salt with snow */
  const UNDER = {}; for (const [k, l] of [['earth', 'pottersfield apiary petscorner fleet nursery hotel undersides orchard bottom'], ['wood', 'theatre library'], ['wet', 'cisterns hollow drain'], ['snow', 'rimevault saltmine']]) for (const id of l.split(' ')) UNDER[id] = k;
  /* the first quarter of a second of a box, by what it is made of */
  const LIDS = {
    wood() { noise({ f: 300, d: 0.25, g: 0.25, type: 'lowpass' }); },
    metal(t) { tone(r(400, 440), { to: 300, d: 0.24, g: 0.07, type: 'square', lp: 1900, wet: 0.4 }); noise({ f: 2300, to: 1500, q: 4, a: 0.02, d: 0.16, g: 0.2, wet: 0.3 }); noise({ at: t + 0.03, f: 260, d: 0.2, g: 0.18, type: 'lowpass' }); },
    cloth(t) { for (const q of [0, 0.07]) noise({ at: t + q, f: 2600, q: 3, d: 0.03, g: 0.18 }); noise({ at: t + 0.04, f: 900, to: 1700, q: 0.8, a: 0.03, d: 0.18, g: 0.16 }); },
    ice(t) { noise({ f: 2800, d: 0.05, g: 0.2, q: 2, wet: 0.4 }); for (let i = 0; i < 4; i++) tone(r(1500, 2900), { at: t + 0.02 + i * 0.035, d: 0.14, g: 0.035, type: 'sine', wet: 0.6 }); noise({ at: t + 0.05, f: 380, d: 0.18, g: 0.18, type: 'lowpass' }); }
  };
  /* what went off under his feet. As long and as loud as the spikes */
  const TRAPS = {
    spikes() { noise({ f: 3800, d: 0.08, g: 0.3, q: 4 }); tone(1200, { to: 200, d: 0.15, g: 0.12, type: 'square', lp: 3000 }); },
    clang(t) { noise({ f: 1100, d: 0.05, g: 0.3, q: 1.4 }); tone(r(330, 360), { to: 210, d: 0.12, g: 0.17, wet: 0.2 }); tone(r(690, 730), { d: 0.1, g: 0.06, type: 'square', lp: 2200 }); tone(196, { at: t + 0.13, to: 140, d: 0.08, g: 0.08 }); },
    splash(t) { tone(r(520, 560), { to: 380, d: 0.16, g: 0.09, type: 'square', lp: 1800, wet: 0.3 }); noise({ at: t + 0.04, f: 2400, to: 700, q: 0.7, a: 0.01, d: 0.3, g: 0.28, wet: 0.3 }); for (let i = 0; i < 3; i++) tone(r(500, 900), { at: t + 0.2 + i * 0.06, to: r(900, 1300), d: 0.05, g: 0.05, type: 'sine' }); },
    hiss() { noise({ f: 2600, to: 3600, q: 0.8, a: 0.02, d: 0.36, g: 0.26, wet: 0.2 }); noise({ f: 600, to: 300, q: 0.8, a: 0.03, d: 0.24, g: 0.16 }); },
    crack(t) { noise({ f: 3000, d: 0.05, g: 0.3, q: 2.4, wet: 0.3 }); tone(1500, { to: 420, d: 0.08, g: 0.09, type: 'square', lp: 3400 }); for (let i = 0; i < 4; i++) tone(r(1700, 3100), { at: t + 0.05 + i * 0.035, d: 0.13, g: 0.035, type: 'sine', wet: 0.5 }); },
    zap(t) { for (const q of [0, 0.06, 0.1, 0.17]) { noise({ at: t + q, f: r(2200, 3000), q: 1.2, d: 0.035, g: 0.24 }); tone(r(900, 1500), { at: t + q, to: 120, d: 0.05, g: 0.08, type: 'sawtooth', lp: 3000 }); } tone(100, { a: 0.02, d: 0.22, g: 0.1, type: 'sawtooth', lp: 900 }); },
    pin(t) { tone(2100, { to: 1500, d: 0.07, g: 0.09, type: 'sine', wet: 0.3 }); noise({ f: 2900, d: 0.04, g: 0.22, q: 3 }); for (let i = 0; i < 5; i++) tone(260 + (i % 2) * 70, { at: t + 0.05 + i * 0.045, d: 0.05, g: 0.1 - i * 0.014, type: 'triangle' }); },
    breath() { noise({ f: 420, to: 900, q: 1.6, a: 0.09, d: 0.34, g: 0.34, wet: 0.5 }); tone(174, { to: 92, a: 0.05, d: 0.36, g: 0.12, type: 'sawtooth', lp: 520, wet: 0.6 }); }
  };
  /* bosses. A wind-up and a breath go to `swell`, so that cut() can stop them when they come to nothing; it swells to the end, and the blow answers it */
  const WIND = 1.6, clock = () => Math.max(1, MD.App && MD.App.pace ? MD.App.pace() : prefs().speed || 1) /* the speed of this moment, floor and all */, pace = () => Math.min(5, clock()) /* for sounds with a shape: shorter than that they are a click */, cut = () => { if (ac) swell.gain.setTargetAtTime(0, ac.currentTime, 0.02); };
  const AIR = { phys: [420, 900, 1], fire: [300, 1300, 1], frost: [2200, 3000, 0.5], storm: [1900, 700, 0.6], venom: [650, 420, 1], shadow: [500, 170, 1] };      // what his breath is made of: from, to, how much of it
  const WINDS = {
    slam(t, w) { tone(52, { to: 104, a: w * 0.9, d: w * 0.12, g: 0.2, type: 'sawtooth', lp: 420, out: swell, wet: 0 }); noise({ f: 180, to: 520, a: w * 0.9, d: w * 0.12, g: 0.2, q: 1, out: swell, wet: 0 }); },
    sweep(t, w) { noise({ f: 260, to: 980, a: w * 0.9, d: w * 0.12, g: 0.34, q: 1.6, out: swell, wet: 0 }); tone(110, { to: 82, a: w * 0.7, d: w * 0.3, g: 0.13, type: 'sawtooth', lp: 500, out: swell, wet: 0 }); },
    volley(t, w) { tone(65, { to: 98, a: w * 0.9, d: w * 0.12, g: 0.12, type: 'sawtooth', lp: 420, out: swell, wet: 0 }); for (let i = 0; i < 3; i++) { noise({ at: t + w * (0.12 + i * 0.27), f: 1500 + i * 350, q: 3, d: 0.06, g: 0.26, out: swell, wet: 0 }); tone(196 + i * 49, { at: t + w * (0.12 + i * 0.27), d: 0.1, g: 0.08, type: 'square', lp: 1100, out: swell, wet: 0 }); } },
    breath(t, w, air) { noise({ f: air[1] * 0.6, to: air[0] * 1.6, a: w * 0.92, d: w * 0.1, g: 0.3 * air[2], q: 1.4, out: swell, wet: 0 }); tone(73, { to: 131, a: w * 0.9, d: w * 0.12, g: 0.11, type: 'sawtooth', lp: 480, out: swell, wet: 0 }); },
    grab(t, w) { for (const q of [0, 0.5]) noise({ at: t + w * q, f: 620 + q * 240, to: 980 + q * 400, q: 8, a: w * 0.3, d: w * 0.18, g: 0.55, out: swell, wet: 0 }); tone(123, { to: 78, a: w * 0.8, d: w * 0.2, g: 0.13, type: 'triangle', out: swell, wet: 0 }); },
    call(t, w) { for (const [q, f] of [[0, 147], [0.42, 208]]) for (const k of [-6, 6]) tone(f, { at: t + w * q, a: w * 0.12, h: w * 0.12, d: w * 0.3, g: 0.08, type: 'sawtooth', lp: 900, det: k, out: swell, wet: 0 }); }
  };
  const BLOWS = {
    slam(t) { tone(92, { to: 27, d: 0.6, g: 0.26, type: 'sine', wet: 0.4 }); noise({ f: 760, to: 95, type: 'lowpass', d: 0.5, g: 0.34, wet: 0.5 }); for (let i = 0; i < 4; i++) tone(r(200, 560), { at: t + 0.09 + i * 0.07 + r(0, 0.03), type: 'square', d: 0.04, g: 0.035, lp: 1800, wet: 0.4 }); },
    sweep(t) { noise({ f: 420, to: 1900, a: 0.05, d: 0.26, g: 0.4, q: 1, wet: 0.25 }); tone(118, { at: t + 0.1, to: 46, d: 0.24, g: 0.22, wet: 0.2 }); noise({ at: t + 0.12, f: 900, d: 0.07, g: 0.2, q: 0.8, wet: 0.2 }); },
    volley(t, air, n) { for (let i = 0; i < n; i++) { const at = t + i * 0.25 / Math.min(5, pace()); tone(168, { at, to: 62, d: 0.1, g: 0.2 }); noise({ at, f: r(1000, 1400), q: 0.9, d: 0.06, g: 0.3, wet: 0.2 }); } },
    breath(t, air) { const d = 2 / pace(); swell.gain.cancelScheduledValues(t); swell.gain.setValueAtTime(1, t); noise({ f: air[0], to: air[1], a: 0.06, d, g: 0.36 * air[2], q: 0.8, out: swell, wet: 0.1 }); noise({ f: air[0] * 0.5, type: 'lowpass', a: 0.1, d: d * 0.8, g: 0.16, out: swell, wet: 0.05 }); tone(82, { to: 49, a: 0.05, d: d * 0.7, g: 0.13, type: 'sawtooth', lp: 380, out: swell, wet: 0.05 }); },
    grab(t) { const d = 0.8 / pace(); noise({ f: 1100, d: 0.05, g: 0.3, q: 1 }); tone(132, { to: 60, d: 0.16, g: 0.24 }); tone(98, { at: t + 0.06, to: 87, a: 0.05, h: d * 0.6, d: d * 0.4, g: 0.12, type: 'sawtooth', lp: 420, wet: 0.2 }); noise({ at: t + 0.1, f: 380, to: 620, q: 9, a: d * 0.5, d: d * 0.4, g: 0.26, wet: 0.3 }); },
    call(t) { for (let i = 0; i < 5; i++) noise({ at: t + i * 0.08 + r(0, 0.03), f: r(320, 800), to: 200, type: 'lowpass', d: 0.13, g: 0.42, wet: 0.4 }); [208, 196].forEach((f, i) => tone(f, { at: t + 0.16 + i * 0.16, a: 0.03, d: 0.35, g: 0.11, type: 'sawtooth', lp: 800, wet: 0.7 })); }
  };
  const TURNS = {
    flame() { noise({ f: 320, to: 1500, a: 0.08, d: 0.8, g: 0.28, q: 0.6, wet: 0.4 }); },
    pale(t) { [740, 698, 622].forEach((f, i) => tone(f, { at: t + 0.1 + i * 0.16, a: 0.06, d: 0.7, g: 0.045, type: 'sine', wet: 0.9 })); },
    crack(t) { for (const q of [0.05, 0.17, 0.23, 0.42]) { noise({ at: t + q, f: r(1700, 2600), q: 2, d: 0.05, g: 0.24, wet: 0.4 }); tone(r(240, 420), { at: t + q, to: 120, d: 0.06, g: 0.07, type: 'square', lp: 1600 }); } },
    smoke() { noise({ f: 900, to: 260, a: 0.25, d: 0.9, g: 0.3, q: 0.7, wet: 0.6 }); },
    swarm(t) { for (let i = 0; i < 4; i++) tone(r(170, 250), { at: t + i * 0.09, to: r(210, 300), a: 0.1, h: 0.2, d: 0.4, g: 0.05, type: 'sawtooth', lp: 1500, det: r(-30, 30), wet: 0.4 }); },
    blood(t) { for (const q of [0.05, 0.3, 0.42]) tone(r(210, 260), { at: t + q, to: 95, d: 0.13, g: 0.12, type: 'sine', wet: 0.4 }); noise({ f: 520, to: 180, type: 'lowpass', a: 0.03, d: 0.5, g: 0.28, wet: 0.3 }); }
  };
  const VOICES = { undead: [98, 620, 'sawtooth'], beast: [74, 600, 'sawtooth'], construct: [110, 760, 'square', 0.55], demon: [62, 560, 'sawtooth'], aberration: [185, 900, 'triangle'], heretic: [165, 820, 'sawtooth'] };      // pitch, how open the mouth is, how loud
  /* knuckles on wood, from the other side */
  function rap(at, g, out, deep) { tone(deep ? 118 : 150, { at, to: deep ? 58 : 84, d: 0.15, g: 0.42 * g, type: 'triangle', wet: 0.55, out }); tone(deep ? 236 : 308, { at, to: 190, d: 0.05, g: 0.16 * g, type: 'square', lp: 1000, wet: 0.5, out }); noise({ at, f: 420, type: 'lowpass', d: 0.07, g: 0.45 * g, wet: 0.5, out }); }
  const MAX_VOICES = 44;
  /* the more there was to hear in the last second, the softer the next one is: room = how much of that it takes before it gives way, w = what it counts itself */
  const sound = (room, w, n, ms, a) => {
    if (!ac || ac.state !== 'running' || document.hidden || !FX[n] || !prefs().sound || voices > MAX_VOICES || !gate(n, ms)) return;
    const t = ac.currentTime; load *= Math.exp((loadAt - t) / 0.6); loadAt = t; vel = 1 / Math.sqrt(1 + load / room); load += w; try { FX[n](...a); } catch (e) { /* audio must never break play */ } finally { vel = 1; }
  };
  const play = (n, ms, ...a) => sound(12, 1, n, ms, a);

  /* the patter of a fight: at 5x speed the same sounds come half as often as they otherwise would, not five times as often */
  const busy = (n, ms, ...a) => sound(5, 1, n, ms * (1 + 0.35 * ((MD.run ? clock() : 1) - 1)), a);
  /* his feet: the picture knows when one comes down; without a picture the sim counts them */
  const tread = seen => { if (!ac) return; if (seen) footAt = ac.currentTime; else if (ac.currentTime - footAt < 1) return; const b = mode !== 'camp' && MD.DATA.biomes && MD.DATA.biomes[biome]; busy('step', 140, UNDER[b && b.id]); };

  /* what must be heard even in the thick of it */
  const must = (n, ms, ...a) => { const v = voices; voices = Math.max(0, v - 26); const w = voices; try { sound(5, 4, n, ms, a); } finally { voices += v - w; } };
  const landing = () => (MD.run && MD.run.deep && MD.run.deep.landing) || null;

  const B = MD.bus;
  const ask = (what, prop) => (MD.Things && MD.Things[what] ? MD.Things[what](prop) : '');      // js/things.js knows what it is made of
  const share = (who, dmg) => MD.clamp((dmg || 0) / (who && who.maxHp || 1e300), 0, 1);      // how much of him that was
  /* as js/gfx/attacks.js shows it: only for a blow he struck himself just now, not for thorns or for one that bursts */
  const styleOf = e => (e && e.lastAtk === MD.run.time && MD.Attacks && MD.Attacks.styleOf ? MD.Attacks.styleOf(e.id, e.family, e.type) : '');
  const tool = () => { const M = MD.Meta, w = M && M.equipped && M.equipped('weapon'), v = !w && MD.DATA.vocations && M && M.save && MD.DATA.vocations[M.save.voc]; return TOOLS[w ? w.type : v && v.weapon] || 'blunt'; };      // empty hands: the picture shows the tool of his trade
  const struck = { uid: null, type: '' }, endOf = e => (e && struck.uid === e.uid && struck.type === 'frost' && !/^(undead|construct)$/.test(e.family) ? 'splinters' : e && e.family);      // as MD.Endings.kindOf shows it
  B.on('hit', e => {
    if (!ac) return; if (e.uid !== 'hero' && !e.dodged) { struck.uid = e.uid; struck.type = e.type; } const run = MD.run, who = u => run && run.enemies.find(q => q.uid === u);
    if (e.uid === 'hero') { if (e.dodged) busy('whoosh', 90); else if (e.blocked) busy('clang', 70); else if (e.src !== 'dot') busy('hurt', 160, MD.clamp(0.55 + 3 * share(run && run.hero, e.dmg), 0.6, 1.3), e.heavy || e.src !== 'enemy' ? '' : styleOf(who(e.from))); }
    else if (e.src === 'hero') { const how = tool(); if (e.dodged) return busy('swing', 80, true, how); const v = who(e.uid); busy('swing', 80, false, how); busy('thud', e.crit ? 45 : 70, e.crit, 0.7 + 0.6 * Math.sqrt(share(v, e.dmg)), how, stuffOf(v)); }
  });
  B.on('kill', d => { const l = landing(); if (l && l.last && MD.run.enemies.some(e => e.id === l.who && (e.dead || e === d.e))) return; const big = d.e && (d.e.boss || d.e.champion); if (big) cut(); if (!d.e || !d.e.leaves) busy('die', 60, big, endOf(d.e), !!(big && !d.e.boss)); if (big && !l) must('fell', 1500); down(d.e); });      // at the very bottom nobody makes a noise about it
  B.on('cast', d => { const a = MD.Learned && MD.Learned.look(d.ability) || MD.DATA.abilities && MD.DATA.abilities[d.ability]; if (!a) return; busy(a.kind === 'buff' || a.kind === 'heal' || a.kind === 'summon' ? 'buff' : FX[a.dtype] ? a.dtype : 'phys', 90); });
  B.on('gold', () => busy('coin', 110)); B.on('marrow', () => busy('marrow', 90));
  B.on('item', d => play('drop', 60, d.item ? d.item.rarity : 0));
  B.on('chest', d => play('chest', 200, ask('stuff', d.prop))); B.on('secret', () => play('scrape', 200)); B.on('sight', d => { if (d.what === 'locked') play('rattle', 300); else if (d.what === 'asleep') play('latch', 300); }); B.on('levelup', () => { if (mode !== 'hush') play('level', 400); }); B.on('shrine', () => play('shrine', 400));
  B.on('trap', d => play(d.dodged ? 'whoosh' : 'trap', 200, ask('voice', d.prop))); B.on('step', () => tread(false));
  B.on('floor', d => { const l = landing(); mode = l ? l.last ? 'last' : 'keeper' : d.boss ? 'boss' : 'delve'; biome = d.biome; still(1); leave(true); const small = seen === d.biome; seen = d.biome; play(d.boss ? 'toll' : 'bell', small && !d.boss ? 2500 * Math.max(1, clock() / 5) : 900, small); });
  B.on('encounter', d => { blows.met = true; if (d.boss && !landing()) { must('foe', 1500); stand(d.uids); } }); B.on('unlock', () => play('deed', 600)); B.on('guard', () => busy('clang', 200)); B.on('sunrise', () => must('snuff', 500)); B.on('exhibit', d => play(d.set ? 'deed' : 'equip', 300));
  B.on('errand', d => { if (d.what === 'given') setTimeout(() => must('errand', 300), 900); else must(d.what === 'done' ? 'settled' : 'crossed', 300); });
  B.on('death', () => { cut(); leave(); play('toll', 900); mode = 'camp'; still(1); }); B.on('left', () => { leave(); if (MD.run && (MD.run.turned || MD.run.won)) return hushed(); mode = 'camp'; still(1); });
  const hushed = () => { mode = 'hush'; still(0); };
  B.on('landing', d => { if (d.barred) { must('page', 300); still(0.35); } else must('keeper', 300); }); B.on('turned', () => { must('latch', 300); hushed(); });
  B.on('keeper', d => { must(d.act, 150, d.n || 1); }); B.on('knock', d => must('knock', 120, d.n || 1));
  B.on('phase', d => { if (d.n === 2) must('rise', 300); else if (d.n === 3) { must('snuff', 300); still(0.7); } });
  B.on('bolt', d => { const l = landing(); if (l && l.last) { hushed(); must('giveway', 300); } else { must('boltback', 300); mode = 'delve'; } });
  B.on('bossmove', d => { const sp = pace(); if (d.phase === 'wind') return must('wind', 200, d.shape, d.type); cut(); if (d.phase === 'broken') must('broken', 200); else must('blow', d.shape === 'volley' ? 40 : d.shape === 'breath' ? 1800 / sp : 200, d.shape, d.type, d.hits); });
  B.on('bosshalf', d => { must('half', 600, d.turn && d.turn.id || d.turn); if (foe && (d.uid == null || foe.uids.includes(d.uid))) foe.half = true; });
  B.on('bosssay', d => { const e = MD.run && MD.run.enemies && MD.run.enemies.find(q => q.uid === d.uid); setTimeout(() => { if (!e || !e.dead) must('say', 700, e && e.family, d.text); }, 650); });      // first he stands up, then he speaks
  const TRADE = { gravedigger: 'scrape', hedgeknight: 'equip', cutpurse: 'rattle', ashwitch: 'fire', bonecaller: 'latch', flagellant: 'hurt', lamplighter: 'shrine', tollkeeper: 'stamp', pallbearer: 'latch', embalmer: 'gulp', resurrectionist: 'stamp', understudy: 'whoosh' }; B.on('trade', d => { if (mode !== 'hush') play(d.spent && d.id === 'hedgeknight' ? 'clang' : TRADE[d.id], 200); });      // js/trades.js
  B.on('company', d => { if (d.sound && mode !== 'hush') play(d.sound, 200); });      // js/company-a.js
  const TRICK = { swap: 'whoosh', borrow: 'theft', behind: 'whoosh', share: 'rattle', copy: 'stamp', late: 'latch', up: 'mend', hide: 'theft', count: 'stamp', heir: 'counter' }; B.on('trick', d => { if (mode !== 'hush') play(TRICK[d.id], 250); });      // js/tricks.js
  B.on('theft', () => play('theft', 250)); B.on('mend', () => busy('mend', 500)); B.on('rage', () => busy('rage', 500));
  B.on('finish', d => { const l = d.summary && d.summary.firsts; if (l && l.some(f => f && f.kind === 'find')) setTimeout(() => must('first', 500), 1100); });
  B.on('claimed', () => play('stamp', 200)); B.on('owner', () => play('counter', 300)); B.on('revive', () => play('shrine', 300)); B.on('undying', () => play('spared', 300));
  B.on('draft', () => { if (mode === 'hush') return; const q = MD.run && MD.run.draft; play(q && q.n > 1 ? 'deal' : 'hand', 300); }); B.on('boon', d => play(d.by === 'habit' || d.by === 'clock' ? 'habit' : 'buy', 80)); B.on('picked', d => play(d.by === 'clock' ? 'habit' : 'buy', 80)); B.on('flask', () => play('gulp', 200));
  B.on('deed', () => play('deed', 600)); B.on('discipline', d => { if (d.mark) play('deed', 600); });
  B.on('change', d => { if (d && d.what === 'tree' && typeof d.rest === 'boolean') play(d.rest ? 'rest' : 'wake', 60); else if (d && (d.what === 'tree' || d.what === 'rites')) play('buy', 60);
    if (d && /prefs|import|wipe/.test(d.what)) setTimeout(apply, 0); });

  /* music. Every place has a hand (what its tune is played on), a habit (what goes on underneath) and two short tunes of its own. A piece is a
     row of parts: A the tune, B the other one, C the tune alone, R a rest. No bar that was heard in the last four minutes is played again. */
  const SCALES = { minor: [0, 2, 3, 5, 7, 8, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], locrian: [0, 1, 3, 5, 6, 8, 10], harmonic: [0, 2, 3, 5, 7, 8, 11], lydian: [0, 2, 4, 6, 7, 9, 11], major: [0, 2, 4, 5, 7, 9, 11], pentatonic: [0, 3, 5, 7, 10], whole: [0, 2, 4, 6, 8, 10] };
  const NOTE = { c: 0, 'c#': 1, db: 1, d: 2, 'd#': 3, eb: 3, e: 4, f: 5, 'f#': 6, gb: 6, g: 7, 'g#': 8, ab: 8, a: 9, 'a#': 10, bb: 10, b: 11 };
  function tune() {
    const m = (mode !== 'camp' && MD.DATA.biomes && MD.DATA.biomes[biome] && MD.DATA.biomes[biome].music) || { root: 45, scale: 'dorian', tempo: 52 };
    let n = m.root; if (typeof n === 'string') { const x = /^([a-g][#b]?)(\d)?/i.exec(n); n = x ? NOTE[x[1].toLowerCase()] + 12 * ((x[2] ? +x[2] : 2) + 1) : 45; }
    if (n > 200) n = Math.round(69 + 12 * Math.log2(n / 440)); if (n < 12) n += 36; while (n > 52) n -= 12; while (n < 33) n += 12;
    const s = Array.isArray(m.scale) ? m.scale : SCALES[m.scale] || SCALES.minor;
    return { root: n, scale: s, beat: 60 / MD.clamp(m.tempo || 60, 40, 130) };
  }
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  const pick = a => a[Math.floor(Math.random() * a.length)], some = p => Math.random() < p;
  /* the instruments: one or more voices each, [share of the pitch, options] */
  const HANDS = {
    string: { v: [[1, { type: 'triangle', d: 1.5, g: 0.05, lp: 2200 }]] },
    glass: { up: 12, v: [[1, { type: 'sine', a: 0.01, d: 2.4, g: 0.045 }], [2.76, { type: 'sine', d: 0.8, g: 0.006 }]] },
    bow: { v: [[1, { type: 'sawtooth', a: 0.18, h: 0.35, d: 1.1, g: 0.045, lp: 950 }]] },
    wood: { v: [[1, { type: 'square', d: 0.3, g: 0.042, lp: 900 }], [2, { type: 'sine', d: 0.09, g: 0.02 }]] },
    box: { up: 12, v: [[1, { type: 'triangle', d: 0.9, g: 0.04, lp: 5200 }], [3, { type: 'sine', d: 0.25, g: 0.006 }]] },
    reed: { v: [[1, { type: 'square', a: 0.07, h: 0.25, d: 0.5, g: 0.036, lp: 760 }]] },
    bell: { v: [[1, { type: 'sine', d: 2.6, g: 0.05 }], [2.4, { type: 'sine', d: 1.2, g: 0.014 }], [5.2, { type: 'sine', d: 0.4, g: 0.004 }]] },
    choir: { v: [[1, { type: 'sawtooth', a: 0.45, h: 0.4, d: 1.2, g: 0.03, lp: 640, det: -7 }], [1, { type: 'sawtooth', a: 0.55, h: 0.3, d: 1.2, g: 0.03, lp: 640, det: 8 }]] },
    horn: { v: [[1, { type: 'triangle', a: 0.09, h: 0.3, d: 0.9, g: 0.055, lp: 820 }]] }
  };
  const PLACES = {
    camp: 'string wind', pottersfield: 'string sigh', rootcellar: 'wood creep', cisterns: 'glass drip', kilns: 'horn hammer', rimevault: 'glass shimmer', reliquary: 'choir chant', hollow: 'reed throb', blackcourt: 'horn march',
    pesthouse: 'reed creep', apiary: 'reed hum', saltmine: 'string creak', clockwork: 'box tick', theatre: 'string waltz', library: 'bow drip', parish: 'string chime', museum: 'box round', petscorner: 'box waltz', cellars: 'reed sway',
    fleet: 'horn creak', bakery: 'wood waltz', observatory: 'glass round', glasshouse: 'string shimmer', nursery: 'box rock', hotel: 'reed walk', undersides: 'horn throb', waitinglist: 'wood tick', orchard: 'bell round', drain: 'bow round', bottom: 'bow wind', luggage: 'bell walk'
  };
  const WAYS = [[0, 0, 5, 3, 0, 4, 1, 0], [0, 3, 0, 5, 4, 0, 1, 0], [0, 5, 3, 0, 0, 1, 4, 0], [0, 0, 4, 4, 5, 3, 1, 0], [0, 4, 5, 3, 0, 5, 4, 4], [0, 1, 0, 3, 4, 3, 1, 0], [3, 3, 0, 0, 5, 4, 1, 1]];
  const FORMS = ['AABRACR', 'ABRCABR', 'ARABCAR', 'AABCRBR'], LONG = { A: 8, B: 8, C: 6, R: 4 }, TIMES = [[0, 1.5, 2, 3], [0, 1, 2.5], [0, 0.5, 2, 3.5], [0, 2, 3], [0.5, 1, 2, 2.5], [0, 1, 1.5, 3], [0, 1, 2, 3], [0, 0.5, 1, 3]];
  /* what goes on underneath. x(beat, semitones over the root or null, options) */
  const HABITS = {
    wind() {},
    sigh(p, x, c) { if (p.i % 2) for (const [q, d] of [[2, 4], [3, 3]]) x(q, p.deg(c + d) + 12, { type: 'sawtooth', a: 0.25, h: 0.1, d: 0.7, g: 0.026, lp: 800, wet: 0.7 }); },
    creep(p, x) { for (let q = r(0, 1); q < 4; q += r(0.4, 1.3)) x(q, null, { f: r(500, 1100), q: 5, d: 0.04, g: 0.05, wet: 0.5 }); },
    drip(p, x, c) { for (let n = pick([1, 1, 2, 3]); n--;) { const f = pick([33, 36, 38, 41, 43]) + p.deg(c) - p.t.root; x(Math.floor(r(0, 8)) / 2 + r(0, 0.2), p.t.root + f, { type: 'sine', to: 0.8, d: 0.1, g: 0.022, wet: 0.95 }); } },
    hammer(p, x) { for (const q of pick([[0, 2], [0, 2, 3], [0, 1.5, 2]])) { x(q, null, { f: q ? 1500 : 1150, q: 7, d: 0.1, g: 0.09, wet: 0.7 }); x(q, p.t.root + 24, { type: 'square', d: 0.12, g: 0.009, lp: 1500, wet: 0.7 }); } },
    shimmer(p, x, c) { let d = pick([0, 2, 4]), q = Math.floor(r(0, 4)) / 2; for (let n = pick([0, 3, 4, 5]); n--; q += 0.5) x(q, p.deg(c + d + 2 * n) + 24, { type: 'sine', a: 0.03, d: 0.9, g: 0.014, wet: 0.95 }); },
    chant(p, x, c) { for (const d of [0, 4, pick([2, 7, 9])]) x(0, p.deg(c + d) + 12, { type: 'sawtooth', a: 0.9, h: 0.6, d: 1.4, g: 0.018, lp: 700, wet: 0.8, det: r(-8, 8) }); },
    throb(p, x, c) { for (let q = 0; q < 4; q += 0.5) x(q, p.deg(c), { type: 'triangle', a: 0.03, d: 0.22, g: q % 2 ? 0.03 : 0.045, lp: 600, wet: 0.15 }); },
    march(p, x, c) { for (const [q, d] of [[0, 0], [2, 4], [3.5, pick([4, 3, 1])]]) x(q, p.deg(c + d), { type: 'triangle', d: 0.45, g: 0.055, lp: 700, wet: 0.35 }); x(2, null, { f: 700, q: 0.8, d: 0.07, g: 0.03, wet: 0.5 }); },
    hum(p, x, c) { for (let q = 0; q < 4; q += 1) x(q, p.deg(c + (q % 2 ? 4 : 0)) + 12, { type: 'sawtooth', a: 0.25, h: 0.1, d: 0.4, g: 0.02, lp: 560, wet: 0.3, det: r(-14, 14) }); },
    creak(p, x) { if (some(0.55)) x(r(0, 2.5), null, { f: r(320, 520), to: r(560, 900), q: 14, a: 0.3, d: 0.5, g: 0.11, wet: 0.7 }); },
    tick(p, x) { for (let q = 0; q < 4; q++) x(q, null, { f: q % 2 ? 1750 : 2350, q: 6, d: 0.03, g: 0.05, wet: 0.35 }); },
    waltz(p, x, c) { x(0, p.deg(c), { type: 'triangle', d: 0.4, g: 0.05, lp: 800, wet: 0.3 }); for (const q of [4 / 3, 8 / 3]) for (const d of [2, pick([4, 5])]) x(q, p.deg(c + d) + 12, { type: 'triangle', d: 0.2, g: 0.024, lp: 1500, wet: 0.4 }); },
    chime(p, x) { if (p.i % 4 === 3) for (const [k, g] of [[24, 0.03], [36.2, 0.012], [43, 0.008]]) x(1, p.t.root + k, { type: 'sine', d: 2.8, g, wet: 0.95 }); },
    round(p, x, c) { const f = pick([[0, 2, 4, 7], [7, 4, 2, 0], [0, 4, 2, 7], [4, 0, 7, 2]]); for (let q = 0; q < 4; q++) x(q + 0.5, p.deg(c + f[q]) + 12, { type: 'triangle', d: 0.6, g: 0.024, lp: 1300, wet: 0.6 }); },
    sway(p, x, c) { x(0, p.deg(c), { type: 'triangle', d: 0.6, g: 0.05, lp: 700, wet: 0.3 }); for (const d of [2, 4]) x(2.5, p.deg(c + d) + 12, { type: 'square', a: 0.05, h: 0.1, d: 0.4, g: 0.014, lp: 700, wet: 0.4 }); },
    rock(p, x, c) { const d = pick([2, 4]); for (const q of [0, 1.5, 2, 3.5]) x(q, p.deg(c + (q % 2 ? d : 0)) + 12, { type: 'triangle', d: 0.5, g: 0.026, lp: 1400, wet: 0.5 }); },
    walk(p, x, c) { [0, pick([1, 2]), pick([2, 4]), pick([3, 5])].forEach((d, q) => x(q, p.deg(c + d), { type: 'triangle', d: 0.42, g: 0.055, lp: 760, wet: 0.2 })); }
  };
  const books = {}; let heard = [];
  /* where the piece of this place stands; it goes on there when he comes back */
  function book() {
    const m = mode === 'camp' ? null : MD.DATA.biomes && MD.DATA.biomes[biome], id = m ? m.id : 'camp', t = tune(); let p = books[id]; if (p) { p.t = t; return p; }
    let h = 7; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; const rnd = n => { h = Math.imul(h ^ h >>> 15, 2246822519) + 0x9E3779B9 >>> 0; return ((h ^ h >>> 13) >>> 0) % n; };
    const line = () => { let d = [0, 2, 4, 1][rnd(4)]; return TIMES[rnd(TIMES.length)].map((q, i) => { if (i) d += [1, 2, -1, -2, 1, -1, 3][rnd(7)]; d = Math.abs(d) % 8; return [q, d]; }); };
    const [hand, habit] = (PLACES[id] || Object.values(PLACES)[rnd(30)]).split(' '), first = rnd(WAYS.length);
    return books[id] = p = { id, t, hand: HANDS[hand], habit: HABITS[habit], own: [line(), line()], ways: [WAYS[first], WAYS[(first + 1 + rnd(WAYS.length - 1)) % WAYS.length]], form: rnd(FORMS.length), at: 0, i: 0, turn: 0,
      deg: d => p.t.root + p.t.scale[((d % p.t.scale.length) + p.t.scale.length) % p.t.scale.length] + 12 * Math.floor(d / p.t.scale.length) };
  }
  /* a tune said again in other words */
  const again = l => { const k = pick(['up', 'down', 'back', 'less', 'more', 'late']), n = l.length;
    if (k === 'up' || k === 'down') { const s = k === 'up' ? pick([1, 2, 4]) : -pick([1, 2]); return l.map(([q, d]) => [q, d + s]); } if (k === 'back') return l.map(([q], i) => [q, l[n - 1 - i][1]]);
    if (k === 'less') { const o = Math.floor(r(1, n)); return l.filter((_, i) => i !== o); } if (k === 'more') { const o = Math.floor(r(0, n)); return [...l, [l[o][0] + (l[o][0] < 3.5 ? 0.5 : -0.5), l[o][1] + pick([1, -1])]]; } return l.map(([q, d], i) => [i ? Math.min(3.5, q + 0.5) : q, d]); };
  /* one bar, on paper: [beat, note or null, options] */
  function write(p, part, boss) {
    const o = [], x = (q, n, v) => o.push([q, n, v]), c = p.ways[part === 'B' ? 1 : 0][p.i % 8], L = p.t.beat * 4, soft = part === 'R', thin = soft || part === 'C', n = LONG[part], lost = soft && (p.i === 1 || p.i === 2);
    if (!lost) for (const [d, g, det] of [[0, 0.075, -5], [pick([4, 4, 2]), 0.04, 4], [pick([9, 7, 11, 6]), thin ? 0 : 0.024, 7]]) if (g) x(0, p.deg(c + d), { type: 'sawtooth', a: L * 0.4, h: L * 0.45, d: L * 1.05, g: g * (thin ? 0.6 : 1), lp: part === 'B' ? 520 : 430, wet: 0.5, det });
    x(0, p.deg(c) - 12, { type: 'sine', a: L * 0.3, h: L * 0.5, d: L * 0.8, g: lost ? 0.04 : 0.08, wet: 0 }); if (!lost) x(0, p.deg(c) + (some(0.3) ? 24 : 12), { type: 'triangle', a: L * 0.45, h: L * 0.35, d: L * 0.9, g: thin ? 0.016 : 0.026, lp: 1200, wet: 0.6 });
    if (!soft && !boss && (part !== 'C' || some(0.35)) && (part !== 'A' || p.turn || p.i > 3)) p.habit(p, x, c);      // a boss brings a low figure of his own instead
    const own = p.own[part === 'B' ? 1 : 0], say = (l, low, g) => { for (const [q, d] of l) { let m = p.deg(c + d) + (low ? 12 : 24) + (low ? 0 : p.hand.up || 0); while (m > 91) m -= 12; for (const [k, v] of p.hand.v) x(q, m, Object.assign({ wet: 0.85, by: k }, v, { g: v.g * g })); } };
    const role = { A: 'to-tao-e', B: '-to-tote', C: 't-o-e-', R: '---.' }[part][p.i % n];
    if (role === 't') say(p.i || p.turn ? some(0.4) ? own : again(own) : own, part === 'C', 1); else if (role === 'o') say(again(some(0.5) ? own : again(own)), part === 'C', 0.9);
    else if (role === 'a') say(again(p.own[0]), false, 0.85); else if (role === 'e') say([[0, own[0][1]], [2, pick([0, 2, 4, 7])]], part === 'C', 0.9); else if (some(soft ? 0.3 : 0.25)) say([[pick([0, 1, 2, 2.5, 3]), pick([0, 2, 4, 5, 7])]], some(0.4), 0.7);
    if (some(soft ? 0.75 : p.habit === HABITS.wind ? 0.4 : 0.15)) x(r(0, 3.5), null, { f: r(450, 1500), q: 9, a: 0.6, d: 1.3, g: 0.05, wet: 0.9 });      // a draught
    return o;
  }
  const print = o => o.filter(e => e[1] != null).map(([q, n, v]) => Math.round(q * 2) + ':' + (Math.round(n + (v.by ? 12 * Math.log2(v.by) : 0)))).sort().join(' ');
  /* what is beaten in a fight. Every group of places has a figure of its own: two bars of eighths and the same again with another end. x the low drum, o the high one, t a tap.
     hit: pitch of the low drum, of the high one, what is heard of the high one and of the tap */
  const FIGURES = {
    bier: { a: 'x.t.o..xx.t.o.t.', z: 'x.t.o..xx.o.oxo.', hit: [78, 62, 900, 700] },         // carried slowly, by somebody with a limp
    crawl: { a: 'x..x.ox.x..x.ot.', z: 'x..x.ox.x.ox.oo.', hit: [70, 88, 520, 420] },        // hands on something hollow
    drip: { a: 'x..t.to.x.t..to.', z: 'x..t.to.x.t.too.', hit: [74, 104, 1500, 2100] },
    hammer: { a: 'x.o.x.o.xxo.x.o.', z: 'x.o.x.o.xxo.oxoo', hit: [80, 58, 1750, 1300] },     // somebody at work
    sway: { a: 'x.to..x..o.tx.o.', z: 'x.to..x..o.txoot', hit: [72, 66, 760, 560] },         // three and three and two
    parade: { a: 'x.t.o.ttx.x.o.t.', z: 'x.t.o.ttx.x.oxoo', hit: [82, 96, 1900, 1500] }      // a very small army
  };
  const GROUPS = {}; for (const [k, l] of [['bier', 'pottersfield parish waitinglist library reliquary bottom'], ['crawl', 'rootcellar hollow pesthouse undersides drain orchard'], ['drip', 'cisterns rimevault observatory glasshouse'], ['hammer', 'kilns saltmine clockwork bakery'], ['sway', 'cellars fleet luggage hotel apiary'], ['parade', 'blackcourt theatre museum nursery petscorner']]) for (const id of l.split(' ')) GROUPS[id] = k;
  /* and for a boss, by family: sixteen quick steps, drums, a low figure (steps of the scale over the chord), and from half his life on another one, high up, with a rattle in the gaps */
  const MARCHES = {
    undead: { d: 'x.tx..o.x.tx.oot', low: '0..0..1.0..0.21.', high: [7, 8, 7, 4], hit: [80, 64, 950, 1900], v: { type: 'triangle', d: 0.24, lp: 900 } },
    beast: { d: 'x.xxo.x.x.xxo.oo', low: '0...0.2.0...4.2.', high: [7, 7, 9, 8], hit: [72, 90, 560, 800], v: { type: 'sawtooth', d: 0.2, lp: 420 } },
    construct: { d: 'x.o.x.o.x.o.x.oo', low: '0.0.4.4.0.0.5.4.', high: [7, 11, 7, 11], hit: [84, 58, 1700, 2000], v: { type: 'square', d: 0.11, lp: 520 } },
    demon: { d: 'x.t.o.x.x.xto.xo', low: '0..01...0..04.3.', high: [8, 7, 8, 9], hit: [66, 74, 700, 1200], v: { type: 'sawtooth', d: 0.28, lp: 480 } },
    heretic: { d: 'x..t..o.x.tx..ot', low: '0...1...0...3.1.', high: [9, 8, 7, 8], hit: [74, 62, 420, 600], v: { type: 'sawtooth', a: 0.05, d: 0.5, lp: 380 } },
    aberration: { d: 'x..x.o.x..x.o..o', low: '0..5.0.1..0.5..4', high: [7, 10, 8, 11], hit: [90, 70, 640, 1000], v: { type: 'triangle', a: 0.02, d: 0.18, lp: 1100 } }
  };
  /* grid: the bar that is being played, everything beaten falls into it, so the count runs on from fight to fight as it does for whoever plays the tune. blows: from, to: the fight; gap: how long he walked before it; on: since when there are drums
     foe: somebody of note is on his feet { at, uids, boss, fam, on: his music begins, half, down }. fallen: he lies there, and nobody drums until the stairs. All of it in real seconds: at 25x a fight lasts half of one */
  const START = 0.6, LEAST = 2, APART = 1.5, blows = { from: 0, to: -9, gap: 9, on: 0, met: false, mute: false, fresh: false }; let grid = null, foe = null, fallen = 0;
  const alive = u => !!(MD.run && MD.run.enemies || []).find(e => e.uid === u && !e.dead);
  function stand(uids) {
    const all = MD.run && MD.run.enemies || [], l = (uids || []).map(u => all.find(e => e.uid === u)).filter(e => e && (e.boss || e.champion)), lead = l.find(e => e.boss) || l[0], was = foe && foe.on ? foe : null;      // the next one is there before the last one's music is over: it goes on
    foe = { at: ac ? ac.currentTime : 0, uids: l.map(e => e.uid), boss: lead ? !!lead.boss : mode === 'boss', fam: was ? was.fam : MARCHES[lead && lead.family] || MARCHES.undead, on: was ? was.on : 0, half: false, down: false }; if (foe.boss) fallen = 0;
  }
  function down(e) { if (!foe || foe.down || !e || !(e.boss || e.champion) || foe.uids.some(u => u !== e.uid && alive(u))) return; foe.down = true; if (foe.boss) fallen = 1; if (!foe.on) foe = null; }
  /* another floor, or none. What has begun is played to its last blow */
  function leave(on) { fallen = 0; blows.mute = false; if (on && foe && foe.on) foe.down = true; else foe = null; }
  /* his music comes in on the beat and with a new bar, once he has stood there for a moment. A warden has to make do with the drums under the tune there is */
  function enter(now) {
    if (!foe || foe.on || !grid || held < 1 || mode !== 'boss' && mode !== 'delve') return; if (foe.uids.length && !foe.uids.some(alive)) { if (foe.boss) fallen = 1; foe = null; return; } if (now - foe.at < 0.4) return;
    foe.on = Math.max(mode === 'boss' && foe.boss ? grid.at : 0, grid.at + Math.ceil((now + 0.06 - grid.at) / grid.beat) * grid.beat); if (mode !== 'boss' || !foe.boss) return;
    nextBar = foe.on; bar += bar & 1; for (const g of [lull, lullWet]) { g.gain.cancelScheduledValues(foe.on); g.gain.setTargetAtTime(0, foe.on, 0.12); }
  }
  function drums(now) {
    const run = MD.run, b = blows; if (!run || run.turned || mode !== 'delve' && mode !== 'boss') { b.from = b.on = nextBeat = 0; b.to = -9; foe = null; return; } if (held < 1) { nextBeat = 0; return; } if (!grid) return;
    if (run.state === 'combat' || b.met) { if (!b.from || now - b.to > APART) { b.from = now; b.gap = 9; } else if (now - b.to > 0.3) b.gap = now - b.to; b.to = now; b.met = false; } else if (now - b.to > 0.3) b.mute = false;
    // from one short fight into the next they play on, and never less than two seconds
    const want = now < b.to + (b.gap < APART ? APART : 0.1); if (foe && foe.on || b.mute || fallen) b.on = 0; else if (!b.on && want && now - b.from >= START) { b.on = now; b.fresh = true; } else if (b.on && !want && now >= b.on + LEAST) b.on = 0;
    if (foe && foe.on && foe.uids.length && !foe.down && !foe.uids.some(alive)) { foe.down = true; if (foe.boss) fallen = 1; }
    if (!b.on && !(foe && foe.on)) { nextBeat = 0; return; } nextBeat = Math.max(nextBeat, now + 0.03, foe && foe.on || 0);
    while (nextBeat < now + 0.3) {
      const g = grid.was && nextBeat < grid.at - 0.01 ? grid.was : grid, his = foe && foe.on, step = g.beat / (his && g.beat > 0.7 ? 4 : 2), k = Math.ceil((nextBeat - g.at) / step - 0.02), at = g.at + k * step, n = Math.round(4 * g.beat / step); if (at >= now + 0.3) { nextBeat = at; return; }
      if (his) { if (foe.down && at >= foe.on + LEAST) { lastblow(at, g); foe = null; b.mute = true; nextBeat = 0; return; } march(at, ((g.n * n + k) % 16 + 16) % 16, g, step); } else { figure(at, ((g.n * n + k) % 32 + 32) % 32, g, b.fresh); b.fresh = false; }
      nextBeat = at + step;
    }
  }
  function strike(at, c, h, k) { const x = c === 'x'; if (c !== 't') tone(x ? h[0] : h[1], { at, to: x ? 38 : h[1] * 0.56, d: x ? 0.2 : 0.15, g: (x ? 0.2 : 0.13) * k, type: 'sine', wet: 0.1, out: beat }); noise({ at, f: x ? 420 : c === 'o' ? h[2] : h[3], q: 0.8, d: 0.05, g: (x ? 0.07 : 0.055) * k, wet: 0.2, out: beat }); }
  /* on a boss's floor the others are fought half as loud, as if nobody wanted to wake him */
  function figure(at, i, g, first) { const f = FIGURES[GROUPS[g.p.id]] || FIGURES.bier; let c = (i < 16 ? f.a : f.z)[i % 16]; if (first && c === '.') c = i % 2 ? 't' : 'x'; if (c !== '.') strike(at, c, f.hit, mode === 'boss' ? 0.45 : 1); }
  const deep = g => { let n = g.p.deg(g.c); while (n > 45) n -= 12; return n; };
  function march(at, i, g, step) {
    const f = foe.fam, k = foe.boss ? 0.88 : 0.7, c = f.d[i], l = f.low[i], p = g.p; if (c !== '.') strike(at, c, f.hit, k); if (l !== '.' && (foe.boss || i < 8)) tone(hz(deep(g) + p.deg(g.c + +l) - p.deg(g.c)), Object.assign({ at, g: 0.085 * k, wet: 0.12, out: beat }, f.v));
    if (foe.half && i % 2) noise({ at, f: 2300, q: 1.6, d: 0.035, g: 0.06 * k, wet: 0.15, out: beat }); if (foe.half && foe.boss && i % 2 === 0) { let n = p.deg(g.c + f.high[(i >> 1) % 4]) + 12; while (n > 76) n -= 12; tone(hz(n), { at, a: 0.02, d: Math.min(0.3, step * 1.1), g: 0.05, type: 'sawtooth', lp: 1500, wet: 0.5, out: beat }); }
  }
  function lastblow(at, g) { const k = foe.boss ? 1 : 0.7; tone(72, { at, to: 27, d: 1.1, g: 0.26 * k, type: 'sine', wet: 0.4, out: beat }); noise({ at, f: 640, to: 90, type: 'lowpass', d: 0.7, g: 0.22 * k, wet: 0.5, out: beat }); tone(hz(deep(g)), { at, d: 1.7, g: 0.1 * k, type: 'sawtooth', lp: 420, wet: 0.5, out: beat }); }
  /* less than a quarter of his life left: a heart, now and then, for as long as he is on his feet and time goes by. At 3x and faster it would be a drum roll */
  function pulse(now) {
    const run = MD.run, h = run && run.hero; if (!h || run.ended || run.time === ranAt) return; ranAt = run.time;
    if (h.hp > 0 && h.hp < h.maxHp * 0.25 && now >= heartAt && clock() < 3) { heartAt = now + 4; play('heart', 700); }
  }
  function schedule() {
    if (!ac || ac.state !== 'running' || document.hidden) return; const now = ac.currentTime; pulse(now); const h = MD.App && MD.App.paused ? 0.4 : 1; if (h !== held) { held = h; apply(); if (held < 1) cut(); } if (!prefs().music) return;      // paused: no drums, and the rest of it from further away
    const q = now - touched > 600 ? 0.6 : 1; if (q !== tired) { tired = q; apply(); }      // nobody has touched anything for ten minutes: play for somebody who is doing something else
    if (mode === 'hush') { nextBar = now + 0.4; return; } enter(now); if (nextBar < now - 1) nextBar = now + 0.1; if (nextBar <= now + 0.6) bars(); drums(now);
  }
  function bars() {
    const at = nextBar, p = book(), t = p.t, L = t.beat * 4, up = !!(foe && foe.on), boss = up && foe.boss, before = mode === 'boss' && !up && !fallen;
    if (mode === 'keeper' || mode === 'last') { nextBar += mode === 'last' ? below(at, t.root) : landingBar(at, t.root, L); bar++; return; }
    const form = FORMS[(p.form + p.turn) % FORMS.length]; if (fallen === 1) { fallen = 2; p.i = 0; } let part = form[p.at];
    if (up) part = part === 'R' ? 'B' : part === 'C' ? 'A' : part; else if (fallen || before && part !== 'R') part = 'C';      // no rest while somebody of note is about; before he stands up and after he fell the tune is alone
    grid = { at, beat: t.beat, n: bar, c: p.ways[part === 'B' ? 1 : 0][p.i % 8], p, was: grid && Object.assign(grid, { was: null }) }; if (before) for (const g of [lull, lullWet]) { g.gain.cancelScheduledValues(at); g.gain.setTargetAtTime(1, at, 0.01); }
    heard = heard.filter(h => at - h[0] < 240); let o, k; for (let i = 0; i < 20; i++) { o = write(p, part, boss); k = p.id + print(o); if (!heard.some(h => h[1] === k)) break; } heard.push([at, k]);
    for (const [q, n, v] of o) { const w = Object.assign({ out: before ? lull : mus }, v, { at: at + q * t.beat + (q && !(v.a > 0.2) ? r(0, 0.012) : 0), g: v.g * (before ? 0.5 : 0.74) }); if (n == null) noise(w); else { const f = hz(n) * (v.by || 1); if (v.to) w.to = f * v.to; tone(f, w); } }
    nextBar += L; bar++; if (++p.i >= LONG[part]) { p.i = 0; if (++p.at >= form.length) { p.at = 0; p.turn++; } }
  }

  /* somebody is standing there: a chord that will not settle, three and three and two underneath it once it comes to blows, and strings that shiver */
  function landingBar(at, n, L) {
    const fight = MD.run && MD.run.state === 'combat' && !MD.run.turned, up = [[0, 0, 1, 0, 0, -2, 1, 0], [0, 1, 0, 0, -2, 0, 0, 1], [0, 0, 0, 1, 3, 1, 0, -2], [0, -2, 0, 1, 0, 0, 1, 1]][(bar >> 3) % 4][bar % 8]; let top, lone, late, shiver, k;
    for (let i = 0; i < 12; i++) { top = pick([13, 13, 12, 15, 18]); lone = pick([25, 25, 24, 30, 32]); late = pick([0.25, 0.5, 0.5, 0.75]); shiver = pick([[0, 0, 1], [0, 0, 1], [0, 1, 0], [1, 0, 0], [0, -1, 0], [0, 6, 0]]); k = 'keeper' + [fight, up, top, fight ? shiver : bar % 2 ? [lone, late] : 0]; if (!heard.some(h => h[1] === k && at - h[0] < 240)) break; } heard.push([at, k]); if (heard.length > 200) heard.shift();
    for (const [o, g, det] of [[0, 0.085, -6], [6, 0.045, 5], [top, 0.03, -4]]) tone(hz(n + up + o), { at, a: L * 0.4, d: L * 0.8, g, type: 'sawtooth', lp: fight ? 460 : 300, wet: 0.55, out: mus, det }); tone(hz(n + up - 12), { at, a: 0.2, d: L, g: 0.17, type: 'sine', wet: 0, out: mus });
    if (fight) { for (const i of [0, 3, 6]) { tone(i ? 66 : 82, { at: at + i * L / 8, to: 36, d: 0.22, g: i ? 0.2 : 0.3, type: 'sine', wet: 0.15, out: beat }); noise({ at: at + i * L / 8, f: 240, type: 'lowpass', d: 0.06, g: 0.12, out: beat }); } for (let i = 0; i < 12; i++) tone(hz(n + 24 + up + shiver[i % 3]), { at: at + i * L / 12, a: 0.02, d: 0.13, g: 0.016 + 0.012 * (i / 12), type: 'sawtooth', lp: 1700, wet: 0.5, out: mus }); }
    else if (bar % 2) tone(hz(n + lone), { at: at + L * late, d: 1.8, g: 0.04, type: 'triangle', wet: 0.9, out: mus });
    return L;
  }
  /* the last floor: next to nothing, and three knocks. Now and then something answers from a long way up */
  function below(at, n) {
    const run = MD.run, fight = run && run.state === 'combat' && !run.turned, ph = fight && run.deep && run.deep.phase || 0, L = fight ? 4.2 : r(5, 6.8);
    tone(hz(n - 12), { at, a: L * 0.4, d: L * 0.8, g: 0.16, type: 'sine', wet: 0.3, out: mus }); if (ph < 3) tone(hz(n + pick([0, 0, 0, 1, -2, 3])), { at, a: L * 0.5, d: L * 0.7, g: 0.06, type: 'sawtooth', lp: 240, wet: 0.7, out: mus }); noise({ at, f: 420, q: 6, a: L * 0.4, d: L * 0.5, g: 0.035, wet: 0.9, out: mus });
    const from = pick([0.16, 0.25, 0.25, 0.34]); for (let i = 0; i < 3; i++) rap(at + L * from + i * 0.52, fight ? 0.2 : 0.3 + i * 0.06, mus, true);
    if (!fight && Math.random() < 0.3) for (let i = 0; i < 3; i++) tone(620, { at: at + 3.8 + i * 0.3, to: 480, d: 0.05, g: 0.022, type: 'triangle', wet: 0.95, out: mus });
    if (fight) for (let i = 0; i < 4; i++) for (const q of [0, 0.2]) tone(q ? 54 : 64, { at: at + i * L / 4 + q, to: 34, d: 0.2, g: q ? 0.13 : 0.22, type: 'sine', wet: 0.1, out: beat });
    if (fight && some(0.5)) tone(hz(n + pick([6, 12, 13, 18])), { at: at + L * pick([0, 0.25, 0.5]), a: 1, d: 1.6, g: 0.03, type: 'sawtooth', lp: 420, wet: 0.8, out: mus });
    if (ph === 2) for (const o of [12, 13, 18, 19]) tone(hz(n + o), { at, a: L * 0.5, d: L * 0.6, g: 0.026, type: 'sawtooth', lp: 720, wet: 0.8, out: mus, det: r(-12, 12) }); if (ph === 3) tone(hz(n + 36 + bar % 2), { at, a: L * 0.45, d: L * 0.6, g: 0.02, type: 'sine', wet: 0.9, out: mus });
    return L;
  }

  /* a bed by name, for a scene that wants one: 'camp', 'last' (the knocking), 'hush' (nothing at all) */
  const bed = m => { mode = m; still(m === 'hush' ? 0 : 1); };
  MD.Audio = { init, apply, bed, play: (n, ...a) => n === 'step' ? tread(true) : play(n, 40, ...a), camp() { mode = 'camp'; still(1); },
    stop() { over = true; if (ac) shut(); },          // for good: this tab has been told to stand down
    get ready() { return !!ac && ac.state === 'running'; } };
  // nothing plays in a hidden tab, not even the tail of a phrase. Out in a breath, because cut off is a click
  function shut() { master.gain.setTargetAtTime(0, ac.currentTime, 0.012); setTimeout(() => { if (document.hidden || over) ac.suspend().catch(() => {}); }, 90); }
  function open() { ac.resume().then(() => { master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(0.95, ac.currentTime, 0.03); }).catch(() => {}); }
  document.addEventListener('visibilitychange', () => { if (ac) { if (document.hidden || over) shut(); else open(); } });
  document.addEventListener('change', e => { const x = e.target; if (x && x.type === 'checkbox') play('click', 40, !x.checked); });
  document.addEventListener('click', e => { const x = e.target && e.target.closest && e.target.closest('[role=checkbox],[role=switch]'); if (x && x.tagName !== 'INPUT' && !x.disabled) play('click', 40, x.getAttribute('aria-checked') === 'true'); }, true);      // those that are buttons, asked before they turn
  for (const ev of ['pointerdown', 'keydown']) root.addEventListener(ev, () => { init(); if (ac) touched = ac.currentTime; }, { passive: true });
})(window);
