/* How the enemies end: one way for each of the six families, in the 0.85 s a kill has always taken (bosses 1.7 s).
   Bones drop in a heap, stone breaks into blocks, beasts tip over, demons burn up from below, heretics fold into an empty robe, aberrations sag into a puddle.
   Pictures only. Loads before js/gfx/renderer.js, which puts GLSL into its sprite shader, lends its tools (bind) and asks: begin(v) he has just been killed,
   pose(v, k, SP) how he is drawn, bits(v, k) what flies about. v is the renderer's own record of an enemy, k runs 0..1. js/gfx/flat.js asks for flat().
   Everything is worked out from the picture he already has: no new textures, no other shader. Without this file everybody dissolves, as before. */
(function (root) {
  'use strict';
  const MD = root.MD = root.MD || {}, E = MD.Endings = {};
  const { sin, cos, min, max, abs, PI, floor, ceil, round, random } = Math;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), rnd = (a, b) => a + (b - a) * random();
  const HEAP = 1, BLOCKS = 2, SHARDS = 3, ROBE = 4, PUDDLE = 5, EMBERS = 6, OVER = 7;
  E.KINDS = { undead: HEAP, construct: BLOCKS, heretic: ROBE, aberration: PUDDLE, demon: EMBERS, beast: OVER };
  E.SHARDS = SHARDS;
  /* what was struck down by frost is frozen through first. Bones and stone break anyway; whatever would bend, burn or tip over goes to splinters instead */
  E.kindOf = (family, type) => { const k = E.KINDS[family] || HEAP; return type === 'frost' && k > BLOCKS ? SHARDS : k; };

  /* ================================================================== the shader's half
     For the square that lies at d now, counted from the lower left corner of his picture: which square of the picture it shows. x below 0: none. z is how much light is on it.
     k is uEnd.y. Whole squares and quarter turns only, so that nothing is ever drawn at a slant */
  E.GLSL = `
  uniform vec4 uEnd;                                       // which way (0: none), how far, how much of him is charred, where his head is
  vec2 cellAt(vec2 s,vec2 c,int K){ if(K==2) s.x+=mod(floor((s.y+.25)/c.y),2.)*floor(c.x*.5); else if(K==3){ s.x+=floor(s.y*.5); s.y+=mod(floor((s.x+.25)/c.x),2.)*floor(c.y*.5)+floor(mod(s.x,c.x)*.4); } return floor((s+.25)/c); }
  vec3 broken(vec2 d,vec2 S,int K,float k){
    float mid=floor(S.x*.5), hx=floor(S.x*uEnd.w), G=S.y*(K==1?9.:K==2?8.:5.); vec2 c=K==2?ceil(S/vec2(4.,6.)):vec2(ceil(S.y/(K==1?10.:7.)));
    vec2 hb=floor(S.y*vec2(.17,.7));                       // his head comes down last and in one piece
    if(K==1){ float q=max(0.,k-.26), y=max(floor(c.y*1.3),S.y*.7-G*q*q), r=step(y,c.y*1.4)*floor(c.x*.5); vec2 s=vec2(d.x-r,d.y-floor(y)+floor(S.y*.7)); if(abs(s.x-hx)<hb.x&&s.y>=hb.y&&s.y<S.y) return vec3(s,1.); }
    for(int j=0;j<12;j++){
      float y0=float(j)*c.y, jn=y0/S.y; if(jn>=(K==3?1.3:1.)) break;
      float row=K==1?.05+.24*jn:K==2?.12+.13*jn:.4, qm=max(0.,k-row-.04), f=min(1.,G*qm*qm/(y0+1.)), out1=K==1?.25:K==2?.45:K==3?qm*2.6:0.; if(K==3) f=1.;
      float q0=max(0.,k-row), q1=max(0.,q0-.08), lo=max(0.,y0-G*q0*q0), hi=K==3?y0+S.y*1.5*q0:max(y0-G*q1*q1,c.y*1.3)+S.y*.03; if(d.y<lo-c.y*1.6||d.y>=hi+c.y*2.6) continue;      // nobody of this row can be here: most of the work is spared
      float i0=cellAt(vec2((d.x-mid)/(1.+out1*f)+mid,min(S.y-1.,y0+c.y*.5)),c,K).x;
      for(int i=-2;i<3;i++){
        vec2 id=vec2(i0+float(i),float(j)); vec3 h=fract(sin(dot(id,vec2(12.9898,78.233))+uSeed)*vec3(43758.5453,22578.1459,19642.3491));
        float q=max(0.,k-row-.08*h.x), y=K==3?y0+S.y*1.5*h.y*q-G*q*q:y0-G*q*q, lie=K==1?floor(mod(id.y,3.)*c.y*.55):K==2?mod(id.y,2.)*c.y:0.; bool down=y<=lie; 
        if(down){ float b=q-sqrt(max(0.,y0-lie)/G); y=lie+(K==3?0.:floor(S.y*5.*max(0.,b*(.12-b)))); } y=floor(max(y,K==3?-floor(c.y*.5):0.));
        if(d.y<y-c.y||d.y>=y+c.y*2.) continue;
        float g=K==3?q:y0<=lie?min(1.,q*8.):down?1.:min(1.,G*q*q/max(1.,y0-lie)), xn=(id.x+.5)*c.x-mid;
        vec2 s=d-vec2(floor((xn*out1+(h.z-.5)*c.x*(K==3?q*6.:1.5))*(K==3?1.:g)),y-y0);
        if(K==1){ float n=floor(g*h.y*3.99); vec2 o=id*c, l=s-o; if(l.x<0.||l.y<0.||l.x>=c.x||l.y>=c.y) continue; l=n<1.?l:n<2.?vec2(l.y,c.x-1.-l.x):n<3.?c-1.-l:vec2(c.y-1.-l.y,l.x); s=o+l; }
        if(s.x<0.||s.y<0.||s.x>=S.x||s.y>=S.y||cellAt(s,c,K)!=id) continue;
        if(K==1&&abs(s.x-hx)<hb.x&&s.y>=hb.y) continue;
        if(texelFetch(uTex,ivec2(s.x,S.y-1.-s.y),0).a<.5) continue;
        float z=1.; if(K>1&&k>.05){ if(cellAt(s-vec2(0.,1.),c,K)!=id||cellAt(s-vec2(1.,0.),c,K)!=id) z=q>0.?.55:.2; else if(q>0.&&cellAt(s+vec2(0.,1.),c,K)!=id) z=1.5; }      // first the cracks, then blocks with a light edge on top
        return vec3(s,z);
      }
    }
    return vec3(-1.);
  }
  vec3 folded(vec2 d,vec2 S,float k){                       // what was inside is gone: the cloth comes down, the hood on top of it
    float t=smoothstep(.06,.62,k), mid=floor(S.x*.5), x=(d.x-mid)/S.x, hood=S.y*.3*(1.-.55*smoothstep(.5,.72,k)), D=S.y*mix(.7,.09,t*t)*(1.-1.6*x*x*t);
    float y=d.y<D?d.y*S.y*.7/D:S.y*.7+(d.y-D)*S.y*.3/hood; if(y>=S.y||D<=0.) return vec3(-1.);
    float low=1.-min(1.,d.y/(D+hood)), sway=floor(sin(y*.16+uSeed)*S.x*.045*t*low+.5), b=floor(mod(y+floor(x*x*S.y*.5)+uSeed*3.,max(5.,S.y*.13))/max(5.,S.y*.13)*4.);
    vec2 s=floor(vec2(mid+(d.x-mid-sway)/(1.+.45*t*low),y)); float z=mix(1.,d.y<D?(b<1.?.42:b<2.?.75:b<3.?1.15:.85):1.,t);
    if(d.y>=D) z*=1.-.85*t*step(length(vec2((s.x-S.x*uEnd.w)/S.y,(s.y/S.y-.83)*.9)),.085);      // nobody in the hood
    return vec3(s,z);
  }
  vec3 sagged(vec2 d,vec2 S,float k){                       // every strand of him runs down at a pace of its own
    float w=max(2.,floor(S.x*.035)), col=floor(d.x/w), r=fract(sin(col*12.9898+uSeed)*43758.5453), r2=fract(sin(floor(col/3.)*78.233+uSeed)*43758.5453), t=clamp((k-.04)*1.75-(r*.35+r2*.4)*.55,0.,1.); t*=t*(3.-2.*t);
    float mid=S.x*.5, wide=1.+.5*smoothstep(.1,.6,k)*(1.-min(1.,d.y/(S.y*.5))), y=d.y/max(.02,1.-t*.985); if(y>=S.y) return vec3(-1.);
    return vec3(floor(mid+(d.x-mid)/wide),floor(y),1.-.35*t+(mod(col,3.)<1.&&t>.1?.35:0.));
  }
  vec3 endAt(vec2 d,vec2 S){ int K=int(uEnd.x+.5); return K<4?broken(d,S,K,uEnd.y):K==4?folded(d,S,uEnd.y):K==5?sagged(d,S,uEnd.y):vec3(d,1.); }
  `;

  /* ================================================================== the renderer's half */
  let K = null, SH, FR, FF, part, count, burst; const NONE = { side: 0, y: 0 }, AT = { side: 0, y: 0 };
  E.bind = kit => { K = kit; ({ SH, FLATR: FR, FLATF: FF, part, count, burst } = kit); };
  /* plain: how it used to be. Nobody can follow more than that at four or five times the speed, and with less motion wanted there is less motion */
  E.begin = function (v, plain) { v.end = plain ? 0 : E.kindOf(v.fam, v.blow); v.char = !plain && v.blow === 'fire' && v.end !== EMBERS ? 1 : 0; v.pale = !plain && v.blow === 'frost' ? 1 : 0; v.fell = 0; v.shed = 0; v.dir = v.seed > 4.5 ? 1 : -1; };
  /* once for each creature, while it is being painted anyway: how much of it is empty above him, where across it his head is, and his colour on the whole (linear) */
  E.measure = function (s) {
    const w = s.w, h = s.h, m = { top: 0, head: 0.5, tone: [0.2, 0.1, 0.1] }; let d; try { d = s.color.getContext('2d').getImageData(0, 0, w, h).data; } catch (e) { return m; }
    let y0 = -1, n = 0, sx = 0, sn = 0, r = 0, g = 0, b = 0; for (let y = 0; y < h; y += 2) { let row = 0, rx = 0; for (let x = y & 2; x < w; x += 4) { const i = (y * w + x) * 4; if (d[i + 3] < 128) continue; row++; rx += x; n++; r += d[i] * d[i]; g += d[i + 1] * d[i + 1]; b += d[i + 2] * d[i + 2]; } if (y0 < 0 && row > w * 0.015) y0 = y; if (y0 >= 0 && y < y0 + h * 0.22) { sx += rx; sn += row; } }
    if (!n) return m; m.top = max(0, y0) / h; if (sn) m.head = clamp(sx / sn / w, 0.25, 0.75); m.tone = [r, g, b].map(q => q / n / 65025); return m;
  };
  /* when the bulk of him is on the ground */
  const LANDS = [0, 0.42, 0.5, 0.74, 0.62, 0.6, 9, 0.46];
  E.pose = function (v, k, S) {
    const body = v.body; if (body) S.head = body.head; S.end = v.end; S.endK = k; S.char = v.char ? min(1.3, k * 1.9) : 0; S.alpha = clamp((1 - k) / 0.17, 0, 1); S.aura *= max(0, 1 - k * 6); S.glow *= max(0, 1 - k * 2.2); S.flash = max(S.flash, 0.7 * (1 - k * 5));
    S.pad = v.end === OVER || v.end === EMBERS ? 0 : v.end === ROBE ? 0.25 : v.end === PUDDLE ? 0.3 : 0.5;
    if (v.pale) { const q = 0.82 * ease(k / 0.16); if (q > S.tint) { S.tint = q; S.tr = 0.62; S.tg = 0.95; S.tb = 1.35; } }
    if (v.end !== OVER) return NONE;
    // over he goes, in twelve steps: on his side if he is tall, on his back if he is broad
    const broad = v.w > v.h * 1.05, q = clamp((k - 0.05) / 0.41, 0, 1), u = floor(q * q * 12 + 0.5) / 12, b = k - 0.46, up = b > 0 ? floor(max(0, b * (0.14 - b)) * 200) / 200 * 5 : 0, a = u * (broad ? PI : PI / 2), s = sin(a), c = cos(a);
    S.roll += a * v.dir; AT.side = v.dir * v.h * (broad ? 0.5 : 0.36) * s; AT.y = broad ? v.h * (0.5 * (abs(c) - c) - (body ? body.top : 0) * u) + v.w * 0.26 * s + up * v.h * 0.6 : min(v.w * 0.36, v.h * 0.3) * s + up * v.h * 0.6; return AT;
  };
  const DUST = '#8a7a74', EMBER = ['#ffd27a', '#ff9a3c', '#ff5a1e', '#ffb050'];
  function dust(v, x, z, n, wide) { n = count(n); for (let i = 0; i < n; i++) { const s = rnd(-1, 1), p = part(x + FR[0] * s * v.w * wide - FF[0] * 0.05, rnd(0.02, 0.07), z + FR[2] * s * v.w * wide - FF[2] * 0.05, DUST, rnd(0.35, 0.6), 0.05 * v.h); p.shape = SH.smoke; p.add = 0; p.a = 0.4; p.lit = true; p.s1 = 0.17 * v.h; p.vx = FR[0] * s * 0.7; p.vz = FR[2] * s * 0.7; p.vy = rnd(0.05, 0.25); p.drag = 2; } }
  /* what comes off him on the way, hardly more than the old dissolve gave off even where it burns and far less elsewhere, and one puff when he lands */
  E.bits = function (v, k, dt, x, z, fine) {
    const e = v.end, big = v.boss ? 2 : 1;
    if (!v.fell && k > LANDS[e]) {
      v.fell = 1; if (e === SHARDS) burst(x, 0.05, z, '#dff2ff', 8 * big, 1.2, 0.02, 0.45, { grav: 5, shape: SH.shard, up: 0.8 }); else if (e !== PUDDLE) dust(v, x, z, (e === ROBE ? 3 : 5) * big, e === ROBE ? 0.3 : 0.5);
      if (v.boss && e !== ROBE && e !== PUDDLE) K.shake(0.45);
    }
    if (e === SHARDS && v.shed === 0 && k > 0.4) { v.shed = 1; burst(x, v.h * 0.5, z, '#d8f0ff', 14 * big, 2.2, 0.03, 0.5, { grav: 6, shape: SH.shard, up: 0.6 }); return; }
    if (k > 0.8 || e === SHARDS) return; v.shed += dt * (e === EMBERS ? (v.boss ? 95 : 75) : (e === PUDDLE ? 16 : 14) * big) * fine;
    while (v.shed >= 1) {
      v.shed--; const s = rnd(-0.4, 0.4), px = x + FR[0] * s * v.w - FF[0] * 0.05, pz = z + FR[2] * s * v.w - FF[2] * 0.05;
      if (e === EMBERS) { const p = part(px, clamp(k * 1.35 + rnd(-0.12, 0.05), 0, 1) * v.h, pz, EMBER[floor(random() * 4)], rnd(0.35, 0.8), rnd(0.012, 0.03) * (v.boss ? 1.4 : 1)); p.vy = rnd(0.5, 1.3); p.wob = 0.35; p.s1 = 0; p.r *= 1.6; p.g *= 1.6; p.b *= 1.6; }
      else if (e === PUDDLE) { const p = part(px, rnd(0.02, max(0.04, 0.5 * (1 - k * 1.3))) * v.h, pz, '#ffffff', rnd(0.25, 0.45), rnd(0.015, 0.035)); p.shape = SH.bubble; p.vy = rnd(0.1, 0.3); p.add = 0.3; if (v.body) { const c = v.body.tone; p.r = c[0] * 1.8; p.g = c[1] * 1.8; p.b = c[2] * 1.8; } }
      else { const p = part(px, rnd(0.1, 0.9) * v.h * max(0.1, 1 - k * 1.6), pz, v.pale ? '#dff2ff' : v.char ? EMBER[floor(random() * 4)] : DUST, rnd(0.3, 0.6), rnd(0.01, 0.022)); p.vy = v.char ? rnd(0.3, 0.8) : rnd(-0.1, 0.2); p.wob = 0.2; p.s1 = 0; if (!v.char && !v.pale) { p.add = 0; p.lit = true; } }
    }
  };
  /* the puddle itself lies on the floor, in whole squares, and grows while he shrinks. l: the light there */
  E.puddle = function (v, k, decals, x, z, l) {
    if (v.end !== PUDDLE || !v.body || k < 0.12) return; const n = max(2, round(min(0.62, v.w * 0.5) * ease((k - 0.1) / 0.55) / 0.04)), s = n * 0.04, q = v.char ? 0.12 : 0.42, c = v.body.tone;
    decals.quad(x, 0.014, z, FR[0] * s, 0, FR[2] * s, FF[0] * s * 0.55, 0, FF[2] * s * 0.55, c[0] * l[0] * q, c[1] * l[1] * q, c[2] * l[2] * q, clamp((1 - k) / 0.17, 0, 1), SH.ring, n + 0.99, 0);
    if (!v.char) for (let i = 0; i < 3; i++) { const a = (i * 0.17 - 0.45) * s, b = (0.2 + (i & 1) * 0.09) * s, g = 2.4 * q; decals.quad(x + FR[0] * a + FF[0] * b, 0.016, z + FR[2] * a + FF[2] * b, FR[0] * 0.03, 0, FR[2] * 0.03, FF[0] * 0.018, 0, FF[2] * 0.018, (c[0] + 0.1) * l[0] * g, (c[1] + 0.1) * l[1] * g, (c[2] + 0.1) * l[2] * g, clamp((1 - k) / 0.17, 0, 1), SH.px, 0, 0); }      // wet: it catches the light
  };

  /* ================================================================== the flat view: the same endings, cut out of the picture with drawImage. x, y, w, h: where he stands on the canvas */
  E.flat = function (cx, pic, family, k, x, y, w, h, seed) {
    const W = pic.width, H = pic.height, e = E.KINDS[family] || HEAP, foot = y + h, r = i => { const s = sin((i + 1) * 12.9898 + seed) * 43758.5453; return s - floor(s); }, gone = clamp((1 - k) / 0.17, 0, 1); cx.save(); cx.globalAlpha *= gone;
    if (e <= BLOCKS) {
      const nx = e === HEAP ? 6 : 4, ny = 6, cw = W / nx, ch = H / ny, dw = w / nx, dh = h / ny;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const n = j * nx + i, up = (ny - 1 - j) / ny, q = max(0, k - 0.06 - 0.18 * up - 0.08 * r(n)), fall = 8 * h * q * q, top = foot - dh - (e === HEAP ? (ny - 1 - j) % 3 * 0.35 : (ny - 1 - j) % 2) * dh, y0 = y + j * dh, g = min(1, fall / max(1, top - y0)); cx.drawImage(pic, i * cw, j * ch, cw, ch, round(x + i * dw + ((i + 0.5 - nx / 2) * 0.3 + (r(n + 50) - 0.5)) * dw * g), round(min(top, y0 + fall)), ceil(dw), ceil(dh)); }
    } else if (e === OVER) { const broad = w > h * 1.05, q = clamp((k - 0.05) / 0.41, 0, 1), a = floor(q * q * 12 + 0.5) / 12 * (broad ? PI : PI / 2) * (r(0) > 0.5 ? 1 : -1); cx.translate(round(x + w / 2), round(foot - h * 0.5 * abs(cos(a)) - w * 0.3 * abs(sin(a)) + (broad ? h * 0.07 * (1 - cos(a)) : 0))); cx.rotate(a); cx.drawImage(pic, -w / 2, -h / 2, w, h); }
    else if (e === EMBERS) { const left = max(0, 1 - k * 1.25), n = 12, dw = w / n; for (let i = 0; i < n; i++) { const l = clamp(left - 0.12 * r(i), 0, 1); if (l <= 0) continue; cx.drawImage(pic, i * W / n, 0, W / n, max(1, H * l), round(x + i * dw), y, ceil(dw), h * l); cx.fillStyle = i & 1 ? '#ff9a3c' : '#ff5a1e'; const s = max(2, round(w * 0.03)); cx.fillRect(round(x + (i + r(i + 9)) * dw), round(y + h * l - s), s * 2, s); cx.fillRect(round(x + r(i + 20) * w), round(y + h * (l - r(i + 30) * 0.5 * k)), s, s); } }
    else if (e === ROBE) { const t = ease((k - 0.06) / 0.56), top = h * 0.3 * (1 - 0.5 * ease((k - 0.5) / 0.22)), low = h * (0.7 + (0.1 - 0.7) * t * t), g = 1 + 0.35 * t; cx.drawImage(pic, 0, H * 0.3, W, H * 0.7, x - w * (g - 1) / 2, foot - low, w * g, low); cx.drawImage(pic, 0, 0, W, H * 0.3, x, foot - low - top, w, top); }
    else { const n = 16, dw = w / n; for (let i = 0; i < n; i++) { const t = ease((k - 0.04) * 1.75 - r(i) * 0.4), hh = max(h * 0.035, h * (1 - t * 0.985)), g = 1 + 0.5 * ease(k / 0.6); cx.drawImage(pic, i * W / n, 0, W / n, H, round(x + w / 2 + (i - n / 2) * dw * g), foot - hh, ceil(dw * g), hh); } }
    cx.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
