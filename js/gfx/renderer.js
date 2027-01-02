/* Marrowdeep renderer: the first-person view, in raw WebGL2.
   The scene is drawn into a small HDR buffer (about 260 px tall), bloomed, then graded, dithered and blown up with hard pixels.
   World space: x = map x, z = map y, y = up. The run's `ang` 0 looks along +x and turns toward +z.
   All lighting happens in linear light; hex colours are squared on the way in and the post pass takes the square root. */
(function (root) {
  'use strict';
  const MD = root.MD, K = MD.SpriteKit;
  const { sin, cos, abs, min, max, PI, floor, sqrt, exp, random, hypot } = Math;
  const TAU = PI * 2, clamp = MD.clamp, lerp = MD.lerp;
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
  const rnd = (a, b) => a + (b - a) * random();
  const hash = (x, y, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const linCache = {};
  /* '#rrggbb' -> linear [r,g,b] */
  const lin = c => linCache[c] || (linCache[c] = K.hex(c).map(v => (v / 255) * (v / 255)));

  const AT = MD.Attacks && MD.Attacks.pose ? MD.Attacks : { pose: () => NOPOSE }, NOPOSE = { push: 0, side: 0, sx: 1, sy: 1, roll: 0, y: 0, atk: false };      // how enemies strike: js/gfx/attacks.js. The old test pages do without it
  const TV = MD.TradeView || null;                        // what his trade leaves behind: js/gfx/trades-art.js
  const GY = MD.Graveyard || null;                       // what stands and lives round the hole, and the moths: js/gfx/graveyard.js
  const EN = MD.Endings || null;                          // how they end: js/gfx/endings.js. Without it everybody dissolves
  const WALL = 1.25, EYE = 0.62, STAIRS = 1.9, ROOM_H = 1.8, BOSS_H = 2.35, CAMP = 'camp';
  const MAXL = 12, VIS_R = 4.5, VIS_N = 72;           // light visibility patches: 9 tiles wide, 8 samples a tile
  const DTYPE = { phys: '#e8d2ae', fire: '#ff8a3c', frost: '#8ad0ff', storm: '#ffe85a', venom: '#9ae04a', shadow: '#a070ff' };
  const BLOOD = { undead: '#8f3a3c', beast: '#b8242c', construct: '#a8a094', heretic: '#c02838', aberration: '#c060b0', demon: '#ff6a2c' };
  const CHIP = { undead: '#e6d8b4', beast: '#c9a48c', construct: '#b0a698', heretic: '#d8c4a0', aberration: '#d8a0b0', demon: '#6a3a40' };
  const TIERS = [ { px: 168, lights: 5, parts: 0.35, bloom: 0 }, { px: 208, lights: 8, parts: 0.6, bloom: 1 }, { px: 256, lights: 12, parts: 1, bloom: 1 }, { px: 330, lights: 12, parts: 1.2, bloom: 1 } ];

  let gl = null, canvas = null, lost = false, ready = false, hdr = false, hooked = false;
  let W = 2, H = 2, PXK = 1, DPR = 1, cssW = 0, cssH = 0;      // low-res size, device pixels per pixel, css scale
  let tier = 2, autoTier = true, slowT = 0, slowN = 0, sinceTier = 0, raiseAfter = 20, wanted = 60, raisedAt = 0;      // wanted: pictures a second app.js means to draw
  let time = 0, reduced = false, shakePref = 1;
  /* Pictures come 60, 30 or 5 times a second and dt is all the time since the last one. So: no constants per picture, only per second, and what is given off along a
     way is spread over the way. LONGEST: more than this in one go is a page that slept */
  const LONGEST = 0.25, times = n => floor(n) + (random() < n % 1 ? 1 : 0), perSec = (k, dt) => Math.pow(k, dt * 60);      // times: how often something that happens n times on average happens now. perSec: a factor meant for a 60th of a second

  /* ================================================================== shaders */
  const LIGHTING = `
  const int ML=${MAXL};
  uniform int uN; uniform vec4 uLP[ML]; uniform vec4 uLC[ML]; uniform vec2 uLO[ML];
  uniform mediump sampler2DArray uVis;
  uniform vec3 uEye,uAmbHi,uAmbLo,uFog; uniform float uFogD;
  float visible(int i, vec3 p, vec3 g){
    if(uLC[i].w<0.) return 1.;
    vec2 uv=(p.xz+g.xz*.1-uLO[i])/${(VIS_R * 2).toFixed(1)};
    if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.) return 0.;
    return texture(uVis,vec3(uv,uLC[i].w)).r;
  }
  /* diffuse light arriving at p; spec returns the wet highlights */
  vec3 lightAt(vec3 p, vec3 N, vec3 G, float gloss, float wrap, out vec3 spec){
    vec3 d=mix(uAmbLo,uAmbHi,N.y*.5+.5); spec=vec3(0.); vec3 V=normalize(uEye-p);
    for(int i=0;i<ML;i++){
      if(i>=uN) break;
      vec3 L=uLP[i].xyz-p; float r=uLP[i].w,d2=dot(L,L),a=1.-d2/(r*r);
      if(a<=0.) continue;
      a=a*a/((uLC[i].w<0.?.85:.32)+d2); L/=sqrt(d2)+1e-4;
      float nl=(dot(N,L)+wrap)/(1.+wrap); if(nl<=0.) continue;
      a*=visible(i,p,G); vec3 c=uLC[i].rgb*a; d+=c*nl;
      if(gloss>.02){ float h=max(0.,dot(N,normalize(L+V))); spec+=c*gloss*(pow(h,34.)*1.1+pow(h,7.)*.1); }
    }
    return d;
  }
  float fogAt(vec3 p){ float d=length(p-uEye)*uFogD; return 1.-exp(-d*sqrt(d)); }
  `;
  const VS_WORLD = `#version 300 es
  layout(location=0) in vec3 aP; layout(location=1) in vec3 aUV; layout(location=2) in vec4 aN;
  uniform mat4 uVP; out vec3 vP; out vec3 vUV; out vec4 vN;
  void main(){ vP=aP; vUV=aUV; vN=aN; gl_Position=uVP*vec4(aP,1.); }`;
  const FS_WORLD = `#version 300 es
  precision highp float; precision mediump sampler2DArray;
  in vec3 vP; in vec3 vUV; in vec4 vN; out vec4 o;
  uniform sampler2DArray uCol,uNor; uniform float uEmis,uMost; uniform vec3 uWarm;
  ${LIGHTING}
  void main(){
    // hard texels up close even at grazing angles: lean the mip choice toward the sharper axis
    vec2 tx=vUV.xy*64.; float da=dot(dFdx(tx),dFdx(tx)), db=dot(dFdy(tx),dFdy(tx)), lod=max(0.,.5*log2(mix(min(da,db),max(da,db),.12))-.2);
    vec4 c=textureLod(uCol,vUV,lod), n=textureLod(uNor,vUV,lod);
    vec3 G=normalize(vN.xyz), T,B;
    if(abs(G.y)>.5){ T=vec3(1.,0.,0.); B=vec3(0.,0.,1.); } else { T=normalize(vec3(G.z,0.,-G.x)); B=vec3(0.,-1.,0.); }
    vec2 q=n.xy*2.-1.; vec3 N=normalize(T*q.x+B*q.y+G*sqrt(max(.05,1.-dot(q,q))));
    vec3 alb=c.rgb*c.rgb, sp; float ao=vN.w;
    vec3 L=lightAt(vP,N,G,n.w,.08,sp);
    float m=max(L.r,max(L.g,L.b))/uMost; if(m>.5){ float k=(.5+.5*(1.-exp(1.-m*2.)))/m; L*=k; sp*=k; }      // pale walls take only so much light, or a lamp burns the drawing away
    vec3 col=alb*L*ao+sp*(alb*.5+.12)*ao+alb*c.a*uEmis;
    o=vec4(mix(col,uFog,fogAt(vP)),1.);
  }`;
  const VS_SPRITE = `#version 300 es
  layout(location=0) in vec2 aQ;                       // x -1..1, y 0..1
  uniform mat4 uVP; uniform vec3 uPos,uR,uU,uFw; uniform vec4 uSize; /* w,h,padU,padV */ uniform vec4 uLean; /* roll, squashX, squashY, z pull */
  out vec2 vUV; out vec3 vP; out vec2 vQ;
  void main(){
    vec2 e=vec2(aQ.x*(1.+uSize.z*2.), (aQ.y-.5)*(1.+uSize.w*2.)+.5);
    vUV=vec2(e.x*.5+.5,1.-e.y); vQ=e;
    vec2 q=vec2(e.x*.5*uSize.x*uLean.y, e.y*uSize.y*uLean.z);
    float c=cos(uLean.x), s=sin(uLean.x); q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);
    vP=uPos+uR*q.x+uU*q.y; gl_Position=uVP*vec4(vP+uFw*uLean.w,1.);
  }`;
  const FS_SPRITE = `#version 300 es
  precision highp float; precision mediump sampler2DArray;
  in vec2 vUV; in vec3 vP; in vec2 vQ; out vec4 o;
  uniform sampler2D uTex,uGlow; uniform int uPass; uniform vec2 uTexel;
  uniform vec4 uFlash,uTint,uAura,uCrack; uniform float uDis,uGlowK,uFogK,uBase,uSeed,uAlpha,uT; uniform vec3 uR,uFw,uVM; uniform float uIsVM;
  ${LIGHTING}
  float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+uSeed)*43758.5453); }
  float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  bool inside(vec2 u){ return u.x>=0.&&u.y>=0.&&u.x<=1.&&u.y<=1.; }
  float cov(vec2 u){ return inside(u)?texture(uTex,u).a:0.; }
  ${EN ? EN.GLSL : 'const vec4 uEnd=vec4(0.); vec3 endAt(vec2 d,vec2 S){ return vec3(d,1.); }'}
  void main(){
    vec4 t; vec2 px=floor(vUV/uTexel), uv=vUV; float lit=1.;
    if(uEnd.x>.5){                                         // he is on his way out: the square that lies here may come from somewhere else in the picture
      vec2 S=floor(1./uTexel+.5), gx=dFdx(vUV), gy=dFdy(vUV); vec3 e=endAt(vec2(px.x,S.y-1.-px.y),S); px=vec2(e.x,S.y-1.-e.y); uv=(px+.5)*uTexel; lit=e.z; t=e.x>=0.&&inside(uv)?textureGrad(uTex,uv,gx,gy):vec4(0.);
    } else t=inside(vUV)?texture(uTex,vUV):vec4(0.);
    float n=uDis>0.?vn(px*.16)*.7+h2(px)*.3:1.;
    if(uPass==0){
      if(t.a<.5||(uDis>0.&&n<uDis*1.05)) discard;
      if(uAlpha<1.&&h2(px+3.)>uAlpha) discard;
      vec3 c=t.rgb/t.a; vec3 alb=c*c, sp, L;
      if(uIsVM>.5){ L=uVM*(.72+.5*(1.-vUV.x)); sp=vec3(0.); }
      else {
        // a domed normal gives flat sprites a lit side and a shaded side
        vec3 N=normalize(uR*vQ.x*1.15+vec3(0.,(vQ.y-.35)*.9,0.)-uFw*.9);
        L=lightAt(vP-uFw*.12,N,vec3(0.),0.,.45,sp)+uBase*(uAmbHi+vec3(.05));
      }
      vec3 col=alb*L*lit; col=mix(col,uTint.rgb*(.25+dot(c,vec3(.4)))*lit,uTint.a); 
      if(uEnd.x>.5){                                       // fire climbs him from the feet: black behind it, glowing where it is. A demon is gone behind it
        bool dem=uEnd.x>5.5&&uEnd.x<6.5; float go=dem?uEnd.y*1.45-.12:uEnd.z; if(dem||go>0.){ float f=go-(1.-uv.y)-(floor(vn(px*.14)*6.)/6.-.5)*.3; if(dem&&f>0.) discard;
          if(dem?f>-.13:f>0.) col=dem&&f<-.07?mix(col,vec3(.03,.012,.01),.8):!dem&&f>.09?(h2(px+11.)>.8+f*.14?vec3(1.5,.42,.1):vec3(.075,.06,.058)*(.35+dot(c,vec3(.8)))*lit):h2(px+7.)>.3?vec3(2.2,.95,.25):vec3(1.3,.28,.06); } }
      if(uFlash.a>0.){ float rim=smoothstep(.25,1.05,abs(vQ.x)*.8+max(0.,vQ.y-.45)); col=col*(1.+uFlash.a*.9)+uFlash.rgb*uFlash.a*(.1+.5*dot(c,vec3(.33))+.4*rim); }  // a hit lights the edges and keeps the drawing
      if(uDis>0.&&n<uDis*1.05+.09) col=mix(col,vec3(2.2,1.25,.7),.8);
      if(uIsVM<.5) col=mix(col,uFog,fogAt(vP)*uFogK);
      o=vec4(col,1.);
    } else {
      vec3 g=vec3(0.); vec4 e=uEnd.x>.5?(t.a>.5?textureLod(uGlow,uv,0.):vec4(0.)):inside(vUV)?texture(uGlow,vUV):vec4(0.);
      g=e.rgb*e.rgb*uGlowK*(1.-uDis); if(uDis>0.&&n<uDis) g*=0.;
      if(uCrack.a>0.&&t.a>.5){ float k=abs(vn(px*.085+5.)-.5)+abs(vn(px*.21)-.5)*.14; if(k<.08*uCrack.a) g+=uCrack.rgb*(k<.045?1.15:.5)*(1.-uDis); }      // cracks with something behind them
      if(uAura.a>0.){
        float s=0.; for(int i=0;i<8;i++){ float a=float(i)*.785; vec2 d=vec2(cos(a),sin(a))*uTexel; s+=cov(vUV+d*2.)*1.6+cov(vUV+d*5.); }
        float w=.72+.28*sin(uT*4.+vUV.y*9.); g+=uAura.rgb*min(1.,s*.11)*(1.-t.a*.93)*w*uAura.a*(1.-uDis)*(1.-smoothstep(.95,.995,vUV.y));
      }
      if(uIsVM<.5) g*=1.-fogAt(vP)*.65;
      if(dot(g,vec3(1.))<.004) discard;
      o=vec4(g*uAlpha,0.);
    }
  }`;
  /* every particle, ring, beam, flame and shadow is a quad in one batch; `shape` picks the drawing */
  const VS_FX = `#version 300 es
  layout(location=0) in vec3 aP; layout(location=1) in vec2 aUV; layout(location=2) in vec4 aC; layout(location=3) in vec3 aS;
  uniform mat4 uVP; out vec2 vUV; out vec4 vC; out vec3 vS; out vec3 vP;
  void main(){ vUV=aUV; vC=aC; vS=aS; vP=aP; gl_Position=uVP*vec4(aP,1.); }`;
  const FS_FX = `#version 300 es
  precision highp float;
  in vec2 vUV; in vec4 vC; in vec3 vS; in vec3 vP; out vec4 o;
  uniform float uT,uFogD,uFogOn; uniform vec3 uEye;
  float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  void main(){
    int s=int(vS.x+.5); float p=vS.y, r=length(vUV), a=1.; vec2 u=vUV; vec3 c=vC.rgb;
    if(s==1) { a=max(0.,1.-r); a*=a; }
    else if(s==2) {
      float N=floor(p), w=fract(p);
      if(N>.5){ vec2 q=floor(u*N); w=max(w*.6,.6/N); a=step(abs(length((q+.5)/N)-(1.-w)),w)*step(h2(q+N),vC.a*1.7); c*=.7+.7*h2(q+3.); }      // N whole squares from the middle to the rim, which drop out one by one
      else { a=1.-smoothstep(0.,p,abs(r-(1.-p))); a*=.65+.35*vn(vec2(atan(u.y,u.x)*5.,uT*3.)); }
    }
    else if(s==16) {                                       // an arrow on a 9 by 9 grid, dark round the edge
      vec2 g=floor((u*.5+.5)*9.); float X=abs(g.x-4.), Y=8.-g.y; bool hd=Y<4.5&&X<Y+.5, st=Y>4.5&&X<1.5; if(!hd&&!st) discard;
      bool rim=hd?(X>Y-.5||(Y>3.5&&X>1.5)):(X>.5||Y>7.5); c=rim?c*vec3(.75,.42,.3):mix(c,vec3(1.5,1.35,.8),Y<3.5?.4:.05);
    }
    else if(s==17) {                                       // a column of squares, thick at the foot, climbing a row at a time
      vec2 g=floor((u*.5+.5)*vec2(11.,26.)); float X=abs(g.x-5.)/5.5, y=g.y/26., q=(1.-X)*(1.-y); a=step(h2(vec2(g.x+floor(p)*13.,floor(g.y-uT*15.))),q*1.35)*(q>.5?1.:q>.24?.62:.34)*.8; c=mix(c,vec3(1.5),step(.62,q)*.6);
    }
    else if(s==3) { float q=abs(u.x*u.y)*16.+r*.62; a=step(q,.6); c=mix(c,vec3(2.4),step(q,.3)); }
    else if(s==4) { a=step(abs(u.x)*1.1+abs(u.y),1.); c*=.75+.7*step(u.x,0.); }
    else if(s==5) { a=1.-smoothstep(.15,1.,r+(vn(u*2.3+p*9.+uT*.25)-.5)*.9); }
    else if(s==6) {
      float y=u.y*.5+.5, w=(vn(vec2(u.x*1.6+p*17.,y*2.4-uT*3.4))-.5)*.75*y+(vn(vec2(p*5.,uT*5.))-.5)*.3*y;
      float f=1.-abs(u.x+w)/(.62*pow(1.-y,.65)*(.35+.65*smoothstep(0.,.16,y))+.001)-y*.1;
      a=step(.06,f); float h=f*1.2-y*.55; vec3 b0=c; c=mix(b0*vec3(.5,.3,.3),b0*.85,step(.1,h)); c=mix(c,b0*.9+vec3(.2,.17,.05),step(.36,h)); c=mix(c,b0*.7+vec3(.5,.46,.2),step(.66,h));
    }
    else if(s==7) { float d=abs(u.y); a=exp(-d*d*8.)*.45; c=mix(c,c*.4+vec3(.95),step(d,.2)); a=max(a,step(d,.2)); }
    else if(s==8) {
      vec2 q=u+vec2(0.,.45); float R=length(q), g=atan(q.x,q.y), hd=mix(-1.4,1.9,min(1.,p*1.7)), th=.26*(1.-abs(g)/1.35)*(1.-smoothstep(hd-.7,hd,g))+.001, q1=(1.32-R)/th;
      a=step(0.,q1)*step(q1,1.)*step(abs(g),1.3)*step(g,hd)*smoothstep(hd-1.9,hd-.3,g)*(1.-smoothstep(.55,1.,p)); a*=floor((1.-q1)*4.+1.)/4.;   // bright edge outside, stepped fade inside, pointed at both ends
      c=mix(c,vec3(2.2),step(q1,.24));
    }
    else if(s==9) { float y=u.y*.5+.5; a=exp(-u.x*u.x*5.)*(1.-smoothstep(.55,1.,abs(u.x)))*(1.-y)*smoothstep(0.,.07,y)*(.5+.5*vn(vec2(u.x*6.+p*8.,y*3.-uT*3.)))*.6; }
    else if(s==10) { a=1.-smoothstep(.2,1.,r); }
    else if(s==11) {
      float g=atan(u.y,u.x)+uT*p, k=abs(r-.9)<.05||abs(r-.62)<.035?1.:0.; float m=abs(fract(g/6.2832*5.)-.5)*2.;
      k=max(k,step(abs(r-(.32+.3*m)),.045)); k=max(k,step(abs(fract(g/6.2832*20.)-.5),.12)*step(.68,r)*step(r,.84)); a=k;
    }
    else if(s==12) { a=step(r,1.)*(step(.72,r)+.18)+step(length(u-vec2(-.35,.35)),.22); a=min(a,1.); }
    else if(s==13) { a=(1.-smoothstep(.3,1.,abs(u.y)))*(1.-smoothstep(.2,1.,abs(u.x))); }
      else if(s==14) {                                       // loot pillar: hot core, rising streaks, a pool of light at the foot
        float y=u.y*.5+.5, x2=u.x*u.x, core=exp(-x2*70.)*(.3+.7*smoothstep(.1,.42,y)), body=exp(-x2*8.)*(.35+.4*vn(vec2(u.x*5.+p*9.,y*4.-uT*2.4)));
        float st=step(.7,vn(vec2(floor(u.x*12.)*3.7+p*31.,y*5.-uT*3.6)))*exp(-x2*6.)*.55;
        a=(core+body+st)*(1.-smoothstep(.45,1.,y))*(1.-smoothstep(.75,1.,abs(u.x)))+exp(-y*16.)*exp(-x2*3.5)*.5*(1.-smoothstep(.7,1.,abs(u.x))); c=mix(c,vec3(dot(c,vec3(.45))+.6),core*.75);
      }
      else if(s==15) { float g=atan(u.y,u.x), q=.5+.5*cos(g*7.+uT*.8+p)*cos(g*3.-uT*.5); a=q*q*q*(1.-smoothstep(.08,1.,r))+pow(max(0.,1.-r),5.)*.6; }
      else if(s==18){                                        // a coin that turns
        vec2 g=floor((u*.5+.5)*7.)-3.; float w=floor(abs(cos(uT*9.+p*6.28))*3.+.5); if(abs(g.x)>w||abs(g.x)+abs(g.y)>4.5) discard; c*=g.x<-w*.3||g.y>1.5?1.5:g.x>w*.5?.5:1.;
      }
      else if(s>=19&&s<=23){                                 // the marks of js/gfx/attacks.js. p: a seed and, behind the point, how far it is. They go out square by square
        float q=fract(p), sd=floor(p), k=0., e=0.; vec2 N=s==19?vec2(40.):s==20?vec2(56.,44.):s==21?vec2(36.):s==22?vec2(44.):vec2(48.,40.), g=floor((u*.5+.5)*N), m=g-(N-1.)*.5;
        if(s==19){                                           // three cuts from top to bottom
          float y=1.-(g.y+.5)/40.; for(int i=0;i<3;i++){ float f=float(i), t=clamp((y-.05-abs(f-1.)*.07)/.86,0.,1.), w=sin(t*3.1416)*(i==1?3.1:2.4), d=abs(m.x-(f-1.)*10.5-(y-.5)*17.-sin(y*4.+f)*1.3); if(d<w&&y<q*7.){ k=1.; e=max(e,d<w*.42?1.:0.); } }
          c=e>.5?c*.6+vec3(1.,.9,.75):c*.55;
        } else if(s==20){                                    // two rows of teeth that shut
          float o=1.-min(1.,q*5.5); o=o*o*13.; float X=abs(m.x), arch=X*X*.0115, L=17.-X*.2, x1=abs(mod(g.x,8.)-3.5), x2=abs(mod(g.x+4.,8.)-3.5), d1=39.-arch+o-g.y, d2=g.y-4.-arch+o, l1=L*(1.-x1/4.6), l2=L*(1.-x2/4.6);
          if(X<27.){ bool a1=d1>=0.&&d1<l1, a2=d2>=0.&&d2<l2; if(a1||a2){ k=1.; float d=a1?d1:d2, l=a1?l1:l2, xx=a1?x1:x2; e=d>l-2.4||xx>3.?0.:1.; vec3 bone=mix(vec3(.95,.8,.56),c,.18)*(.45+.6*d/L)*(m.x<0.?1.:.86); c=e>.5?bone:c*.1; } else if((d1<0.&&d1>-3.)||(d2<0.&&d2>-3.)){ k=1.; c*=.45; } }
        } else if(s==21){                                    // a splash, and what runs down from it
          float r=length(m)/18., an=atan(m.y,m.x), R=(.38+.62*vn(vec2(cos(an),sin(an))*2.1+sd*3.7))*min(1.,q*8.), l=step(.5,h2(vec2(g.x,sd)))*(3.+q*14.*h2(vec2(g.x,sd+4.)));
          if(r<R) k=1.; else if(m.y<0.&&abs(m.x)<R*11.&&-m.y<R*9.+l) k=1.; e=r<R-.2?1.:0.; c=e>.5?(length(m-vec2(-3.,3.))<2.6?c+.7:c):c*.42;
        } else if(s==22){                                    // a star of cracks
          float r=length(m)/22., ai=atan(m.y,m.x)/6.2832*9.+h2(vec2(sd,1.)), cl=mod(floor(ai),9.), R=(.42+.58*h2(vec2(cl,sd)))*min(1.,q*9.), w=abs(fract(ai)-.5+(h2(vec2(floor(r*7.)+cl,sd))-.5)*.3)*r*15.;
          if(r<R&&w<1.7*(1.-r/R)+.45||r<.13*min(1.,q*12.)) k=1.; c=r<R*.5?c*.6+vec3(.5,.43,.33):c*.8;
        } else {                                             // four fingers that come in from the side. q: how far
          float x=g.x, far=q*46.; e=-1.; for(int i=0;i<4;i++){ float f=float(i), l=far*(i==1?1.:i==2?.95:i==0?.86:.72), b=5.+f*9.6, u2=x/48., y=b+(19.5-b)*.45*u2*u2+(i==0?3.:i==3?-2.:1.)*sin(u2*5.), kn=max(0.,1.-abs(mod(l-x,15.)-13.)*.3), w=3.9-u2*1.1+kn*.9, t=l-x; w*=clamp(t/6.,0.,1.); float dy=g.y-y; if(x<l&&abs(dy)<w){ k=1.; e=t<6.5?3.:dy<-w*.45?0.:dy>w*.4?2.:1.; if(t>=6.5&&kn>.75&&abs(dy)<w*.4) e=.5; } }
          c=e>2.5?vec3(.9,.78,.56)*(.5+.5*step(0.,m.x)):c*(e>1.5?.62:e>.9?.27:e>.4?.13:.05);      // nails, then lit from above, with a crease at every joint
        }
        if(k<.5||h2(g+3.)>vC.a) discard; a=1./max(vC.a,.01);
      }
      else if(s==24){                                        // where it will land: four corners, and a chequered square that fills them
        vec2 h=floor((u*.5+.5)*16.), g=abs(h-7.5); float m=max(g.x,g.y), f=fract(p)*8.; a=m>7.&&min(g.x,g.y)>2.?1.:abs(m-floor(f)-.5)<.1&&f>1.?.85:m<f&&mod(h.x+h.y,2.)<.5?.38:0.;
      }
      else if(s==25){                                        // the same for a wide swing: a band round him that fills from one end
        vec2 g=floor((u*.5+.5)*vec2(40.,20.)), d=vec2(g.x-19.5,g.y+.5)/20.; float r=length(d), an=atan(d.x,d.y)/1.32, f=fract(p)*2.-1.; if(r<.6||r>1.||abs(an)>1.) discard;
        a=r<.65||r>.95||abs(an)>.95?.8:abs(an-f)<.05?1.:an<f&&mod(g.x+g.y,2.)<.5?.42:0.;
      }
    a*=vC.a; if(a<.012) discard;
    if(uFogOn>.5){ float d=length(vP-uEye)*uFogD; a*=exp(-d*sqrt(d)*.8); }
    o=vec4(c*a,a*(1.-vS.z));
  }`;
  const VS_FULL = `#version 300 es
  out vec2 vUV; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); vUV=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
  const FS_BRIGHT = `#version 300 es
  precision highp float; in vec2 vUV; out vec4 o; uniform sampler2D uTex; uniform vec2 uStep; uniform float uDec;
  void main(){ vec3 s=vec3(0.); for(int i=0;i<4;i++){ vec2 d=vec2(i&1,i>>1)*2.-1.; vec3 c=texture(uTex,vUV+d*uStep).rgb*uDec; float l=max(c.r,max(c.g,c.b)); s+=min(c,vec3(6.))*smoothstep(.45,1.5,l); } o=vec4(s*.25/uDec,1.); }`;
  const FS_BLUR = `#version 300 es
  precision highp float; in vec2 vUV; out vec4 o; uniform sampler2D uTex; uniform vec2 uStep;
  void main(){ vec3 s=texture(uTex,vUV).rgb*.2; s+=(texture(uTex,vUV+uStep*1.4).rgb+texture(uTex,vUV-uStep*1.4).rgb)*.23; s+=(texture(uTex,vUV+uStep*3.3).rgb+texture(uTex,vUV-uStep*3.3).rgb)*.12; s+=(texture(uTex,vUV+uStep*5.4).rgb+texture(uTex,vUV-uStep*5.4).rgb)*.05; o=vec4(s,1.); }`;
  const FS_POST = `#version 300 es
  precision highp float; out vec4 o; uniform sampler2D uTex,uBloom,uWipe; uniform vec4 uRim,uEdge; uniform vec2 uLow; uniform float uK,uDec,uBloomK,uExpo,uHurt,uLow2,uFade,uT,uGrey,uWiped; uniform vec3 uFadeC,uFlashC,uGrade; uniform float uFlashA;
  float bayer(ivec2 p){ int x=p.x&3,y=p.y&3; int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[y*4+x])+.5)/16.; }
  float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){
    ivec2 p=ivec2(gl_FragCoord.xy/uK); vec2 uv=(vec2(p)+.5)/uLow; float b=bayer(p);
    vec3 c=texelFetch(uTex,min(p,ivec2(uLow)-1),0).rgb*uDec;
    if(uBloomK>0.) c+=texture(uBloom,uv).rgb*uDec*uBloomK;
    c+=uFlashC*uFlashA; c*=uExpo;
    c=1.-exp(-c*1.4); c=sqrt(c);                                   // soft shoulder, back to display space
    float l=dot(c,vec3(.3,.56,.14)); c=max(vec3(0.),mix(vec3(l),c,1.16-uGrey)); c=mix(c,c*c*(3.-2.*c),.55); c+=uGrade*(1.-l)*.05;
    vec2 q=uv*2.-1.; float v=dot(q,q); c*=1.-.34*smoothstep(.35,2.,v);
    if(uHurt>.004){                                                // struck: the edge takes the colour of the damage, and each kind has squares of its own
      float n=0.; vec2 f=vec2(p); int k=int(uEdge.a+.5);
      if(k==1) n=(h2(floor(f/vec2(4.,7.)-vec2(0.,floor(uT*16.))))-.4)*1.1-q.y*.3; else if(k==2) n=(h2(floor(f/7.))-.45)*1.2*step(.3,v); else if(k==3) n=(h2(floor(f/vec2(13.,3.))+floor(uT*18.))-.5)*1.5; else if(k==4) n=(h2(floor(f/vec2(5.,60.)))-.4)*1.1+q.y*.35; else if(k==5) n=(h2(floor((f+vec2(0.,uT*9.))/11.))-.5)*1.;
      c=mix(c,uEdge.rgb*(.35+l),smoothstep(.45,1.75,v+n*smoothstep(.2,1.,v)+(b-.5)*.35)*uHurt);
    }
    c=mix(c,vec3(.55,.06,.05)*(.3+l),smoothstep(.7,2.1,v+(b-.5)*.3)*uLow2);
    float L=30.; c=floor(c*L+b)/L;
    if(uFade>0.){                                                  // one of the wipes of js/gfx/wipes.js, or plain dots
      if(uWiped<.5) c=mix(c,uFadeC,step(b*.92+.04,uFade));
      else { vec3 m=texelFetch(uWipe,ivec2(p.x,int(uLow.y)-1-p.y),0).rgb; float d=m.r-uFade;
        if(d<=0.||(uFade>=m.g&&uFade<m.b)) c=uFadeC; else if(d<uRim.a) c=mix(c,uRim.rgb*(d<uRim.a*.45?1.:.62),step(b,d<uRim.a*.45?1.:.6)); }
    }
    o=vec4(c,1.);
  }`;
  const FS_SKY = `#version 300 es
  precision highp float; in vec2 vUV; out vec4 o; uniform vec3 uR,uU,uF; uniform vec2 uTan; uniform float uT,uEnc;
  float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  float fb(vec2 p){ return vn(p)*.5+vn(p*2.1)*.27+vn(p*4.3)*.15+vn(p*9.)*.08; }
  void main(){
    vec2 q=(vUV*2.-1.)*uTan; vec3 d=normalize(uF+uR*q.x+uU*q.y); float az=atan(d.x,-d.z), el=d.y;
    vec3 c=mix(vec3(.052,.03,.075),vec3(.006,.008,.03),smoothstep(-.02,.6,el)); c+=vec3(.05,.085,.075)*exp(-max(0.,el)*9.);
    vec2 g=vec2(az*58.,el*58.); vec2 id=floor(g); float s=h2(id); vec2 f=fract(g)-.5-(vec2(h2(id+7.),h2(id+3.))-.5)*.6;
    float cl=smoothstep(.42,.75,fb(vec2(az*2.2+uT*.012,el*5.)));
    if(s>.935) c+=vec3(.9,.95,1.)*step(max(abs(f.x),abs(f.y)),s>.985?.16:.09)*(.35+.65*sin(uT*(1.+s*3.)+s*90.)*.5+.3)*smoothstep(.08,.3,el);
    vec3 m=normalize(vec3(.3,.31,-1.)); float md=dot(d,m), mr=acos(clamp(md,-1.,1.));
    c+=vec3(.55,.62,.5)*(exp(-max(0.,mr-.1)*7.)*.24+.035*step(mr,.19)+.03*step(mr,.15)); const float MR=.108;      // two rings in the haze round it
    if(mr<MR){                                             // seas and craters in flat tones, darker towards the rim
      vec3 mx=normalize(cross(m,vec3(0.,1.,0.))), my=cross(mx,m); vec2 p=vec2(dot(d,mx),dot(d,my))/MR; float R=length(p), a=fb(p*1.5+vec2(3.1,7.3))+.1*vn(p*9.), t=a>.64?.34:a>.55?.5:a>.46?.66:.8;
      for(int i=0;i<7;i++){ float k=float(i); vec2 o=p-vec2(h2(vec2(k,2.))-.5,h2(vec2(k,5.))-.5)*1.5; float r=.07+.12*h2(vec2(k,9.)), l=length(o)/r; if(l<1.) t=l>.66?(o.x-o.y<0.?.94:.38):t*.78; }
      t*=R>.93?.62:R>.8?.82:1.; c=vec3(1.,.97,.76)*t; }
    c=mix(c,vec3(.075,.07,.105)+vec3(.25,.27,.2)*exp(-mr*5.),cl*.66*smoothstep(0.,.12,el));
    float th=fb(vec2(az*2.6-uT*.03,el*17.+sin(az*3.)*1.5)); th=(step(.53,th)*.3+step(.6,th)*.3)*smoothstep(.1,.2,el)*(1.-smoothstep(.5,.7,el)); c=mix(c,vec3(.06,.058,.095)+vec3(.3,.31,.24)*exp(-mr*6.),th);      // thin clouds, two steps thick, that slide across it
    float st=mod(uT,19.)/.8, sn=floor(uT/19.); if(st<1.){ vec2 v=normalize(vec2(h2(vec2(sn,1.))>.5?1.:-1.,-.42)), o=vec2(az,el)-vec2(h2(vec2(sn,3.))*1.1-.55,.5+.1*h2(vec2(sn,4.)))-v*st*.55; float l=-dot(o,v); if(abs(o.x*v.y-o.y*v.x)<.0036&&l>0.&&l<.17) c+=vec3(.9,.95,.85)*(1.-l/.17)*(1.-st*st); }      // a shooting star now and then
    float tr=.045+.05*vn(vec2(az*7.,1.))+.05*vn(vec2(az*19.,4.))+.02*vn(vec2(az*61.,2.)); // far treeline
    tr=max(tr,step(abs(az+.62),.05)*.17); tr=max(tr,(1.-abs(az+.62)/.03)*.1+.17-step(.03,abs(az+.62)));   // chapel tower and spire
    tr=max(tr,step(abs(az+.5),.115)*(.12-abs(az+.5)*.3)); 
    if(el<tr) { c=vec3(.012,.013,.024)+vec3(.02,.034,.034)*exp(-max(0.,el)*20.); vec2 w=vec2(az+.62,el-.12); if(abs(w.x)<(w.y>.011?.006:.012)&&abs(w.y)<.018) c=abs(w.x)<.0016||abs(w.y-.002)<.0016?vec3(.1,.05,.03):vec3(1.1,.62,.2); }
    o=vec4(c*uEnc,1.);
  }`;

  /* ================================================================== GL plumbing */
  let P = {}, quadVAO, emptyVAO, visTex, dummyVis;
  const FB = {};                                        // scene, bloomA, bloomB: {fb,tex,w,h}
  const vp = new Float32Array(16), orthoM = new Float32Array(16);
  /* asking how a compile went makes the browser finish it, so start them all first and ask afterwards */
  const making = [];
  function program(name, vs, fs) {
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); making.push([name, p, a, b]);
  }
  function finishProgram([name, p, a, b]) {
    for (const x of [a, b]) if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(name + ' shader: ' + gl.getShaderInfoLog(x));
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(name + ' link: ' + gl.getProgramInfoLog(p));
    gl.deleteShader(a); gl.deleteShader(b); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); }
    P[name] = { p, u };
  }
  function target(name, w, h, depth) {
    let t = FB[name]; if (t && t.w === w && t.h === h) return t;
    if (t) { gl.deleteFramebuffer(t.fb); gl.deleteTexture(t.tex); if (t.rb) gl.deleteRenderbuffer(t.rb); }
    t = FB[name] = { w, h, fb: gl.createFramebuffer(), tex: gl.createTexture(), rb: null };
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.tex);
    if (hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
    if (depth) { t.rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, t.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, t.rb); }
    return t;
  }
  function setupGL() {
    P = {}; making.length = 0; for (const k in FB) delete FB[k]; sprites.clear(); biomeTex.clear(); mesh = null; campMesh = null; meshKey = null;
    hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    if (hdr) { target('probe', 4, 4); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) hdr = false; gl.deleteFramebuffer(FB.probe.fb); gl.deleteTexture(FB.probe.tex); delete FB.probe; }
    program('world', VS_WORLD, FS_WORLD); program('sprite', VS_SPRITE, FS_SPRITE); program('fx', VS_FX, FS_FX);
    program('bright', VS_FULL, FS_BRIGHT); program('blur', VS_FULL, FS_BLUR); program('post', VS_FULL, FS_POST); program('sky', VS_FULL, FS_SKY);
    making.splice(0).forEach(finishProgram);
    emptyVAO = gl.createVertexArray(); quadVAO = gl.createVertexArray(); gl.bindVertexArray(quadVAO);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 0, 1, 0, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    dummyVis = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, dummyVis); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R8, 1, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([255])); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    visTex = null; decals.init(); fx.init(); screen.init(); near.init();
    gl.clearColor(0, 0, 0, 1); gl.disable(gl.CULL_FACE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    ready = true; prime();
  }
  /* Direct3D compiles a shader on its first draw: get that over with while the title is still up */
  function prime() {
    target('scene', 8, 8, true); gl.viewport(0, 0, 8, 8); gl.bindVertexArray(emptyVAO); for (let i = 0; i < 4; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); } gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D_ARRAY, dummyVis);
    for (const k in P) { gl.useProgram(P[k].p); if (P[k].u.uVis) { gl.uniform1i(P[k].u.uVis, 4); if (P[k].u.uCol) { gl.uniform1i(P[k].u.uCol, 4); gl.uniform1i(P[k].u.uNor, 4); } } if (k === 'post') gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.finish();
  }

  /* ---------- textures ---------- */
  const MOST = 0.42;                                   // see uMost in FS_WORLD: the lower, the sooner pale walls stop getting lighter
  const biomeTex = new Map();                           // key -> {col, nor}
  function texArray(set, field) {
    const n = set.layers.length, S = set.size, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 7, gl.RGBA8, S, S, n); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    for (let i = 0; i < n; i++) gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, S, S, 1, gl.RGBA, gl.UNSIGNED_BYTE, set.layers[i][field]);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAX_LOD, 3.5);
    return t;
  }
  function biomeTextures(key) {
    let t = biomeTex.get(key); if (t) return t;
    if (biomeTex.size > 3) { const k = biomeTex.keys().next().value, o = biomeTex.get(k); if (k !== CAMP) { gl.deleteTexture(o.col); gl.deleteTexture(o.nor); biomeTex.delete(k); } }
    const set = key === CAMP ? MD.Textures.camp() : MD.Textures.get(key);
    t = { col: texArray(set, 'col'), nor: texArray(set, 'nor'), pale: set.pale || 0 }; biomeTex.set(key, t); return t;
  }
  const sprites = new Map();
  /* upload a {w,h,color,glow} sprite under a key; returns {tex,glow|null,w,h,scale} */
  function upload(key, s) {
    const mk = c => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
    };
    let lit = false; if (s.glow) { const d = s.glow.getContext('2d').getImageData(0, 0, s.w, s.h).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) { lit = true; break; } }
    const o = { w: s.w, h: s.h, scale: s.scale || 0, tip: s.tip || null, grip: s.grip || null, worn: s.worn || '', tex: mk(s.color), glow: lit ? mk(s.glow) : null, body: s.body && EN ? EN.measure(s) : null }; sprites.set(key, o); return o;
  }
  /* Painting a sprite costs 5 to 25 ms, so only a little is painted per frame. When the frame's budget is spent, sprite()
     returns null and the caller shows another frame or skips it; the warm-up queue catches up behind the fade. */
  let paintLeft = 1e9;
  /* fetch + cache; `make` returns a sprite or null/throws, in which case the fallback is used */
  function sprite(key, make, fallback) {
    let s = sprites.get(key); if (s) return s; if (paintLeft <= 0) return null; let d = null; const t0 = performance.now();
    try { d = make(); } catch (e) { if (root.console) console.warn('sprite ' + key, e); }
    if (!d || !d.color) d = fallback(); s = upload(key, d); paintLeft -= performance.now() - t0; return s;
  }
  const enemySprite = (id, frame, fam) => sprites.get(id + frame) || sprite(id + frame, () => { const s = MD.Sprites.get(id, frame); return s && { w: s.w, h: s.h, color: s.color, glow: s.glow, scale: MD.Sprites.info(id).scale, body: frame === 'idle0' }; }, () => fallbackEnemy(id, fam, frame));
  /* props flicker (frame), come in several looks (id + number) and burn in the biome's colour */
  const propSprite = (id, frame, flame) => { const k = 'p/' + id + '/' + (frame || 0) + (flame || ''); return sprites.get(k) || sprite(k, () => MD.Props && MD.Props.get(id, frame || 0, flame), () => fallbackProp(id)); };
  const nVariants = {}, nFrames = {};
  const variants = id => nVariants[id] || (nVariants[id] = MD.Props && MD.Props.variants ? max(1, MD.Props.variants(id).length) : 1);
  const frames = id => nFrames[id] || (nFrames[id] = MD.Props && MD.Props.frames ? max(1, MD.Props.frames(id)) : 1);
  const flameFrame = (id, seed) => { const n = frames(id); return n < 2 ? 0 : floor(time * 8 + seed * 7) % n; };
  const gySprite = (id, f) => { const k = 'g/' + id + f; return sprites.get(k) || sprite(k, () => GY.sprite(id, f), () => OWN.spirit()); };
  const ownSprite = id => sprites.get('o/' + id) || sprite('o/' + id, () => OWN[id](), () => OWN.spirit());

  /* ================================================================== built-in sprites */
  const FAMC = { undead: '#9ab07a', beast: '#8a6a52', construct: '#8c8478', heretic: '#7a4a6c', aberration: '#a05a78', demon: '#a0382c' };
  function fallbackEnemy(id, fam, frame) {
    const c = FAMC[fam] || FAMC.undead, at = frame === 'attack' ? 6 : 0, by = frame === 'idle1' ? 2 : 0;
    const s = K.draw(80, 100, p => { p.mirror(40, () => { p.limb(48, 74, 52, 96, 7, 5, c, { dark: 0.3 }); p.limb(56, 46 + by, 70, 66 - at * 3, 6, 4, c); }); p.blob([[40, 30], [60, 42], [58, 78], [40, 84], [22, 78], [20, 42]], c, { bevel: 14 }); p.ellipse(40, 24 + by, 17, 16, c, { bevel: 12, light: 0.1 }); p.ellipse(40, 32 + by, 8, 3 + at * 0.6, '#20101a', { bevel: 0 }); p.glow(33, 22 + by, 2.4, '#ffcf5a', 7); p.glow(47, 22 + by, 2.4, '#ffcf5a', 7); });
    s.scale = 0.95; return s;
  }
  function fallbackProp(id) {
    const D = {
      torch: [32, 48, 0.46, p => { p.limb(16, 46, 16, 24, 3, 4, '#5a3c2c'); p.rect(9, 20, 14, 6, '#6c6468', { sheen: 0.6 }); }],
      brazier: [48, 56, 0.6, p => { p.mirror(24, () => p.limb(28, 34, 38, 54, 2, 2, '#4a4048')); p.blob([[6, 22], [42, 22], [34, 38], [14, 38]], '#5c5058', { sheen: 0.5 }); p.ellipse(24, 22, 17, 3, '#ff8a3c', { bevel: 0 }); p.glow(24, 21, 6, '#ffb050', 16); }],
      campfire: [64, 40, 0.42, p => { for (const a of [[10, 36, 50, 26], [54, 36, 14, 26], [32, 38, 32, 24]]) p.limb(a[0], a[1], a[2], a[3], 4, 3, '#6a4632'); for (let i = 0; i < 7; i++) p.ellipse(6 + i * 9, 37, 5, 4, '#7c7470', { bevel: 4 }); }],
      tombstone: [48, 60, 0.62, p => { p.part('#8d8a90', c => { c.moveTo(8, 60); c.lineTo(8, 22); c.arc(24, 22, 16, PI, 0); c.lineTo(40, 60); }, { bevel: 5 }); p.line([[16, 26], [32, 26]], 2, '#4c4852'); p.line([[24, 18], [24, 40]], 2, '#4c4852'); }],
      chest: [64, 48, 0.46, p => { p.rect(6, 20, 52, 26, '#8a5a34', { bevel: 6 }); p.rect(6, 10, 52, 14, '#9c683c', { bevel: 7 }); p.rect(28, 18, 8, 12, '#d9b25f', { sheen: 0.8 }); }],
      chestopen: [64, 60, 0.56, p => { p.rect(6, 2, 52, 20, '#6c4428', { bevel: 6 }); p.rect(6, 32, 52, 26, '#8a5a34', { bevel: 6 }); p.glow(32, 30, 8, '#ffd060', 26); }],
      shrine: [52, 72, 0.85, p => { p.rect(8, 58, 36, 14, '#8d8478'); p.rect(16, 24, 20, 36, '#9c9488', { bevel: 6 }); p.ellipse(26, 18, 11, 12, '#9c9488', { bevel: 8 }); p.glow(26, 18, 4, '#63d3b4', 16); }],
      trapspikes: [72, 40, 0.4, p => { for (let i = 0; i < 6; i++) p.poly([[4 + i * 12, 40], [9 + i * 12, 6 + (i & 1) * 6], [14 + i * 12, 40]], '#a8a0a4', { sheen: 0.7, bevel: 3 }); }],
      pillar: [44, 128, 1.25, p => { p.rect(8, 0, 28, 128, '#8d8478', { bevel: 12 }); p.rect(2, 0, 40, 10, '#9c9488'); p.rect(2, 114, 40, 14, '#9c9488'); }]
    };
    D.shrineused = [52, 72, 0.85, p => { p.rect(8, 58, 36, 14, '#7d7478'); p.rect(16, 24, 20, 36, '#7c747c', { bevel: 6 }); p.ellipse(26, 18, 11, 12, '#7c747c', { bevel: 8 }); }];
    D.cache = D.chest;
    const d = D[id] || [48, 36, 0.32, p => { p.blob([[6, 34], [14, 16], [28, 10], [42, 20], [44, 34]], '#7c6c64', { bevel: 9 }); p.limb(12, 30, 34, 22, 2.4, 2.4, '#d9c9a4', { bevel: 2 }); }];
    const s = K.draw(d[0], d[1], d[3]); s.scale = d[2]; return s;
  }
  const OWN = {
    spirit() { const s = K.draw(40, 48, p => { p.blob([[20, 22], [30, 28], [26, 40], [22, 47], [18, 40], [10, 30]], '#4f8a80', { bevel: 6, dark: 0.1 }); p.ellipse(20, 16, 12, 12, '#dfe8cc', { bevel: 9 }); p.rect(14, 24, 12, 7, '#dfe8cc', { bevel: 3 }); p.ellipse(15, 17, 3.4, 4, '#16302e', { bevel: 0 }); p.ellipse(25, 17, 3.4, 4, '#16302e', { bevel: 0 }); p.line([[17, 26], [17, 31]], 1, '#5c7468'); p.line([[20, 26], [20, 31]], 1, '#5c7468'); p.line([[23, 26], [23, 31]], 1, '#5c7468'); p.glow(15, 17, 1.6, '#63ffd0', 8); p.glow(25, 17, 1.6, '#63ffd0', 8); }, { outline: '#0c2624' }); s.scale = 0.3; return s; },
    spade() { const s = K.draw(120, 140, p => { p.limb(112, 138, 46, 50, 5, 4, '#8a5c3c', { bevel: 4 }); p.blob([[52, 58], [34, 60], [8, 30], [6, 6], [30, 4], [58, 32], [62, 48]], '#9a98a4', { sheen: 0.7, bevel: 7 }); p.line([[14, 14], [46, 50]], 2, '#5c5866'); p.ellipse(100, 122, 9, 8, '#c9977c', { bevel: 5 }); }); s.scale = 0.7; return s; },
    lantern() { const s = K.draw(70, 100, p => { p.line([[35, 6], [20, 26]], 2, '#4a4048'); p.line([[35, 6], [50, 26]], 2, '#4a4048'); p.poly([[18, 34], [35, 20], [52, 34]], '#6a5c60', { sheen: 0.5 }); p.rect(18, 34, 34, 42, '#c98a44', { bevel: 3 }); p.rect(14, 76, 42, 10, '#6a5c60', { sheen: 0.5 }); p.rect(17, 34, 4, 42, '#5a4c50'); p.rect(49, 34, 4, 42, '#5a4c50'); p.rect(33, 34, 3, 42, '#5a4c50'); p.glow(28, 56, 7, '#ffcf80', 26); p.glow(42, 56, 7, '#ffcf80', 26); }); s.scale = 0.42; return s; },
    post() { const n = K.noise(5), s = K.draw(72, 150, p => { p.limb(20, 149, 22, 14, 5, 4, '#6e4d38', { tex: n }); p.limb(18, 20, 56, 16, 3.4, 2.6, '#6e4d38', { tex: n }); p.limb(22, 42, 40, 20, 2.4, 2, '#5c4030'); p.line([[53, 18], [53, 29]], 1.6, '#4a4048'); }); s.scale = 1.75; return s; },
    postlamp() { const s = K.draw(34, 52, p => p.with({ x: -36, y: -28 }, () => { p.part('#4a4048', c => { c.lineWidth = 1.6; c.arc(53, 30, 2, 0, 7); c.stroke(); return 'stroked'; }, { bevel: 0, edge: false }); p.poly([[42, 40], [53, 28], [64, 40]], '#5e525a', { sheen: 0.5, bevel: 3 }); p.rect(43, 40, 20, 26, '#d09a50', { bevel: 3 }); p.rect(41, 66, 24, 6, '#5e525a', { sheen: 0.5, bevel: 3 }); for (const x of [42, 52, 62]) p.rect(x, 40, 2.4, 26, '#463a42', { bevel: 1 }); p.glow(48.5, 54, 3.6, '#ffcf80', 16); p.glow(58, 54, 3.6, '#ffcf80', 16); })); s.scale = 0.607; return s; },
    tree() { const n = K.noise(9), c = '#4c3f4a', s = K.draw(170, 200, p => { const o = { tex: n, bevel: 7 }; p.tube([[84, 200], [80, 150], [92, 110], [78, 66]], 15, 6, c, o); p.mirror(84, (q, k) => p.tube([[84, 198], [104, 194], [122, 200]], 8, 2, c, o)); p.tube([[88, 118], [118, 92], [126, 52], [150, 30]], 7, 1.4, c, o); p.tube([[122, 74], [146, 72], [164, 56]], 4, 1, c, o); p.tube([[82, 84], [52, 66], [40, 34], [18, 20]], 6, 1.2, c, o); p.tube([[46, 50], [24, 52], [6, 42]], 3.4, 1, c, o); p.tube([[78, 68], [84, 34], [74, 6]], 5, 1, c, o); p.tube([[82, 40], [98, 22], [102, 6]], 3, 0.8, c, o); p.ellipse(86, 134, 5, 8, '#1c1422', { bevel: 3 }); p.glow(84, 132, 1.2, '#ffd060', 4); p.glow(89, 132, 1.2, '#ffd060', 4); }); s.scale = 3.1; return s; },
    /* a hand out of the ground, open and closing; the luggage label */
    hand0() { return handOf(0); }, hand1() { return handOf(1); },
    label() { const n = K.noise(21), s = K.draw(30, 46, p => { p.line([[15, 0], [13, 6], [15, 12]], 1.4, '#c9b48c'); p.poly([[9, 9], [21, 9], [27, 16], [27, 44], [3, 44], [3, 16]], '#d8bd88', { tex: n, bevel: 2 }); p.ellipse(15, 15, 3, 3, '#6a4632', { bevel: 1 }); p.px(14, 14, '#1c1216', 2, 2); p.px(7, 22, '#5a3a34', 16, 2); p.px(7, 27, '#5a3a34', 11, 2); p.px(7, 34, '#b8322c', 5, 5); p.px(14, 34, '#b8322c', 2, 5); p.px(18, 34, '#b8322c', 5, 5); p.px(20, 36, '#d8bd88', 1, 1); p.px(9, 36, '#d8bd88', 1, 1); }); s.scale = 0.34; return s; },
    fence() { const c = '#4a4654', s = K.draw(128, 64, p => { p.rect(0, 20, 128, 4, c, { sheen: 0.4, bevel: 2 }); p.rect(0, 50, 128, 4, c, { sheen: 0.4, bevel: 2 }); for (let i = 0; i < 10; i++) { const x = 4 + i * 13; if (i === 6) continue; p.with({ rot: (hash(i, 3, 1) - 0.5) * 0.12, ox: x + 1, oy: 64 }, () => { p.rect(x, 9, 3, 55, c, { sheen: 0.4, bevel: 2 }); p.poly([[x - 2, 11], [x + 1.5, 1], [x + 5, 11]], c, { sheen: 0.4, bevel: 2 }); }); } }); s.scale = 0.8; return s; },
    spadeground() { const s = K.draw(60, 120, p => { p.limb(30, 96, 36, 16, 3.4, 3, '#8a5c3c'); p.limb(26, 14, 46, 16, 4, 4, '#7a4e34'); p.blob([[20, 92], [42, 94], [42, 119], [18, 119]], '#8c8a98', { sheen: 0.6 }); }); s.scale = 0.95; return s; }
  };

  function handOf(grip) {
    const n = K.noise(33), c = '#a8a184', d = '#5a4334', s = K.draw(52, 66, p => {
      p.limb(27, 64, 25, 34, 6, 5, c, { tex: n, bevel: 4 }); p.poly([[18, 50], [34, 48], [36, 60], [17, 62]], '#4a3a44', { tex: n, bevel: 3 }); p.ellipse(25, 29, 9, 8, c, { tex: n, bevel: 5 });
      const F = [[17, 27, 8, 14], [21, 22, 16, 4], [27, 21, 28, 1], [32, 24, 39, 7]]; for (const q of F) { const x = grip ? (q[0] + q[2]) / 2 + 1 : q[2], y = grip ? q[3] + 11 : q[3] + 2, kx = (q[0] + q[2]) / 2 + (grip ? 0 : 1), ky = (q[1] + q[3]) / 2 - (grip ? 3 : 0); p.limb(q[0], q[1], kx, ky, 2.7, 2.3, c, { bevel: 2 }); p.limb(kx, ky, x, y, 2.2, 1.5, c, { bevel: 2 }); }
      p.limb(33, 32, grip ? 40 : 45, grip ? 24 : 26, 2.8, 1.8, c, { bevel: 2 }); p.line([[23, 40], [22, 56]], 1, '#6c6654'); p.line([[27, 40], [28, 54]], 1, '#6c6654');
      p.blob([[4, 65], [9, 58], [18, 56], [27, 59], [38, 55], [47, 60], [50, 65]], d, { tex: n, bevel: 4 }); for (const q of [[10, 56], [42, 54], [33, 53]]) p.px(q[0], q[1], '#7a5c46', 3, 2);
    }); s.scale = 0.46; return s;
  }

  /* ================================================================== level geometry */
  let mesh = null, campMesh = null, meshKey = null, level = null;
  const VSTRIDE = 10;
  function Geo() { this.v = []; this.i = []; this.n = 0; }
  Geo.prototype.vert = function (x, y, z, u, v, l, nx, ny, nz, ao) { this.v.push(x, y, z, u, v, l, nx, ny, nz, ao); return this.n++; };
  /* rectangle on a vertical plane. o = left end seen from the front, t = unit vector to the right, heights y0<y1 */
  Geo.prototype.wall = function (ox, oz, tx, tz, len, y0, y1, layer, u0, vTop, vBot, aL, aR, aB, aT) {
    const nx = -tz, nz = tx, x1 = ox + tx * len, z1 = oz + tz * len;
    const a = this.vert(ox, y1, oz, u0, vTop, layer, nx, 0, nz, aL * aT), b = this.vert(x1, y1, z1, u0 + len, vTop, layer, nx, 0, nz, aR * aT), c = this.vert(x1, y0, z1, u0 + len, vBot, layer, nx, 0, nz, aR * aB), d = this.vert(ox, y0, oz, u0, vBot, layer, nx, 0, nz, aL * aB);
    this.i.push(a, b, c, a, c, d);
  };
  /* a shelf along a wall, o deep, facing up (1) or down (-1). Its picture runs along the wall whichever way that goes, from row v of the layer on */
  Geo.prototype.ledge = function (x, z, tx, tz, o, y, up, layer, v, ao) {
    const p = (k, d) => this.vert(x + tx * k - tz * d, y, z + tz * k + tx * d, k, v + d, layer, 0, up, 0, ao), a = p(0, 0), b = p(1, 0), c = p(1, o), e = p(0, o); this.i.push(a, b, c, a, c, e);
  };
  Geo.prototype.flat = function (x0, z0, x1, z1, y, up, layer, ao00, ao10, ao11, ao01, uvs) {
    const ny = up ? 1 : -1, s = uvs || 1, a = this.vert(x0, y, z0, x0 * s, z0 * s, layer, 0, ny, 0, ao00), b = this.vert(x1, y, z0, x1 * s, z0 * s, layer, 0, ny, 0, ao10), c = this.vert(x1, y, z1, x1 * s, z1 * s, layer, 0, ny, 0, ao11), d = this.vert(x0, y, z1, x0 * s, z1 * s, layer, 0, ny, 0, ao01);
    this.i.push(a, b, c, a, c, d);
  };
  /* upright box; v0,v1 pick a band of the trim sheet, or null for a plain 1:1 mapping */
  Geo.prototype.box = function (x0, z0, x1, z1, y0, y1, layer, v0, v1, ao) {
    const vt = v0 == null ? -y1 : v0, vb = v0 == null ? -y0 : v1, A = ao == null ? 1 : ao;
    this.wall(x0, z1, 1, 0, x1 - x0, y0, y1, layer, x0, vt, vb, A, A, 0.8, 1); this.wall(x1, z0, -1, 0, x1 - x0, y0, y1, layer, x0, vt, vb, A, A, 0.8, 1);
    this.wall(x1, z1, 0, -1, z1 - z0, y0, y1, layer, z0, vt, vb, A, A, 0.8, 1); this.wall(x0, z0, 0, 1, z1 - z0, y0, y1, layer, z0, vt, vb, A, A, 0.8, 1);
    if (y0 > 0.01) this.flat(x0, z0, x1, z1, y0, false, layer, 0.7, 0.7, 0.7, 0.7); this.flat(x0, z0, x1, z1, y1, true, layer, A, A, A, A);
  };
  Geo.prototype.upload = function () {
    const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(this.i), gl.STATIC_DRAW);
    for (const [l, n, o] of [[0, 3, 0], [1, 3, 12], [2, 4, 24]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, VSTRIDE * 4, o); }
    gl.bindVertexArray(null); return { vao, vb, ib, n: this.i.length };
  };
  const freeMesh = m => { if (m) { gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); } };

  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]], WELL = { lip: -0.8, run: 0.2, rise: 0.19, n: 11, half: 0.36, top: 0.78 };
  /* which way does the hero arrive at the stairs? walk the grid back from the exit */
  function stairDirection(map, open) {
    const ex = floor(map.exit.x), ey = floor(map.exit.y), sx = floor(map.start.x), sy = floor(map.start.y), dist = new Int16Array(map.w * map.h).fill(-1), q = [sy * map.w + sx]; dist[q[0]] = 0;
    for (let k = 0; k < q.length; k++) { const c = q[k], x = c % map.w, y = floor(c / map.w); for (const d of DIRS) { const n = (y + d[1]) * map.w + x + d[0]; if (open(x + d[0], y + d[1]) && dist[n] < 0) { dist[n] = dist[c] + 1; q.push(n); } } }
    let best = null, bd = 1e9; for (const d of DIRS) if (open(ex - d[0], ey - d[1])) { const v = dist[(ey - d[1]) * map.w + ex - d[0]]; if (v >= 0 && v < bd) { bd = v; best = d; } }
    return best || DIRS[0];
  }
  function buildLevel(run) {
    const map = run.map, w = map.w, h = map.h, g = new Geo(), L = MD.Textures.LAYER, seed = (run.seed | 0) + run.floor * 7, biome = run.biome | 0, more = MD.Textures.more && MD.Textures.more(biome);      // more: this area has a second plain wall and floor
    const open = (x, y) => x >= 0 && y >= 0 && x < w && y < h && map.cells[y * w + x] === 0;
    const HT = new Float32Array(w * h).fill(WALL), isRoom = new Uint8Array(w * h);
    if (map._rid) { for (let c = 0; c < w * h; c++) if (!map.cells[c] && map._rid[c] >= 0) { isRoom[c] = 1; HT[c] = /boss|warden/i.test(map.rooms[map._rid[c]].kind || '') ? BOSS_H : ROOM_H; } }
    else for (const r of map.rooms || []) { const rh = /boss|warden/i.test(r.kind || '') ? BOSS_H : ROOM_H; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (open(x, y)) { HT[y * w + x] = rh; isRoom[y * w + x] = 1; } }
    const height = (x, y) => open(x, y) ? HT[y * w + x] : 0, torchAt = new Set((map.torches || []).map(t => floor(t.x + t.nx * 0.3) + ',' + floor(t.y + t.ny * 0.3) + ',' + Math.round(t.nx) + ',' + Math.round(t.ny)));
    const mark = (map.props || []).find(p => p.type === 'stairs'), sd = mark ? DIRS[(Math.round((mark.ang || 0) / (PI / 2)) + 6) % 4] : map.exit && map.start ? stairDirection(map, open) : DIRS[0];
    /* darkening toward walls, sampled at floor and ceiling vertices */
    const occl = (px, pz) => { let d = 1; const cx = floor(px), cz = floor(pz); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = cx + i, Z = cz + j; if (open(X, Z)) continue; const dx = max(X - px, 0, px - X - 1), dz = max(Z - pz, 0, pz - Z - 1); d = min(d, hypot(dx, dz)); } return 0.46 + 0.54 * ease(d / 0.55); };
    const eq = mark || map.exit, EX = eq ? floor(eq.x) : -1, EY = eq ? floor(eq.y) : -1; let well = null;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!open(x, y)) continue;
      const isExit = x === EX && y === EY; if (isExit) well = stairwell(x, y);
      const ht = HT[y * w + x], room = isRoom[y * w + x], sub = 4, fl = hash(x, y, seed) < (biome === 3 ? (room ? 0.12 : 0) : 0.16) ? L.floor2 : more && ((x + y) & 1) && hash(x, y, seed + 21) < 0.5 ? L.floor3 : L.floor;
      for (let j = 0; j < sub; j++) for (let i = 0; i < sub; i++) {
        const x0 = x + i / sub, x1 = x + (i + 1) / sub, z0 = y + j / sub, z1 = y + (j + 1) / sub, e = 1e-3;
        const a = occl(x0 + e, z0 + e), b = occl(x1 - e, z0 + e), c = occl(x1 - e, z1 - e), d = occl(x0 + e, z1 - e);
        if (!isExit) g.flat(x0, z0, x1, z1, 0, true, fl, a, b, c, d);
        g.flat(x0, z0, x1, z1, ht, false, L.ceil, a * 0.85, b * 0.85, c * 0.85, d * 0.85);
      }
      for (const d of DIRS) {
        const nx = x + d[0], ny = y + d[1], nIn = -d[0], nInZ = -d[1];         // inward normal of the face
        const tx = nInZ, tz = -nIn;                                            // to the right, seen from inside the cell
        // left end of the face
        const cx = x + 0.5 + d[0] * 0.5 - tx * 0.5, cz = y + 0.5 + d[1] * 0.5 - tz * 0.5;
        if (open(nx, ny)) { const nh = height(nx, ny); if (nh < ht - 0.01) { g.wall(cx, cz, tx, tz, 1, nh, ht, L.wall, 0, -(ht - WALL), WALL - nh, 0.9, 0.9, 0.9, 0.6); cornice(cx, cz, tx, tz, WALL - 0.02, 0, 1); } continue; }
        const sideL = !open(x - tx, y - tz), sideR = !open(x + tx, y + tz), aL = sideL ? 0.58 : 1, aR = sideR ? 0.58 : 1;
        if (isExit && d === sd) { g.wall(cx, cz, tx, tz, 1, WELL.top, min(ht, WALL), 0, 0, 0, WALL - WELL.top, aL, aR, 0.8, 1); if (ht > WALL) g.wall(cx, cz, tx, tz, 1, WALL, ht, 0, 0, -(ht - WALL), 0, aL, aR, 0.9, 0.5); cornice(cx, cz, tx, tz, ht > WALL ? WALL - 0.02 : WALL - 0.13, 0, 1, aL, aR); continue; }      // the arch itself is part of the well
        const lit = torchAt.has(x + ',' + y + ',' + nIn + ',' + nInZ), rv = hash(nx * 5 + d[0], ny * 5 + d[1], seed + 3), special = !lit && ((x + y) & 1) === 0 && rv < (room ? 0.5 : 0.3), layer = special ? 1 + (hash(nx, ny, seed + 8) < 0.5 ? 0 : 1) : more && ((x + y) & 1) && hash(nx * 3 + d[0], ny * 3 + d[1], seed + 13) < 0.62 ? L.wall3 : 0;
        // three columns so the corner shading stays near the corners, rows: behind plinth, body, upper course
        for (const [c0, c1, l0, r0] of [[0, 0.3, aL, 1], [0.3, 0.7, 1, 1], [0.7, 1, 1, aR]]) {
          const X = cx + tx * c0, Z = cz + tz * c0, len = c1 - c0;
          g.wall(X, Z, tx, tz, len, 0.18, 0.55, layer, c0, 0.7, 1.07, l0, r0, 0.72, 1);
          g.wall(X, Z, tx, tz, len, 0.55, min(ht, WALL), layer, c0, 0, 0.7, l0, r0, 1, ht > WALL ? 1 : 0.7);
          if (ht > WALL) g.wall(X, Z, tx, tz, len, WALL, ht, 0, c0, -(ht - WALL), 0, l0, r0, 0.9, 0.5);
        }
        // plinth: a band of trim standing a little proud of the wall
        const o = 0.05, outL = open(x - tx, y - tz) && open(nx - tx, ny - tz) ? o : 0, outR = open(x + tx, y + tz) && open(nx + tx, ny + tz) ? o : 0;
        const PX = cx + nIn * o - tx * outL, PZ = cz + nInZ * o - tz * outL, PL = 1 + outL + outR;
        g.wall(PX, PZ, tx, tz, PL, 0, 0.2, L.trim, 0, 0.005, 0.245, aL, aR, 0.6, 1);
        g.ledge(cx, cz, tx, tz, o, 0.2, 1, L.trim, 0.005, 0.9);
        cornice(cx, cz, tx, tz, ht > WALL ? WALL - 0.02 : WALL - 0.13, outL, 1, aL, aR);
      }
      if (!room && !map.rough) {
        for (const ax of [[1, 0], [0, 1]]) {                                   // passage along ax with walls either side
          if (open(x + ax[1], y + ax[0]) || open(x - ax[1], y - ax[0])) continue;
          for (const s of [1, -1]) { const X = x + ax[0] * s, Y = y + ax[1] * s; if (open(X, Y) && isRoom[Y * w + X]) frame(x + 0.5 + ax[0] * s * 0.5, y + 0.5 + ax[1] * s * 0.5, ax, 0.1, 0.11, 0.16); }
          if ((x * 3 + y * 5 + seed) % 4 === 0 && open(x + ax[0], y + ax[1]) && open(x - ax[0], y - ax[1]) && !isRoom[(y + ax[1]) * w + x + ax[0]] && !isRoom[(y - ax[1]) * w + x - ax[0]]) frame(x + 0.5, y + 0.5, ax, 0.055, 0.07, 0.1);
        }
      }
    }
    function cornice(cx, cz, tx, tz, y0, out, n, aL, aR) { const nx = -tz, nz = tx, o = 0.045; g.wall(cx + nx * o - tx * out, cz + nz * o - tz * out, tx, tz, 1 + out, y0, y0 + 0.13, L.trim, 0, 0.255, 0.495, aL || 1, aR || 1, 0.85, 0.95); g.ledge(cx, cz, tx, tz, o, y0, -1, L.trim, 0.445, 0.6); }
    /* two posts and a lintel across a passage */
    function frame(cx, cz, ax, depth, thick, lintel) {
      const px = ax[1], pz = ax[0];
      for (const s of [1, -1]) { const X = cx + px * s * (0.5 - thick / 2), Z = cz + pz * s * (0.5 - thick / 2), hx = ax[0] ? depth : thick / 2, hz = ax[0] ? thick / 2 : depth; g.box(X - hx, Z - hz, X + hx, Z + hz, 0, WALL, L.post, null, null, 0.95); }
      const hx = ax[0] ? depth + 0.02 : 0.5, hz = ax[0] ? 0.5 : depth + 0.02; g.box(cx - hx, cz - hz, cx + hx, cz + hz, WALL - lintel, WALL + 0.02, L.trim, 0.26, 0.49, 0.95);
    }
    /* the way out: the last cell before the wall is cut away, steps lead down through an arch into the rock, and two posts with gravelight on them say so from across the room.
       a runs along the steps (0 at the wall, below it in the room), s across them. By the end of the wall's own cell the tunnel is below the floor, so it does not matter what lies behind */
    function stairwell(x, y) {
      const d = sd, tx = -d[1], tz = d[0], X0 = x + 0.5 + d[0] * 0.5, Z0 = y + 0.5 + d[1] * 0.5, W = WELL, H = W.half, cut = !open(x + d[0], y + d[1]), top = cut ? W.top : -0.05, sl = W.rise / W.run, roof = a => top - max(0, a) * sl;
      const at = (a, s) => [X0 + d[0] * a + tx * s, Z0 + d[1] * a + tz * s], box = (a0, a1, s0, s1, y0, y1, layer, v0, v1, ao) => { const p = at(a0, s0), q = at(a1, s1); g.box(min(p[0], q[0]), min(p[1], q[1]), max(p[0], q[0]), max(p[1], q[1]), y0, y1, layer, v0, v1, ao); };
      const quad = (pts, uv, layer, na, ns, ny, ao) => { const v = pts.map((p, i) => { const q = at(p[0], p[1]), t = uv ? uv[i] : q; return g.vert(q[0], p[2], q[1], t[0], t[1], layer, d[0] * na + tx * ns, ny, d[1] * na + tz * ns, ao[i]); }); g.i.push(v[0], v[1], v[2], v[0], v[2], v[3]); };
      const level = (a0, a1, s0, s1, Y, layer, o0, o1) => quad([[a0, s0, Y], [a0, s1, Y], [a1, s1, Y], [a1, s0, Y]], null, layer, 0, 0, 1, [o0, o0, o1, o1]);
      level(-1, W.lip, -0.5, 0.5, 0, L.floor, 1, 0.9); for (const s of [-1, 1]) level(W.lip, 0, s * H, s * 0.5, 0, L.floor, 0.9, 0.6);
      for (let k = 0; k < W.n; k++) {
        const a0 = W.lip + k * W.run, a1 = a0 + W.run, Y = -(k + 1) * W.rise, dim = i => 0.95 * Math.pow(0.88, i), p = dim(k), q = dim(k + 1), c = (a0 + a1) / 2;
        level(a0, a1 - 0.035, -H, H, Y, L.floor, p * 0.5, p); quad([[a1 - 0.035, -H, Y], [a1 - 0.035, H, Y], [a1, H, Y], [a1, -H, Y]], [[-H, 0.51], [H, 0.51], [H, 0.54], [-H, 0.54]], L.trim, 0, 0, 1, [p * 1.25, p * 1.25, p * 1.25, p * 1.25]);      // tread and its worn edge
        quad([[a0, H, Y + W.rise], [a0, -H, Y + W.rise], [a0, -H, Y], [a0, H, Y]], [[0, 0.51], [2 * H, 0.51], [2 * H, 0.74], [0, 0.74]], L.trim, 1, 0, 0, [p, p, p * 0.6, p * 0.6]);
        // the sides reach up to the floor in the room and to the sloping roof inside the rock; a step that starts in one and ends in the other is cut at the wall
        for (const [b0, b1] of a0 < -0.001 && a1 > 0.001 ? [[a0, 0], [0, a1]] : [[a0, a1]]) { const T0 = b1 <= 0.001 ? 0 : roof(b0), T1 = b1 <= 0.001 ? 0 : roof(b1); for (const s of [-1, 1]) quad([[b0, s * H, T0], [b1, s * H, T1], [b1, s * H, Y], [b0, s * H, Y]], [[b0, -T0], [b1, -T1], [b1, -Y], [b0, -Y]], 0, 0, -s, 0, [p, q, q * 0.6, p * 0.6]); if (b1 > 0.001) quad([[b0, -H, T0], [b0, H, T0], [b1, H, T1], [b1, -H, T1]], null, L.ceil, -sl * 0.7, 0, -0.72, [p * 0.8, p * 0.8, q * 0.8, q * 0.8]); }
      }
      const e = W.lip + W.n * W.run, Y = -W.n * W.rise; quad([[e, -H, roof(e)], [e, H, roof(e)], [e, H, Y], [e, -H, Y]], [[0, 0], [1, 0], [1, 1], [0, 1]], 0, -1, 0, 0, [0, 0, 0, 0]);
      if (cut) {
        for (const s of [-1, 1]) { box(-0.09, 0.02, s * H, s * 0.5, 0, top, L.post, null, null, 0.95); box(-0.12, 0.02, s * (H - 0.02), s * 0.5, 0, 0.12, L.trim, 0.005, 0.245, 0.95); quad([[-0.05, s * H, top - 0.2], [-0.05, s * (H - 0.2), top], [-0.05, s * H, top], [-0.05, s * H, top]], [[0.5 + s * H, 0.7], [0.5 + s * (H - 0.2), 0.5], [0.5 + s * H, 0.5], [0.5 + s * H, 0.5]], L.post, -1, 0, 0, [0.9, 0.9, 0.9, 0.9]); }
        box(-0.12, 0.02, -0.5, 0.5, top, top + 0.15, L.trim, 0.26, 0.49, 1); box(-0.15, 0, -0.085, 0.085, top - 0.05, top + 0.2, L.post, null, null, 1);
      }
      for (const s of [-1, 1]) { box(W.lip, W.lip + 0.12, s * H, s * (H + 0.12), 0, 0.4, L.post, null, null, 1); box(W.lip - 0.02, W.lip + 0.14, s * (H - 0.015), s * (H + 0.135), 0.4, 0.46, L.trim, 0.005, 0.1, 1.05); box(W.lip + 0.12, cut ? -0.09 : 0, s * H, s * (H + 0.075), 0, 0.15, L.trim, 0.76, 0.99, 0.95); }
      return { x: X0, z: Z0, d, lip: W.lip, slope: sl, lamps: [-1, 1].map(s => at(W.lip + 0.06, s * (H + 0.06))), lamp: at(0.45, 0) };
    }
    const out = { g, biome, open, height, stair: sd, exit: map.exit || null, well, w, h };
    return out;
  }
  /* ---------- lights that never move, with baked line-of-sight ---------- */
  const PROP_LIGHT = {                                  // z, radius, strength, colour, flicker
    brazier: [0.68, 4.2, 1.5, '#ff9a48', 0.16], candles: [0.42, 2.8, 0.7, '#ffbe6a', 0.12], shrine: [0.7, 3.2, 1.1, '#63d3b4', 0.04], mushrooms: [0.3, 2.2, 0.55, '#4fd8b0', 0.03],
    campfire: [0.4, 4, 1.6, '#ff9a48', 0.18], eyes: [0.5, 1.8, 0.35, '#ffd04a', 0.03], cache: [0.4, 2, 0.5, '#d9b25f', 0.03], chest: [0.45, 1.9, 0.4, '#ffcf70', 0.03], throne: [0.8, 2.6, 0.5, '#a259ff', 0.05]
  };
  Object.assign(PROP_LIGHT, MD.PropLights || {});
  const statics = [];                                   // {x,y,z,r,rad,int,flick,seed,layer,ox,oz,prop}
  function addStatic(x, y, z, rad, int, color, flick, prop) { const c = lin(color); const e = min(1.2, sqrt(0.42 / (c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15 + 0.02))); int *= e; statics.push({ x, y, z, cr: c[0], cg: c[1], cb: c[2], rad, int, flick, seed: random() * 99, layer: -1, ox: 0, oz: 0, prop: prop || null, look: prop ? lightOf(prop) : null }); }
  /* what a thing shines with: its own picture may say so (MD.PropLights), else it goes by what it is, until that has been used up */
  const lightOf = p => (p.look && PROP_LIGHT[p.look]) || PROP_LIGHT[typeId(p)];
  /* grid walk between two points: true when no wall cell is crossed */
  function sightline(open, x0, y0, x1, y1) {
    let cx = floor(x0), cy = floor(y0); const ex = floor(x1), ey = floor(y1), dx = x1 - x0, dy = y1 - y0, sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, ix = abs(1 / (dx || 1e-9)), iy = abs(1 / (dy || 1e-9));
    let tx = (dx > 0 ? cx + 1 - x0 : x0 - cx) * ix, ty = (dy > 0 ? cy + 1 - y0 : y0 - cy) * iy;
    for (let k = 0; k < 24; k++) { if (!open(cx, cy)) return false; if (cx === ex && cy === ey) return true; if (tx < ty) { tx += ix; cx += sx; } else { ty += iy; cy += sy; } }
    return false;
  }
  function bakeVisibility(open) {
    const n = min(statics.length, 200); if (visTex) gl.deleteTexture(visTex); visTex = null; if (!n) return;
    const data = new Uint8Array(VIS_N * VIS_N * n), S = 1 / 8;
    const clear = (x0, y0, x1, y1) => sightline(open, x0, y0, x1, y1);
    for (let i = 0; i < n; i++) {
      const s = statics[i]; s.layer = i; s.ox = s.x - VIS_R; s.oz = s.z - VIS_R; const base = i * VIS_N * VIS_N, solid = new Uint8Array(VIS_N * VIS_N);
      for (let y = 0; y < VIS_N; y++) for (let x = 0; x < VIS_N; x++) {
        const px = s.ox + (x + 0.5) * S, pz = s.oz + (y + 0.5) * S, k = y * VIS_N + x;
        if (hypot(px - s.x, pz - s.z) > VIS_R) continue; if (!open(floor(px), floor(pz))) { solid[k] = 1; continue; }
        // three taps across the flame soften the shadow edge
        const il = 1 / (hypot(px - s.x, pz - s.z) + 1e-6), ox = -(pz - s.z) * il * 0.11, oz = (px - s.x) * il * 0.11; let v = 0;
        if (clear(px, pz, s.x, s.z)) v++; if (clear(px, pz, s.x + ox, s.z + oz)) v++; if (clear(px, pz, s.x - ox, s.z - oz)) v++;
        data[base + k] = v * 85;
      }
      // samples inside walls borrow from the open side so filtering does not darken the wall's edge
      for (let y = 1; y < VIS_N - 1; y++) for (let x = 1; x < VIS_N - 1; x++) { const k = y * VIS_N + x; if (solid[k]) data[base + k] = max(solid[k - 1] ? 0 : data[base + k - 1], solid[k + 1] ? 0 : data[base + k + 1], solid[k - VIS_N] ? 0 : data[base + k - VIS_N], solid[k + VIS_N] ? 0 : data[base + k + VIS_N]); }
    }
    visTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, visTex); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R8, VIS_N, VIS_N, n, 0, gl.RED, gl.UNSIGNED_BYTE, data);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
  }

  /* ---------- per-frame light list ---------- */
  const LP = new Float32Array(MAXL * 4), LC = new Float32Array(MAXL * 4), LO = new Float32Array(MAXL * 2), LS = new Float32Array(MAXL); let nL = 0;
  /* keep the strongest-looking lights: score falls with distance from the camera */
  function putLight(x, y, z, rad, r, g, b, layer, ox, oz) {
    const d = hypot(x - cam.x, z - cam.z), s = (r + g + b) * rad / (1 + d * d * 0.35), cap = TIERS[tier].lights; let i = nL;
    if (nL >= cap) { i = 1; for (let k = 2; k < cap; k++) if (LS[k] < LS[i]) i = k; if (LS[i] >= s) return; } else nL++;
    LS[i] = s; const k = i * 4; LP[k] = x; LP[k + 1] = y; LP[k + 2] = z; LP[k + 3] = rad; LC[k] = r; LC[k + 1] = g; LC[k + 2] = b; LC[k + 3] = layer; LO[i * 2] = ox; LO[i * 2 + 1] = oz;
  }
  const flicker = (s, a) => 1 - (reduced ? 0.3 : 1) * a * (0.5 + 0.3 * sin(time * 11 + s * 7) + 0.25 * sin(time * 17.3 + s * 3) + 0.35 * sin(time * 5.1 + s));

  /* ================================================================== quad batch */
  function Batch(cap) { this.cap = cap; this.a = new Float32Array(cap * 4 * 12); this.n = 0; }
  Batch.prototype.init = function () {
    this.vao = gl.createVertexArray(); this.vb = gl.createBuffer(); this.ib = gl.createBuffer(); gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferData(gl.ARRAY_BUFFER, this.a.byteLength, gl.DYNAMIC_DRAW);
    const ix = new Uint16Array(this.cap * 6); for (let i = 0; i < this.cap; i++) { const k = i * 4; ix.set([k, k + 1, k + 2, k, k + 2, k + 3], i * 6); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    for (const [l, n, o] of [[0, 3, 0], [1, 2, 12], [2, 4, 20], [3, 3, 36]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 48, o); }
    gl.bindVertexArray(null); this.n = 0;
  };
  /* centre + two half-axis vectors. add: 1 = additive, 0 = covers what is behind */
  Batch.prototype.quad = function (x, y, z, ax, ay, az, bx, by, bz, r, g, b, a, shape, param, add) {
    if (this.n >= this.cap) return; const A = this.a; let o = this.n++ * 48;
    for (let i = 0; i < 4; i++) { const u = i === 1 || i === 2 ? 1 : -1, v = i < 2 ? 1 : -1; A[o] = x + ax * u + bx * v; A[o + 1] = y + ay * u + by * v; A[o + 2] = z + az * u + bz * v; A[o + 3] = u; A[o + 4] = v; A[o + 5] = r; A[o + 6] = g; A[o + 7] = b; A[o + 8] = a; A[o + 9] = shape; A[o + 10] = param; A[o + 11] = add; o += 12; }
  };
  /* camera-facing quad, half sizes sx,sy, rotated */
  Batch.prototype.bill = function (x, y, z, sx, sy, rot, r, g, b, a, shape, param, add) {
    const c = cos(rot), s = sin(rot), R = cam.r, U = cam.u;
    this.quad(x, y, z, (R[0] * c + U[0] * s) * sx, (R[1] * c + U[1] * s) * sx, (R[2] * c + U[2] * s) * sx, (U[0] * c - R[0] * s) * sy, (U[1] * c - R[1] * s) * sy, (U[2] * c - R[2] * s) * sy, r, g, b, a, shape, param, add);
  };
  Batch.prototype.ground = function (x, y, z, s, r, g, b, a, shape, param, add, sz) { this.quad(x, y, z, s, 0, 0, 0, 0, sz || s, r, g, b, a, shape, param, add); };
  /* a strip between two points that turns to face the camera */
  Batch.prototype.strip = function (x0, y0, z0, x1, y1, z1, w, r, g, b, a, shape, param, add) {
    const dx = (x1 - x0) / 2, dy = (y1 - y0) / 2, dz = (z1 - z0) / 2, mx = x0 + dx, my = y0 + dy, mz = z0 + dz, vx = mx - cam.x, vy = my - cam.y, vz = mz - cam.z;
    let nx = dy * vz - dz * vy, ny = dz * vx - dx * vz, nz = dx * vy - dy * vx; const il = w / (sqrt(nx * nx + ny * ny + nz * nz) || 1); this.quad(mx, my, mz, dx, dy, dz, nx * il, ny * il, nz * il, r, g, b, a, shape, param, add);
  };
  Batch.prototype.flush = function (m, fog) {
    if (!this.n) return; const p = P.fx; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uVP, false, m); gl.uniform1f(p.u.uT, time % 512); gl.uniform1f(p.u.uFogD, look.fogD); gl.uniform1f(p.u.uFogOn, fog ? 1 : 0); gl.uniform3f(p.u.uEye, cam.x, cam.y, cam.z);
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.a, 0, this.n * 48);
    gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawElements(gl.TRIANGLES, this.n * 6, gl.UNSIGNED_SHORT, 0); gl.depthMask(true); gl.disable(gl.BLEND); this.n = 0;
  };
  const decals = new Batch(400), fx = new Batch(2200), screen = new Batch(200), near = new Batch(12);

  /* ================================================================== particles */
  const SH = { px: 0, soft: 1, ring: 2, star: 3, shard: 4, smoke: 5, flame: 6, beam: 7, slash: 8, col: 9, blob: 10, sigil: 11, bubble: 12, streak: 13, pillar: 14, rays: 15, arrow: 16, squares: 17 };
  const NP = 1100, parts = []; let pNext = 0;
  for (let i = 0; i < NP; i++) parts.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, life: 1, s0: 0.02, s1: 0.02, r: 1, g: 1, b: 1, a: 1, grav: 0, drag: 0, shape: 0, rot: 0, vr: 0, add: 1, home: 0, bounce: false, lit: false, stretch: 1, swirl: 0, follow: false, delay: 0, p: 0, wob: 0, seek: 0, goal: null });
  /* hand out the next particle, reset to defaults; the caller sets what it needs */
  function part(x, y, z, color, life, size) {
    let p = null; for (let k = 0; k < 40; k++) { const q = parts[pNext]; pNext = (pNext + 1) % NP; if (!q.on) { p = q; break; } } if (!p) { p = parts[pNext]; pNext = (pNext + 1) % NP; }
    const c = lin(color); p.on = true; p.x = x; p.y = y; p.z = z; p.vx = p.vy = p.vz = 0; p.t = 0; p.life = life; p.s0 = size; p.s1 = size; p.r = c[0]; p.g = c[1]; p.b = c[2]; p.a = 1; p.grav = 0; p.drag = 0; p.shape = 0; p.rot = 0; p.vr = 0; p.add = 1; p.home = 0; p.bounce = false; p.lit = false; p.stretch = 1; p.swirl = 0; p.follow = false; p.delay = 0; p.p = random(); p.wob = 0; p.seek = 0; p.goal = null; return p;
  }
  const pace = () => (MD.App && MD.App.pace ? MD.App.pace() : 1), ease5 = () => min(1, 5 / pace());      // beyond five times the speed everything that shakes, flashes or sprays does so a little less each time, so that a second of it is no wilder than at 5x
  const count = n => max(1, Math.round(n * TIERS[tier].parts * ease5()));
  function boost(p, k) { p.r *= k; p.g *= k; p.b *= k; return p; }
  let camDX = 0, camDZ = 0, camPX = null, camPZ = 0;      // how far the camera moved since the last frame
  function updateParts(dt) {
    camDX = camPX == null || abs(cam.x - camPX) > 1 ? 0 : cam.x - camPX; camDZ = camPX == null || abs(cam.z - camPZ) > 1 ? 0 : cam.z - camPZ; camPX = cam.x; camPZ = cam.z;
    const litK = vmLight, slow = perSec(0.92, dt), slow2 = perSec(0.94, dt);
    for (let i = 0; i < NP; i++) {
      const p = parts[i]; if (!p.on) continue; if (p.delay > 0) { p.delay -= dt; if (p.follow) { p.x += camDX; p.z += camDZ; } continue; }
      p.t += dt; const k = p.t / p.life; if (k >= 1) { p.on = false; continue; }
      p.vy -= p.grav * dt; if (p.drag) { const d = exp(-p.drag * dt); p.vx *= d; p.vy *= d; p.vz *= d; }
      if (p.home > 0 && k > 0.25) {                                            // marrow finds its way to the hero
        const h = ease((k - 0.25) / 0.75), tx = cam.x + cam.f[0] * 0.25 - cam.r[0] * 0.2, ty = cam.y - 0.28, tz = cam.z + cam.f[2] * 0.25 - cam.r[2] * 0.2, q = 1 - exp(-dt * (2 + h * 16)); p.x += (tx - p.x) * q; p.y += (ty - p.y) * q; p.z += (tz - p.z) * q; p.vx *= slow; p.vy *= slow; p.vz *= slow;
      }
      if (p.seek > 0 && k > 0.15) { const h = ease((k - 0.15) / 0.8), q = 1 - exp(-dt * (1 + h * 12) * p.seek), o = p.goal; p.x += ((o || land).x - p.x) * q; p.y += ((o ? o.h * 0.5 : land.y) - p.y) * q; p.z += ((o || land).z - p.z) * q; p.vx *= slow2; p.vy *= slow2; p.vz *= slow2; }      // what she is owed finds its way to her, and what a thief took to him (goal)
      if (p.swirl) { if (p.follow) { p.x += camDX; p.z += camDZ; } const a = p.swirl * dt, dx = p.x - cam.x, dz = p.z - cam.z, c = cos(a), s = sin(a); p.x = cam.x + dx * c - dz * s; p.z = cam.z + dx * s + dz * c; }
      p.x += (p.vx + (p.wob ? sin(p.t * 3 + p.p * 20) * p.wob : 0)) * dt; p.y += p.vy * dt; p.z += (p.vz + (p.wob ? cos(p.t * 2.6 + p.p * 20) * p.wob : 0)) * dt; p.rot += p.vr * dt;
      if (p.bounce && p.y < 0.015) { p.y = 0.015; p.vy = -p.vy * 0.35; p.vx *= 0.55; p.vz *= 0.55; p.vr *= 0.4; }
      const s = (p.s0 + (p.s1 - p.s0) * k) * min(1, abs((p.x - cam.x) * cam.f[0] + (p.y - cam.y) * cam.f[1] + (p.z - cam.z) * cam.f[2]) * 0.9 + 0.06), a = p.a * (k > 0.7 ? (1 - k) / 0.3 : 1); let r = p.r, g = p.g, b = p.b; if (p.lit) { r *= litK[0]; g *= litK[1]; b *= litK[2]; }
      if (p.stretch > 1) { const v = sqrt(p.vx * p.vx + p.vy * p.vy + p.vz * p.vz) || 1, l = s * p.stretch / v; fx.strip(p.x - p.vx * l, p.y - p.vy * l, p.z - p.vz * l, p.x + p.vx * l, p.y + p.vy * l, p.z + p.vz * l, s, r, g, b, a, p.shape === SH.px ? SH.px : p.shape, p.p, p.add); }
      else fx.bill(p.x, p.y, p.z, s, s, p.rot, r, g, b, a, p.shape, p.p, p.add);
    }
  }
  function burst(x, y, z, color, n, speed, size, life, o) {
    n = count(n); for (let i = 0; i < n; i++) { const p = part(x, y, z, color, life * rnd(0.6, 1.2), size * rnd(0.7, 1.3)), a = random() * TAU, e = rnd(-0.4, 1), c = sqrt(1 - e * e * 0.8), v = speed * rnd(0.35, 1.1); p.vx = cos(a) * c * v; p.vy = e * v; p.vz = sin(a) * c * v; p.s1 = 0; if (o) { if (o.grav != null) p.grav = o.grav; if (o.drag) p.drag = o.drag; if (o.shape) p.shape = o.shape; if (o.stretch) p.stretch = o.stretch; if (o.boost) boost(p, o.boost); if (o.solid) { p.add = 0; p.lit = true; p.bounce = true; p.s1 = p.s0; p.vr = rnd(-12, 12); } if (o.up) p.vy += o.up; } }
  }

  /* ---------- timed effects: rings, beams, columns, slashes, projectiles, flashes ---------- */
  const NE = 72, effs = []; for (let i = 0; i < NE; i++) effs.push({ on: false, kind: '', t: 0, dur: 1, delay: 0, x: 0, y: 0, z: 0, x1: 0, y1: 0, z1: 0, r: 1, g: 1, b: 1, s0: 0, s1: 1, rot: 0, uid: null, over: null, dim: 1, style: '', color: '#ffffff', p: 0, seed: 0, trail: 0, lx: 0, ly: 0, lz: 0 });
  let eNext = 0;
  function eff(kind, dur, color) { let e = null; for (let k = 0; k < NE; k++) { const q = effs[eNext]; eNext = (eNext + 1) % NE; if (!q.on) { e = q; break; } } if (!e) e = effs[eNext]; const c = lin(color); e.on = true; e.kind = kind; e.t = 0; e.dur = dur; e.delay = 0; e.lx = null; e.color = color; e.r = c[0]; e.g = c[1]; e.b = c[2]; e.uid = null; e.style = ''; e.rot = 0; e.p = 0; e.s0 = 0; e.s1 = 1; e.seed = random() * 99; e.trail = 0; return e; }
  function flash(x, y, z, color, power, rad, dur, delay) { const e = eff('light', dur, color); e.x = x; e.y = y; e.z = z; e.s0 = power; e.s1 = rad; e.delay = delay || 0; return e; }
  function ring(x, y, z, r0, r1, dur, color, width) { const e = eff('ring', dur, color); e.x = x; e.y = y; e.z = z; e.s0 = r0; e.s1 = r1; e.p = width || 0.12; return e; }
  function bolt3(x0, y0, z0, x1, y1, z1, color, dur, width) { const e = eff('zap', dur, color); e.x = x0; e.y = y0; e.z = z0; e.x1 = x1; e.y1 = y1; e.z1 = z1; e.s0 = width || 0.035; return e; }
  /* What burns, flashes and strikes over one and the same enemy adds up, and four bright things at once left only a white patch where he stood. So each of them bears so
     much and no more, and what goes beyond that shares the room: v.room for what is drawn over him, v.shade for the light that falls on him. A flash may be bright, a blaze that never
     ends may not: the longer it has lasted (v.heat, v.glow: means of the last second or so), the less he bears. Both are 1 for one blow and one spell on one enemy, which look as they always
     did. Reckoned once a picture, before anything is drawn. The light of an ending is never held back for the sake of the one who ends,
     and what they do to him keeps its light: the wide swing of a boss (a slash from 0.9 up) is not counted */
  const BEARS = [2.5, 0.75], SHINES = [6.4, 1.5], crew = [];
  const heft = (e, f) => (e.kind === 'star' ? 1.2 * f * min(1, e.s0 * e.s0 / 0.115) : e.kind === 'slash' && e.s0 < 0.9 ? 0.8 * f * min(1.2, e.s0 / 0.42) : e.kind === 'flames' ? min(1, f * 3) * min(1, e.s0 / 0.42) : e.kind === 'zap' ? min(1, f * 2) * 0.5 : e.kind === 'sigil' && e.style !== 'floor' ? 0.5 * min(1, f * 3) : 0);
  function weigh(dt) {
    let n = 0; for (const v of vis.values()) { crew[n++] = v; if (v.hot !== v.uid) { v.hot = v.uid; v.heat = v.glow = 0; v.room = v.shade = 1; } v.load = v.dead < 0 ? (hasStatus(v.e, 'burn') ? 0.4 : 0) + (v.turn === 'flame' ? 0.4 : 0) : 0; v.lamp = 0; } crew.length = n;
    for (let i = 0; i < NE; i++) {
      const e = effs[i]; e.over = null; e.dim = 1; if (!e.on || e.delay > 0) continue; const f = 1 - e.t / e.dur, w = heft(e, f), l = e.kind === 'light' ? e.s0 * f * f * 0.55 : e.kind === 'flames' ? min(1, f * 3) : 0; if (!w && !l) continue;
      const zap = e.kind === 'zap', x = zap ? e.x1 : e.x, z = zap ? e.z1 : e.z, r2 = l ? e.kind === 'light' ? e.s1 * e.s1 : 9 : 0; let near = 9;
      for (let k = 0; k < n; k++) {
        const v = crew[k], dx = v.x - x, dz = v.z - z; if (l) { const d2 = dx * dx + dz * dz; if (d2 < r2) v.lamp += l * (1 - d2 / r2) ** 2 / (0.85 + d2); } if (!w) continue;
        const side = abs(dx * FLATR[0] + dz * FLATR[2]), deep = abs(dx * FLATF[0] + dz * FLATF[2]); if (side > 0.7 || deep > 0.9) continue; v.load += w * (1 - side / 0.7); if (side + deep < near) { near = side + deep; e.over = v; }
      }
    }
    const q = 1 - exp(-dt / 0.8); for (let k = 0; k < n; k++) {
      const v = crew[k]; v.heat += (v.load - v.heat) * q; v.glow += (v.lamp - v.glow) * q; const a = min(1, lerp(BEARS[0], BEARS[1], clamp(v.heat - 0.7, 0, 1)) / (v.load || 1)), b = v.dead < 0 ? min(1, lerp(SHINES[0], SHINES[1], clamp((v.glow - 1.5) / 1.5, 0, 1)) / (v.lamp || 1)) : 1;
      v.room = min(a, v.room + dt * 5); v.shade = min(b, v.shade + dt * 5);      // dimmed at once, back in a fifth of a second
    }
    for (let i = 0; i < NE; i++) { const e = effs[i], l = e.kind === 'light'; if (e.on && (l || e.kind === 'ring')) for (let k = 0; k < n; k++) { const v = crew[k], b = l ? v.shade : max(0.4, v.room); if (b < e.dim && hypot(v.x - e.x, v.z - e.z) < e.s1) e.dim = b; } }      // a light and a ring on the floor reach several: the one with the least room counts
  }
  function updateEffects(dt) {
    weigh(dt);
    for (let i = 0; i < NE; i++) {
      const e = effs[i]; if (!e.on) continue; if (e.delay > 0) { e.delay -= dt; continue; } const room = e.over ? e.over.room : 1;
      e.t += dt; const k = e.t / e.dur; if (k >= 1) { e.on = false; if (e.kind === 'proj') impact(e); else if (e.kind === 'shot') arrive(e); continue; } const f = 1 - k;
      if (e.kind === 'light') { const q = e.s0 * f * f * 0.55 * e.dim; putLight(e.x, e.y, e.z, e.s1, e.r * q, e.g * q, e.b * q, -1, 0, 0); }
      else if (e.kind === 'ring') { const n = max(3, Math.round((e.s0 + (e.s1 - e.s0) * (1 - f * f)) / 0.085)), s = n * 0.085, w = min(0.6, e.p), l = 2 * e.dim; fx.ground(e.x, e.y, e.z, s, e.r * l, e.g * l, e.b * l, f, SH.ring, n + w, 1); }      // grows a whole square at a time
      else if (e.kind === 'zap') {
        const n = 7, sd = floor(e.t * 28) + e.seed, j = 0.13; let px = e.x, py = e.y, pz = e.z;
        for (let q = 1; q <= n; q++) { const u = q / n, w = q === n ? 0 : j, X = lerp(e.x, e.x1, u) + (hash(q, sd, 1) - 0.5) * 2 * w, Y = lerp(e.y, e.y1, u) + (hash(q, sd, 2) - 0.5) * 2 * w, Z = lerp(e.z, e.z1, u) + (hash(q, sd, 3) - 0.5) * 2 * w; fx.strip(px, py, pz, X, Y, Z, e.s0 * (0.6 + f), e.r * 1.8, e.g * 1.8, e.b * 1.8, min(1, f * 2) * room, SH.beam, 0, 1); if (hash(q, sd, 5) > 0.62) fx.strip(X, Y, Z, X + (hash(q, sd, 6) - 0.5) * 0.5, Y + (hash(q, sd, 7) - 0.5) * 0.5, Z + (hash(q, sd, 8) - 0.5) * 0.5, e.s0 * 0.5, e.r, e.g, e.b, f * room, SH.beam, 0, 1); px = X; py = Y; pz = Z; }
      }
      else if (e.kind === 'beam') { const a = sin(min(1, k * 3) * PI / 2) * f; fx.strip(e.x, e.y, e.z, e.x1, e.y1, e.z1, e.s0 * (0.5 + f), e.r * 1.6, e.g * 1.6, e.b * 1.6, a, SH.beam, 0, 1); }
      else if (e.kind === 'col') { const a = min(1, k * 6) * f, hh = e.s1 / 2; const o = e.style === 'behind' ? 0.22 : -0.12; fx.quad(e.x + FLATF[0] * o, e.y + hh, e.z + FLATF[2] * o, FLATR[0] * e.s0, 0, FLATR[2] * e.s0, 0, hh, 0, e.r * 1.6, e.g * 1.6, e.b * 1.6, a, SH.squares, e.seed, 1); }
      else if (e.kind === 'slash') fx.bill(e.x, e.y, e.z, e.s0, e.s0 * e.s1, e.rot, e.r * 1.5, e.g * 1.5, e.b * 1.5, 0.95 * room, SH.slash, k, 1);
      else if (e.kind === 'star') fx.bill(e.x, e.y, e.z, e.s0 * (0.5 + f), e.s0 * (0.5 + f), e.rot + k, e.r * 1.5, e.g * 1.5, e.b * 1.5, f * room, SH.star, 0, 1);
      else if (e.kind === 'sigil') { const v = e.uid && vis.get(e.uid); if (v) { e.x = v.x; e.z = v.z; } const a = min(1, k * 5) * min(1, f * 3), s = e.s0 * (0.7 + 0.3 * ease(k * 4)); if (e.style === 'floor') fx.ground(e.x, 0.03, e.z, s, e.r * 1.6, e.g * 1.6, e.b * 1.6, a, SH.sigil, 1.2, 1); else fx.bill(e.x, e.y, e.z, s, s, 0, e.r * 1.6, e.g * 1.6, e.b * 1.6, a * room, SH.sigil, 1.5, 1); }
      else if (e.kind === 'flames') { const v = e.uid && vis.get(e.uid); if (v) { e.x = v.x; e.z = v.z; } const a = min(1, f * 3) * room; for (let q = 0; q < 5; q++) { const o = (q - 2) * 0.13; fx.quad(e.x + cam.r[0] * o - cam.f[0] * 0.12, e.y + e.s0 * (q & 1 ? 0.8 : 1), e.z + cam.r[2] * o - cam.f[2] * 0.12, cam.r[0] * 0.2, 0, cam.r[2] * 0.2, 0, e.s0 * (q & 1 ? 0.8 : 1), 0, e.r, e.g, e.b, a, SH.flame, (q * 0.37 + e.seed) % 1, 0.45); } putLight(e.x, 0.6, e.z, 3, e.r * a, e.g * a, e.b * a, -1, 0, 0); }
      else if (e.kind === 'howl') { const q = 1 - f * f, s0 = lerp(e.s0, e.s1, q), n = max(3, Math.round(s0 / 0.052)), s = n * 0.052; fx.bill(lerp(e.x, e.x1, q), lerp(e.y, e.y1, q), lerp(e.z, e.z1, q), s, s, 0, e.r * 1.1, e.g * 1.1, e.b * 1.1, min(1, f * 1.7), SH.ring, n + e.p, 1); }      // a square of sound on its way to him
      else if (e.kind === 'thread') {                       // a thread pulled out of his coat: a row of squares, the far end first
        const n = 18, a = min(1, f * 4); let px = 0, py = 0, pz = 0, had = false; for (let q = 0; q < n; q++) { const u = clamp(k * 1.7 - q / (n - 1) * 0.7, 0, 1), w = sin(u * 9 + e.seed + e.t * 5) * e.p * sin(u * PI), X = lerp(e.x, e.x1, u) + FLATR[0] * w, Y = lerp(e.y, e.y1, u) + sin(u * PI) * e.s1 + cos(u * 7 + e.seed) * e.p * 0.5 * sin(u * PI), Z = lerp(e.z, e.z1, u) + FLATR[2] * w, s = e.s0 * (0.55 + 0.45 * u); if (had && (X !== px || Z !== pz)) fx.strip(px, py, pz, X, Y, Z, s, e.r, e.g, e.b, a, SH.px, 0, 0.1); px = X; py = Y; pz = Z; had = true; }
      }
      else if (e.kind === 'proj') projectile(e, k, dt);
      else if (e.kind === 'shot') shot(e, k, dt);
    }
  }
  /* things in flight: style decides the body and the trail */
  function aimAt(e) { const v = e.uid != null && vis.get(e.uid); if (v) { e.x1 = v.x; e.z1 = v.z; e.y1 = v.h * 0.55; } }
  function projectile(e, k, dt) {
    aimAt(e); const q = e.style === 'venom' ? k : k * k * 0.6 + k * 0.4, x = lerp(e.x, e.x1, q), z = lerp(e.z, e.z1, q), y = lerp(e.y, e.y1, q) + (e.style === 'venom' ? sin(k * PI) * 0.35 : e.style === 'fire' ? sin(k * PI) * 0.08 : 0), s = e.s0;
    const dx = e.x1 - e.x, dy = e.y1 - e.y, dz = e.z1 - e.z, il = 1 / (hypot(dx, dy, dz) || 1), bx = e.lx == null ? 0 : e.lx - x, by = e.lx == null ? 0 : e.ly - y, bz = e.lx == null ? 0 : e.lz - z; let u = 0; e.lx = x; e.ly = y; e.lz = z; e.trail += dt * 90 * TIERS[tier].parts;
    if (e.style === 'fire') { fx.bill(x, y, z, s * 2.6, s * 2.6, 0, e.r * 0.8, e.g * 0.8, e.b * 0.8, 0.7, SH.soft, 0, 1); fx.bill(x, y, z, s, s, time * 9, 2.6, 1.6, 0.7, 1, SH.smoke, e.seed, 0.6); fx.bill(x, y, z, s * 0.6, s * 0.6, -time * 7, 3, 2.6, 1.8, 1, SH.smoke, e.seed + 1, 1); while (e.trail > 1) { e.trail--; u = random(); const p = part(x + bx * u + rnd(-0.05, 0.05), y + by * u + rnd(-0.05, 0.05), z + bz * u + rnd(-0.05, 0.05), random() < 0.5 ? '#ffb050' : e.color, rnd(0.2, 0.45), rnd(0.015, 0.05)); p.s1 = 0; p.vy = rnd(0, 0.4); boost(p, 1.6); } }
    else if (e.style === 'frost') { const l = s * 3.4; fx.strip(x - dx * il * l, y - dy * il * l, z - dz * il * l, x + dx * il * l, y + dy * il * l, z + dz * il * l, s * 0.75, e.r * 1.7, e.g * 1.7, e.b * 1.7, 1, SH.shard, 0, 0.35); fx.bill(x, y, z, s * 2.4, s * 2.4, 0, e.r * 0.5, e.g * 0.5, e.b * 0.6, 0.7, SH.soft, 0, 1); while (e.trail > 2) { e.trail -= 2; u = random(); const p = part(x + bx * u + rnd(-0.06, 0.06), y + by * u + rnd(-0.06, 0.06), z + bz * u + rnd(-0.06, 0.06), '#dff2ff', rnd(0.3, 0.6), rnd(0.01, 0.022)); p.vy = -0.2; p.s1 = 0; } }
    else if (e.style === 'venom') { fx.bill(x, y, z, s * 1.1, s * 0.9, time * 5, e.r * 1.3, e.g * 1.3, e.b * 1.3, 1, SH.smoke, e.seed, 0.1); fx.bill(x - 0.01, y + s * 0.3, z, s * 0.4, s * 0.4, 0, 1.6, 2, 1, 0.9, SH.soft, 0, 1); while (e.trail > 3) { e.trail -= 3; u = random(); const p = part(x + bx * u, y + by * u, z + bz * u, e.color, rnd(0.3, 0.6), rnd(0.012, 0.028)); p.grav = 3; p.add = 0.2; p.s1 = 0.005; } }
    else { fx.bill(x, y, z, s * 3, s * 3, 0, e.r * 0.9, e.g * 0.9, e.b * 0.9, 0.8, SH.soft, 0, 1); fx.bill(x, y, z, s * 1.1, s * 1.1, time * 6, 0.02, 0.0, 0.05, 1, SH.smoke, e.seed, 0); fx.bill(x, y, z, s * 1.4, s * 1.4, 0, e.r * 2, e.g * 2, e.b * 2, 1, SH.ring, 0.22, 1); while (e.trail > 1.4) { e.trail -= 1.4; u = random(); const p = part(x + bx * u + rnd(-0.08, 0.08), y + by * u + rnd(-0.08, 0.08), z + bz * u + rnd(-0.08, 0.08), random() < 0.4 ? '#efe0ff' : e.color, rnd(0.25, 0.5), rnd(0.015, 0.04)); p.s1 = 0; p.wob = 0.4; } }
    putLight(x, y, z, 3.4, e.r * 1.3, e.g * 1.3, e.b * 1.3, -1, 0, 0);
  }
  function impact(e) {
    aimAt(e); const x = e.x1 - cam.f[0] * 0.15, y = e.y1, z = e.z1 - cam.f[2] * 0.15; flash(x, y, z, e.color, 4.5, 3.6, 0.3);
    if (e.style === 'fire') { burst(x, y, z, '#ff9a3c', 26, 2.1, 0.045, 0.5, { grav: 2, drag: 2, boost: 1.8 }); burst(x, y, z, '#ffe0a0', 10, 3, 0.025, 0.4, { stretch: 4, drag: 2, boost: 1.6 }); for (let i = 0; i < count(5); i++) { const p = part(x + rnd(-0.1, 0.1), y + rnd(-0.1, 0.1), z, '#5a3c3a', rnd(0.6, 1), 0.08); p.shape = SH.smoke; p.add = 0; p.a = 0.5; p.s1 = 0.26; p.vy = 0.5; p.lit = true; } kickShake(0.35); }
    else if (e.style === 'frost') { burst(x, y, z, '#d8f0ff', 14, 2.4, 0.045, 0.55, { grav: 5, shape: SH.shard, boost: 1.2 }); burst(x, y, z, '#8ad0ff', 10, 1.2, 0.02, 0.6, { drag: 2 }); kickShake(0.15); }
    else if (e.style === 'venom') { burst(x, y, z, '#9ae04a', 14, 1.6, 0.03, 0.6, { grav: 5 }); for (let i = 0; i < count(4); i++) bubble(x, y, z, e.color); }
    else { burst(x, y, z, '#a070ff', 18, 1.8, 0.03, 0.5, { drag: 3, boost: 1.5 }); const r = eff('star', 0.25, '#e0c8ff'); r.x = x; r.y = y; r.z = z; r.s0 = 0.3; kickShake(0.2); }
  }
  /* What a crossbow, wand or staff sends off instead of a slash: there in a tenth of a second, so what lands with it is held back until then. style bolt, wand or staff.
     p: 1 for a critical blow, -1 for one that goes past. s0: size, s1: 1 when it belongs to an ability and the blow itself has been drawn already */
  const SHOOTS = { crossbow: 'bolt', wand: 'wand', staff: 'staff' }, tmpTip = { x: 0, y: 0, z: 0 };
  function shoot(v, x, y, z, color, crit, big, late, past) {
    muzzle(tmpTip); const o = tmpTip, d = hypot(x - o.x, z - o.z), e = eff('shot', clamp(d * 0.05, 0.07, 0.12), color); e.style = SHOOTS[weapon.type] || 'bolt'; e.uid = past ? null : v.uid; e.x = o.x; e.y = o.y; e.z = o.z; e.x1 = x; e.y1 = y; e.z1 = z; e.p = past ? -1 : crit ? 1 : 0; e.s0 = big ? 1.4 : 1; e.s1 = late ? 1 : 0; vm.tipC = color; vm.tipT = 1; return e;
  }
  function shot(e, k, dt) {
    const x = lerp(e.x, e.x1, k), y = lerp(e.y, e.y1, k), z = lerp(e.z, e.z1, k), dx = e.x1 - e.x, dy = e.y1 - e.y, dz = e.z1 - e.z, il = 1 / (hypot(dx, dy, dz) || 1), ux = dx * il, uy = dy * il, uz = dz * il, s = e.s0, back = min(k * hypot(dx, dy, dz), 0.5);
    fx.strip(x, y, z, x - ux * back, y - uy * back, z - uz * back, 0.007 * s, e.r, e.g, e.b, 0.55, SH.px, 0, 1);      // where it has been since the last picture
    if (e.style === 'bolt') {
      const l = 0.085 * s, w = 0.011 * s; fx.strip(x - ux * l, y - uy * l, z - uz * l, x + ux * l, y + uy * l, z + uz * l, w, 0.42, 0.27, 0.13, 1, SH.px, 0, 0); fx.strip(x + ux * l, y + uy * l, z + uz * l, x + ux * l * 1.55, y + uy * l * 1.55, z + uz * l * 1.55, w * 1.7, 0.4 + e.r * 0.8, 0.4 + e.g * 0.8, 0.4 + e.b * 0.8, 1, SH.px, 0, 0.2);
      fx.strip(x - ux * l * 1.15, y - uy * l * 1.15, z - uz * l * 1.15, x - ux * l * 0.7, y - uy * l * 0.7, z - uz * l * 0.7, w * 2.2, 0.75, 0.68, 0.55, 1, SH.px, 0, 0);
    } else {
      const q = (e.style === 'staff' ? 0.036 : 0.025) * s, a = floor(e.t * 60 / 2) & 1 ? 0.8 : 1.15; for (const [i, j] of [[2.6 * a, 0.7], [0.7, 2.6 * a], [1.7, 1.7]]) fx.bill(x, y, z, q * i, q * j, 0, e.r * 1.1, e.g * 1.1, e.b * 1.1, 0.6, SH.px, 0, 1); fx.bill(x, y, z, q, q, 0, e.r + 1.2, e.g + 1.2, e.b + 1.2, 1, SH.px, 0, 0.4);
      if (e.style === 'staff') for (let i = 0; i < 2; i++) { const t = e.t * 40 + i * PI; fx.bill(x + cam.r[0] * cos(t) * q * 3, y + sin(t) * q * 3, z + cam.r[2] * cos(t) * q * 3, q * 0.45, q * 0.45, 0, e.r * 2, e.g * 2, e.b * 2, 1, SH.px, 0, 1); }
      for (let i = times(dt * 60); i > 0; i--) { const u = back * random(), p = part(x - ux * u, y - uy * u, z - uz * u, e.color, rnd(0.15, 0.35), rnd(0.006, 0.013)); p.s1 = 0; p.vy = rnd(-0.1, 0.2); boost(p, 1.5); } putLight(x, y, z, 2, e.r * 0.8, e.g * 0.8, e.b * 0.8, -1, 0, 0);
    }
  }
  function arrive(e) {
    if (e.p < 0) return; const v = vis.get(e.uid), x = e.x1, y = e.y1, z = e.z1;
    if (e.style === 'bolt') burst(x, y, z, '#a8845a', 4, 1.6, 0.012, 0.5, { grav: 7, solid: true, up: 0.6 }); else { const s = eff('star', 0.16, e.color); s.x = x; s.y = y; s.z = z; s.s0 = (e.style === 'staff' ? 0.2 : 0.15) * e.s0; burst(x, y, z, e.color, e.style === 'staff' ? 9 : 6, 1.7, 0.016, 0.35, { drag: 2, boost: 1.6 }); }
    if (v && !e.s1) struck(v, x, y, z, e.style === 'bolt' && e.color === DTYPE.phys ? null : e.color, e.p > 0);
  }
  function bubble(x, y, z, color) { const p = part(x + rnd(-0.18, 0.18), y + rnd(-0.25, 0.2), z + rnd(-0.1, 0.1), color, rnd(0.6, 1.1), rnd(0.018, 0.04)); p.shape = SH.bubble; p.vy = rnd(0.2, 0.5); p.wob = 0.2; p.add = 0.4; return p; }

  /* ================================================================== camera */
  const cam = { x: 0, y: EYE, z: 0, yaw: 0, pitch: 0, roll: 0, f: [1, 0, 0], r: [0, 0, 1], u: [0, 1, 0], tx: 1, ty: 1, wide: 1, tall: 1, near: 0.04, far: 40 };
  const track = { t: new Float64Array(12), x: new Float32Array(12), y: new Float32Array(12), a: new Float32Array(12), n: 0, pt: 0, rate: 1, last: -1 };
  const hero = { x: 0, z: 0, yaw: 0, walk: 0, speed: 0, init: false };
  let shake = 0, fovKick = 0, sway = 0, dodgeLean = 0, recoil = 0, stairsT = 0, deadT = 0, leftT = 0, hurt = 0, fade = 1, fadeTarget = 0, fadeRate = 1.4, flashA = 0, expo = 1, grey = 0, turnV = 0, combatK = 0;
  let flashC = [1, 1, 1]; const fadeRGB = [0.02, 0.008, 0.02];
  const kickShake = v => { if (!reduced) shake = min(1.4 * ease5(), shake + v * ease5()); };
  /* the edge of the view, one thing at a time: what is there keeps its colour until it has faded, or until something worse comes a while later. type: a kind of damage */
  const edge = { c: new Float32Array([0.72, 0.16, 0.09, 0]), type: 'phys', at: -9 };
  function wound(a, type) {
    const t = AT.EDGE && AT.EDGE[type] ? type : 'phys'; if (t !== edge.type && (hurt < 0.12 || a > hurt && time - edge.at > 0.2)) { edge.type = t; edge.at = time; if (AT.EDGE) edge.c.set(AT.EDGE[t]); } hurt = max(hurt, a);
  }
  const kickFlash = (c, a) => { flashC = lin(c); flashA = max(flashA, (reduced ? a * 0.35 : a) * ease5()); };

  /* the sim ticks 20 times a second; play its positions back one tick late so motion is smooth */
  function followHero(run, dt) {
    const h = run.hero, T = track;
    if (run.time !== T.last || !T.n) {
      if (T.n && (hypot(h.x - T.x[0], h.y - T.y[0]) > 1.6 / ease5() || run.time < T.last)) { T.n = 0; hero.init = false; }
      for (let i = min(T.n, 11); i > 0; i--) { T.t[i] = T.t[i - 1]; T.x[i] = T.x[i - 1]; T.y[i] = T.y[i - 1]; T.a[i] = T.a[i - 1]; }
      T.t[0] = run.time; T.x[0] = h.x; T.y[0] = h.y; T.a[0] = h.ang; if (T.n < 12) T.n++;
      if (T.n === 1) T.pt = run.time;
    }
    if (dt > 0) { const r = clamp((run.time - T.last) / dt, 0, 12); if (T.last >= 0) T.rate += (r - T.rate) * (1 - perSec(0.95, dt)); T.pt += dt * T.rate; T.pt += (run.time - 0.06 * max(1, T.rate) - T.pt) * min(1, dt * 7); T.pt = clamp(T.pt, run.time - 0.5, run.time); } T.last = run.time;
    let i = 0; while (i < T.n - 1 && T.t[i + 1] > T.pt) i++; const j = min(i + 1, T.n - 1), k = i === j ? 0 : clamp((T.t[i] - T.pt) / (T.t[i] - T.t[j] || 1), 0, 1), X = lerp(T.x[i], T.x[j], k), Z = lerp(T.y[i], T.y[j], k);
    let da = T.a[j] - T.a[i]; da -= Math.round(da / TAU) * TAU; let A = T.a[i] + da * k;
    if (!hero.init) { hero.x = X; hero.z = Z; hero.yaw = A; hero.init = true; }
    const s = 1 - exp(-dt * 22 / ease5()), ox = hero.x, oz = hero.z; hero.x += (X - hero.x) * s; hero.z += (Z - hero.z) * s; const moved = hypot(hero.x - ox, hero.z - oz); hero.walk += moved; if (dt > 0) hero.speed += (moved / dt - hero.speed) * min(1, dt * 8);
    let dy = A - hero.yaw; dy -= Math.round(dy / TAU) * TAU; const st = dy * (1 - exp(-dt * 9)); hero.yaw += st; if (dt > 0) turnV += (st / dt - turnV) * min(1, dt * 10);
  }
  function aimCamera(x, y, z, yaw, pitch, roll) {
    cam.x = x; cam.y = y; cam.z = z; cam.yaw = yaw; cam.pitch = pitch; cam.roll = roll; const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch), cr = cos(roll), sr = sin(roll);
    const f = cam.f, r = cam.r, u = cam.u; f[0] = cy * cp; f[1] = sp; f[2] = sy * cp; const ux = -cy * sp, uy = cp, uz = -sy * sp;
    r[0] = -sy * cr + ux * sr; r[1] = uy * sr; r[2] = cy * cr + uz * sr; u[0] = ux * cr + sy * sr; u[1] = uy * cr; u[2] = uz * cr - cy * sr;
    // tall or square views widen the vertical angle so a full pack still fits across
    const asp = W / H; let t = Math.tan(0.555 * (1 + fovKick)); if (t * asp < 0.74) t = min(0.74 / asp, 1.02); cam.wide = t * asp; cam.tall = t; t *= zoom; cam.ty = t; cam.tx = t * asp;
    const A = 1 / cam.tx, B = 1 / cam.ty, n = cam.near, q = cam.far, C = (q + n) / (q - n), D = -2 * q * n / (q - n), dr = -(r[0] * x + r[1] * y + r[2] * z), du = -(u[0] * x + u[1] * y + u[2] * z), df = -(f[0] * x + f[1] * y + f[2] * z);
    vp[0] = r[0] * A; vp[4] = r[1] * A; vp[8] = r[2] * A; vp[12] = dr * A; vp[1] = u[0] * B; vp[5] = u[1] * B; vp[9] = u[2] * B; vp[13] = du * B;
    vp[2] = f[0] * C; vp[6] = f[1] * C; vp[10] = f[2] * C; vp[14] = df * C + D; vp[3] = f[0]; vp[7] = f[1]; vp[11] = f[2]; vp[15] = df;
  }
  /* the hero may stop in a doorway or beside a corner; lean in or step aside just enough that nothing hides half the pack */
  let gaze = 0, down = null, step = 0, stepGoal = 0, stepT = 0, side = 0, sideGoal = 0, fallSide = 1;
  const LEAN = [0, 0.2, -0.2, 0.36, -0.36], DIE = { knees: 0.3, tip: 1.75, blink: 3.05, dark: 3.75 }; let fell = 0;      // seconds into the death scene; the summary comes at app.js DEATH_HOLD
  const thud = () => { if (MD.Audio) MD.Audio.play('thud'); }, hurry = () => (MD.App && MD.App.hurry ? MD.App.hurry() : 1);
  function leanIn(run) {
    if (land.k > 0 && land.v) { standBack(run); return; }
    const c = cos(run.hero.ang), s = sin(run.hero.ang), open = level.open; let bs = -1e9; stepGoal = sideGoal = 0;
    for (let q = 0; q < 5; q++) for (let t = 0; t < 0.95; t += 0.15) {
      const o = LEAN[q], x = run.hero.x + c * t - s * o, z = run.hero.y + s * t + c * o; if (!open(floor(x + c * 0.18), floor(z + s * 0.18)) || !open(floor(x - s * o * 0.5), floor(z + c * o * 0.5))) break;
      let score = -t * 0.35 - abs(o) * 0.8, near = 9;
      for (const e of run.enemies) { if (!e.active || e.dead) continue; const dx = e.x - x, dz = e.y - z, d = hypot(dx, dz), f = dx * c + dz * s, v = vis.get(e.uid); near = min(near, d / max(0.85, v ? v.h : 1)); const lx = -dz / d * 0.4, lz = dx / d * 0.4; score += (sightline(open, x, z, e.x, e.y) ? 1.4 : 0) + (sightline(open, x, z, e.x + lx, e.y + lz) ? 1 : 0) + (sightline(open, x, z, e.x - lx, e.y - lz) ? 1 : 0) + (sightline(open, x, z, e.x + lx / 2, e.y + lz / 2) ? 0.7 : 0) + (sightline(open, x, z, e.x - lx / 2, e.y - lz / 2) ? 0.7 : 0); if (abs(-s * dx + c * dz) > f * cam.wide * 0.95) score -= 1.5; }
      if (t > 0 && near < 1.22) break;
      // walls close to the lens eat the picture: feel ahead across the view
      for (let k = -2; k < 3; k++) { const a = run.hero.ang + k * 0.24; if (!open(floor(x + cos(a) * 0.5), floor(z + sin(a) * 0.5))) score -= 0.7; else if (!open(floor(x + cos(a) * 0.95), floor(z + sin(a) * 0.95))) score -= 0.4; }
      if (score > bs) { bs = score; stepGoal = t; sideGoal = o; }
    }
    const v = barred(run); if (v && stepGoal < 0.05 && cam.tall < 0.7) { stepGoal = 0; backOff(run, v, sideGoal, roomFor(v) - hypot(v.x - run.hero.x, v.z - run.hero.y) + 0.09); }
  }
  /* A boss or a warden has a bar over the view, and he is to be seen whole below it, hat and all. First the view gets wider, by no more than the landings allow it, and where that is
     not enough he steps back, by no more than is needed. He never looks up for it: the marks of the heavy blows are on the floor. On a phone held upright there is nearly room as it is: he does not step back there */
  const WIDEST = 1.28, LOOKS = 0.1, underBar = () => (cssH < 400 ? 56 : cssW < 900 ? 124 : 86);      // LOOKS: how far down he looks in a fight. underBar: css pixels taken by the boards and the bar (last block of css/fight.css)
  function barred(run) { let b = null; for (const e of run.enemies) if (e.active && !e.dead && (e.boss || e.champion && !b)) b = vis.get(e.uid) || b; return b; }
  const clear = () => clamp(1 - 2 * underBar() / (cssH || 1), 0.42, 0.86) * cam.tall, hat = v => { const s = sprites.get(v.id + 'idle0'); return v.h * (1 - (s && s.body ? s.body.top : 0)) + 0.03 - EYE; };
  const roomFor = v => hat(v) / Math.tan(Math.atan(clear() * WIDEST) - LOOKS), wideFor = (v, f) => Math.tan(Math.atan(hat(v) / f) + LOOKS) / clear();
  /* while a boss falls the camera stays where it is */
  function falls() { for (const v of vis.values()) if (v.boss && v.dead >= 0 && v !== land.v) return true; return false; }
  /* close in on small packs: narrow the view until the fight fills it, but keep every fighter and its name plate inside */
  let zoom = 1;
  function frameFight(run, dt, fight) {
    if (falls()) return; let want = 1;
    if (fight) {
      const c = cos(hero.yaw), s = sin(hero.yaw), x = hero.x + c * step - s * side, z = hero.z + s * step + c * side; let nx = 0, ny = 0;
      for (const e of run.enemies) { if (!e.active || e.dead) continue; const v = vis.get(e.uid); if (!v) continue; const dx = e.x - x, dz = e.y - z, f = dx * c + dz * s; if (f < 0.4) { nx = 9; break; } nx = max(nx, (abs(-s * dx + c * dz) + v.w * 0.56) / f); ny = max(ny, (v.h + 0.42 - EYE) / f + 0.1, EYE / f + 0.06); }
      if (drops.length) nx = max(nx, cam.wide);          // leave room for the loot
      want = nx ? clamp(max(nx * 1.06 / cam.wide, ny / cam.tall), 0.7, 1) : zoom;
      if (land.k > 0) want = keepWhole(run, nx); else { const v = barred(run); if (v) want = max(want, min(WIDEST, wideFor(v, max(0.9, (v.x - x) * c + (v.z - z) * s)))); }
    }
    zoom += (want - zoom) * min(1, dt * (want > zoom ? 5 : 2.2));
  }
  /* how much of his steps is felt: none of them once they are more than the eye can follow */
  const gait = () => (reduced ? 0 : min(1, hero.speed / 1.6) * clamp((30 - hero.speed) / 15, 0, 1));
  function cameraFor(run, dt) {
    const st = run.state, dead = st === 'dead', left = st === 'left', stairs = st === 'stairs', fight = st === 'combat' || (st === 'draft' && run.enemies.some(e => e.active && !e.dead));
    combatK += ((fight ? 1 : 0) - combatK) * min(1, dt * 4); stairsT = stairs ? stairsT + dt : 0; deadT = dead ? deadT + dt * hurry() : 0; leftT = left ? leftT + dt : 0;
    stepT -= dt; if (fight && level) { if (stepT <= 0 && !falls()) { stepT = 0.4; leanIn(run); } } else if (!dead && !falls()) { stepGoal = sideGoal = 0; stepT = 0; } step += (stepGoal - step) * min(1, dt * 3.2); side += (sideGoal - side) * min(1, dt * 3.2);
    frameFight(run, dt, fight);
    const bobK = gait(), ph = hero.walk * PI / 0.72, bobY = -abs(sin(ph)) * 0.034 * bobK, bobX = cos(ph) * 0.014 * bobK, br = reduced ? 0 : sin(time * 1.7) * 0.0045;
    const sh = (shake + land.loud * 0.07 * land.k) * shakePref, n = time * 31, jx = sin(n * 1.3) * sh, jy = sin(n * 1.7 + 2) * sh, jr = sin(n * 1.1 + 4) * sh;
    let x = hero.x, y = EYE + bobY + br, z = hero.z, yaw = hero.yaw + jx * 0.02, pitch = lerp(-0.055, -0.1, combatK) + jy * 0.018 - recoil * 0.05, roll = bobX * 0.35 + jr * 0.018 - clamp(turnV * 0.012, -0.05, 0.05) + dodgeLean * 0.09;
    const rx = -sin(hero.yaw), rz = cos(hero.yaw), across = bobX + jx * 0.012 + dodgeLean * 0.14 + side; x += rx * across; z += rz * across; y += jy * 0.012;
    x += cos(hero.yaw) * (step - recoil * 0.07); z += sin(hero.yaw) * (step - recoil * 0.07);
    gaze += ((st === 'event' ? 1 : 0) - gaze) * min(1, dt * 4 * max(1, track.rate * 0.7)); pitch -= gaze * 0.17;
    if (land.k > 0) { const q = ease(land.k); pitch = lerp(pitch, land.pitch + jy * 0.018, q) - land.look * 0.045 + land.jump * 2 * cam.ty / H; if (land.face > 0) { let dy = Math.atan2(land.z - z, land.x - x) - yaw; dy -= Math.round(dy / TAU) * TAU; yaw += dy * ease(land.face); } }
    /* down the steps: square up to them, whichever side he came from, and go on down until it is dark. down: where he set off, in the well's own measure */
    if (!stairs) down = null;
    else if (level && level.well) {
      const w = level.well, q = clamp(stairsT * max(1, track.rate) / STAIRS, 0, 1), dx = x - w.x, dz = z - w.z, d = w.d; if (!down) { const a = dx * d[0] + dz * d[1], s = dz * d[0] - dx * d[1]; down = { a, s, near: run.map.exit === level.exit && a > -2.6 && abs(s) < 1.6 }; }
      if (down.near) {
        const a = lerp(down.a, 0.62, q * (0.8 + 0.2 * q)), s = down.s * (1 - ease(q / 0.32)), g = max(0, a - w.lip) * w.slope * ease(q * 5); x = w.x + d[0] * a - d[1] * s; z = w.z + d[1] * a + d[0] * s;
        let dy = Math.atan2(d[1], d[0]) - yaw; dy -= Math.round(dy / TAU) * TAU; yaw += dy * ease(q / 0.3); y -= g + (reduced ? 0 : abs(sin((a - w.lip) * PI / 0.4)) * 0.028 * min(1, q * 6)); pitch -= 0.62 * ease((a + 1.9) / 0.75) - 0.14 * ease((a + 0.1) / 0.6);
      } else { const k = ease(stairsT * max(1, track.rate) / 1.05); y -= k * k * 0.42; pitch -= k * 0.3; }      // let down through some other hole by somebody he met
    }
    /* he goes to his knees, looks at the floor for a while, looks up, and tips over. What killed him comes to have a look (updateEnemies) */
    if (dead) {
      if (!fell) { fell = 1; fallSide = level && !level.open(floor(hero.x + rx * 0.7), floor(hero.z + rz * 0.7)) ? -1 : 1; } const hit = (t, amp) => (deadT > t ? amp * exp(-(deadT - t) * 6) * abs(sin((deadT - t) * 14)) : 0);
      const kn = clamp((deadT - DIE.knees) / 0.4, 0, 1), k = kn * kn, tp = clamp((deadT - DIE.tip) / 0.75, 0, 1), q = tp * tp, sag = ease((deadT - DIE.knees - 0.2) / 0.7) * (1 - ease((deadT - DIE.tip + 0.45) / 0.5)), sw = reduced ? 0 : sin(deadT * 2.3) * 0.05 * (1 - q);
      if (fell === 1 && kn >= 1) { fell = 2; kickShake(0.5); thud(); } if (fell === 2 && tp >= 1) { fell = 3; kickShake(0.8); thud(); burst(x + cos(yaw) * 0.5, 0.03, z + sin(yaw) * 0.5, '#8a7a6c', 12, 0.9, 0.022, 0.8, { grav: 3, solid: true, up: 0.5 }); }
      y = lerp(lerp(y, 0.4, k), 0.17, q) + hit(DIE.knees + 0.4, 0.03) + hit(DIE.tip + 0.75, 0.04); roll += (sw * k + q * 1.2) * fallSide; pitch += -0.42 * sag + q * 0.13; const o = q * 0.2 + sw * k * 0.4; x += rx * o * fallSide; z += rz * o * fallSide;
    } else fell = 0;
    if (left && run.turned) { const k = reduced ? 0 : ease(leftT * hurry() / 1.7); yaw += k * 1.9 * land.exit; pitch = lerp(pitch, -0.2, k); }      // he turns round and goes. Nobody died, nobody climbed
    else if (left && run.won) pitch += reduced ? 0 : ease(leftT / 2.4) * 0.3;
    else if (left) { const k = ease(leftT / 1.4); y += k * 0.5; pitch += k * 0.5; }
    aimCamera(x, y, z, yaw, pitch, roll);
  }
  function decay(dt) {
    shake *= exp(-dt * 7.5); hurt *= exp(-dt * 3.6); flashA *= exp(-dt * 8); dodgeLean *= exp(-dt * 5); recoil *= exp(-dt * 9); fovKick *= exp(-dt * 3.2);
    fade += clamp(fadeTarget - fade, -dt * (deadT ? 4 : fadeRate), dt * (deadT ? 1.25 : leftT && land.quiet ? 0.85 * hurry() : 2.6) * (stairsT ? max(1, track.rate) : 1));
  }

  /* ================================================================== the run on screen: enemies, props, spirits */
  let cur = null, curMap = null, curFloor = -1; const look = { fog: [0, 0, 0], fogD: 0.12, hi: [0.1, 0.1, 0.1], lo: [0.05, 0.05, 0.05], torch: '#ffb066', torchL: [1, 0.6, 0.3], grade: [0, 0, 0], emis: 1.5 };
  const vis = new Map(), warm = []; let vmLight = [1, 1, 1], weaponKey = null;
  const VIS_POOL = [], AS_PAINTED = { face: 1, tall: 1 };      // face: -1 when he stands the other way round (js/gfx/twins.js)
  function newVis(e) {
    const v = VIS_POOL.pop() || {}; v.uid = e.uid; v.id = e.looks || e.id /* js/again.js */; v.fam = e.family; v.x = e.x; v.z = e.y; v.seed = hash(e.uid | 0, 7, 3) * 9 + (typeof e.uid === 'string' ? e.uid.length : 0); v.flash = 0; v.flashCd = 0; v.shockT = 0; v.kx = 0; v.kz = 0; v.lunge = 0; v.lungeD = 1; v.pop = 0; v.dead = -1; v.lastAtk = e.lastAtk; v.boss = !!e.boss; v.champ = !!e.champion; v.elite = e.elite || null; v.e = e; v.wind = 0; v.roll = 0; v.ember = 0; v.active = false; v.seen = 0; v.walk = 0; v.phase = 0; v.w = v.h = 1; v.end = 0; v.blow = ''; v.body = null;
    const i = MD.Sprites.info(v.id), own = MD.Twins ? MD.Twins.of(e, cur) : AS_PAINTED, k = (v.boss ? 1.5 : v.champ ? 1.2 : v.elite ? 1.1 : 1) * own.tall; v.face = own.face; v.h = (i ? i.scale : 0.95) * k; v.w = v.h * (i ? i.w / i.h : 0.8); if (AT.meet) AT.meet(v, e); v.side = v.face;
    v.rise = 0; v.dark = false; v.pit = 0; v.dug = false; v.pose = 0; v.last = false; v.tag = e.owner ? 1 : 0; v.poseOf = e.pose || ''; v.posed = posing(e) ? 1 : 0; v.inside = v.posed > 0 && !!INSIDE[v.poseOf]; greet(v, e);
    const m = v.elite && MD.DATA.eliteMods && MD.DATA.eliteMods[v.elite]; v.aura = lin(m && m.color || (v.champ ? '#ff9a4a' : '#e2533a')); vis.set(e.uid, v); return v;
  }
  function killVis(v) {
    if (v.dead >= 0) return; if (v.e && v.e.leaves) { v.dead = 9; marrowMotes(v.x, v.z, 12, v.h * 0.45); return; }      // he does not die, he kneels: js/again.js puts a picture of that in his place
    v.dead = 0; if (land.l && land.l.last && land.v && (land.v === v || land.v.e.dead)) { giveWay(v); return; } if (EN) { const s = sprites.get(v.id + 'idle0'); v.body = s && s.body || null; EN.begin(v, reduced || hurry() > 1.55 || v.posed > 0.5 && v.poseOf === 'lying'); /* he goes where he lies */ } const f = v.fam, y = v.h * 0.45, n = v.boss ? 3 : v.elite || v.champ ? 1.7 : 1;
    burst(v.x, y, v.z, CHIP[f] || CHIP.undead, 12 * n, 2.6, 0.03 * sqrt(n), 1.1, { grav: 7, solid: true, up: 1, shape: SH.shard });
    const c = EN && v.blow !== 'phys' && DTYPE[v.blow]; burst(v.x, y, v.z, v.pale ? '#b8dcff' : BLOOD[f] || BLOOD.undead, (c ? 7 : 14) * n, 2, 0.026, 0.8, { grav: 6, solid: f !== 'demon' && f !== 'construct', up: 0.6 }); if (c) burst(v.x, y, v.z, c, 7 * n, 2.2, 0.024, 0.7, { grav: 4, up: 0.8, boost: 1.4 });      // half of the bits have the colour of the last blow
    for (let i = 0; i < count((v.end ? 2 : 5) * n); i++) { const p = part(v.x + rnd(-0.2, 0.2) * n, rnd(0.05, v.h * (v.end ? 0.25 : 0.7)), v.z + rnd(-0.1, 0.1), '#8a7a74', rnd(0.7, 1.3), 0.08 * n); p.shape = SH.smoke; p.add = 0; p.a = 0.45; p.lit = true; p.s1 = 0.26 * n; p.vy = rnd(0.1, 0.4); }
    marrowMotes(v.x, v.z, v.boss ? 26 : v.elite || v.champ ? 12 : 6, y);
    flash(v.x, y, v.z, '#ffd9b0', v.boss ? 6 : 2, v.boss ? 6 : 2.6, v.boss ? 0.8 : 0.35);
    if (v.boss) { kickShake(1); ring(v.x, 0.04, v.z, 0.2, 3.4, 0.9, '#ffe0b0', 0.1); kickFlash('#ffe6c0', 0.3); for (let i = 0; i < 4; i++) flash(v.x + rnd(-0.3, 0.3), rnd(0.3, 1.1), v.z + rnd(-0.3, 0.3), look.torch, 4, 4, 0.4, i * 0.16); }
  }
  function marrowMotes(x, z, n, y) { n = count(n); for (let i = 0; i < n; i++) { const p = part(x + rnd(-0.15, 0.15), (y || 0.4) + rnd(-0.1, 0.2), z + rnd(-0.15, 0.15), i % 3 ? '#f3d9b8' : '#e08a86', rnd(0.75, 1.15), rnd(0.018, 0.034)); p.vx = rnd(-0.9, 0.9); p.vy = rnd(0.6, 1.6); p.vz = rnd(-0.9, 0.9); p.home = 1; p.drag = 1.5; p.delay = i * 0.02; boost(p, 1.7); p.shape = SH.shard; p.vr = 5; p.s1 = p.s0 * 0.7; } }
  const hasStatus = (e, k) => { const s = e.status && e.status[k]; return !!s && ((s.t == null || s.t > 0) && (s.n == null || s.n > 0)); };

  /* how he stands before he has noticed anything, e.pose: 'lying', 'sitting', 'back', 'row', and 'box' or 'heap' for somebody who is inside something and not to be seen. It holds until he acts, then eases out in 0.3 s; out of a box he climbs */
  const POSES = { lying: 1, sitting: 1, back: 1, row: 1, box: 1, heap: 1 }, INSIDE = { box: 1, heap: 1 }, posing = e => !!e && !e.dead && !!POSES[e.pose] && (!e.active || e.idle > 0 || !!e.phased);
  function strike(v, e, dt) {
    if (e.dead && v.posed > 0.5 && v.poseOf === 'lying') return;
    const on = posing(e); if (on) v.poseOf = e.pose; const was = v.posed; v.posed = clamp(v.posed + (on ? dt : -dt) / 0.3 * max(1, track.rate * 0.6), 0, 1); v.inside = on && !!INSIDE[v.poseOf]; if (!on && was === 1 && INSIDE[v.poseOf] && !e.dead) { v.posed = 0; v.rise = 1; v.dark = false; soil(v.x, v.z, 8); }
  }
  function updateEnemies(run, dt) {
    for (const e of run.enemies) {
      let v = vis.get(e.uid); if (!v) { if (e.dead) continue; v = newVis(e); v.e = e; if (e.active || run.state === 'combat') v.pop = 1; }
      const lean = deadT && e.active && !e.dead ? 0.3 * ease((deadT - DIE.tip - 0.5) / 1.2) : 0; v.e = e; const k = 1 - exp(-dt * 8), ox = v.x, oz = v.z; const mine = v === land.v; v.x += (lerp(e.x, run.hero.x, lean) + (mine ? land.ox : 0) - v.x) * k; v.z += (lerp(e.y, run.hero.y, lean) + (mine ? land.oz : 0) - v.z) * k; if (e.owner && !v.tag) v.tag = 1; v.walk += hypot(v.x - ox, v.z - oz);
      if (e.active && !v.active) { v.active = true; v.pop = 1; }
      if (e.lastAtk !== v.lastAtk) { v.lastAtk = e.lastAtk; if (e.lastAtk != null && !e.dead) { v.lungeD = clamp(0.36, 0.12, 0.42 / max(1, track.rate * 0.7)); v.lunge = v.lungeD; } }
      if (v.posed > 0 || e.pose) strike(v, e, dt); if (e.dead && v.dead < 0) killVis(v);
      v.wind = e.active && !e.dead && !e.move && (!v.act || v.act === 'broken') ? ease((clamp(e.atk || 0, 0, 1) - 0.62) / 0.38) : 0;
    }
    for (const v of vis.values()) {
      v.flash = max(0, v.flash - dt * 9); v.flashCd -= dt; v.shockT -= dt; v.lunge = max(0, v.lunge - dt); v.pop = max(0, v.pop - dt * 2.4); if (v.rise > 0) v.rise = max(0, v.rise - dt * (v.dark ? 0.8 : 0.75) * max(1, track.rate * 0.6)); if (v.dug || v.pit > 0) { v.dug = v.dug && !v.e.dead && hasStatus(v.e, 'stun'); v.pit = clamp(v.pit + (v.dug ? dt * 5 : -dt * 2.5) * max(1, track.rate * 0.6), 0, 1); } if (v.pose > 0) v.pose -= dt; const kd = exp(-dt * 9); v.kx *= kd; v.kz *= kd; v.roll *= kd;
      if (v.dead >= 0) { v.dead += dt; if (v.dead > (v.last ? v.boss ? 3.3 : 1.6 : v.boss ? 1.7 : 0.85)) { if (land.v === v) land.v = null; vis.delete(v.uid); if (VIS_POOL.length < 24) VIS_POOL.push(v); } } else if (v.e.dead === undefined && run.enemies.indexOf(v.e) < 0) vis.delete(v.uid); else if (run.enemies.indexOf(v.e) < 0) { killVis(v); }
    }
  }
  /* fast weapons land many hits a second: only the first in each window flashes, so a steady beating never bleaches the target */
  function hitVis(v, f) { const fresh = v.flashCd <= 0; if (fresh) { v.flash = max(v.flash, f * (v.room || 1)); v.flashCd = v.boss ? 0.34 : 0.2; } const dx = v.x - cam.x, dz = v.z - cam.z, il = 1 / (hypot(dx, dz) || 1), k = v.boss ? 0.05 : 0.13; v.kx = dx * il * k; v.kz = dz * il * k; v.roll = rnd(-0.1, 0.1) * (v.boss ? 0.4 : 1); return fresh; }

  /* ---------- sprite drawing ---------- */
  const SP = { flash: 0, fr: 1, fg: 1, fb: 1, tint: 0, tr: 0, tg: 0, tb: 0, aura: 0, ar: 0, ag: 0, ab: 0, crack: 0, cr: 0, cg: 0, cb: 0, dis: 0, glow: 1.6, fogK: 1, base: 0.6, seed: 0, alpha: 1, roll: 0, sx: 1, sy: 1, pull: 0, vm: false, flip: 1, fix: false, end: 0, endK: 0, char: 0, pad: 0, head: 0.5, rx: 0, rz: 1, nx: 1, nz: 0, lit: null };      // lit: [r, g, b], all the light there is on it, for what flies so close to a lamp that it would burn out
  const spReset = () => { SP.flash = SP.tint = SP.aura = SP.crack = SP.dis = SP.seed = SP.roll = SP.pull = SP.end = SP.char = SP.pad = 0; SP.glow = 1.6; SP.fogK = 1; SP.base = 0.6; SP.alpha = SP.sx = SP.sy = SP.flip = 1; SP.vm = SP.fix = false; SP.lit = null; SP.fr = 1.1; SP.fg = 1; SP.fb = 0.86; };
  const FLATR = [0, 0, 1], FLATF = [1, 0, 0];
  function beginSprites(m) {
    const p = P.sprite, u = p.u; gl.useProgram(p.p); gl.bindVertexArray(quadVAO); gl.uniformMatrix4fv(u.uVP, false, m); gl.uniform1i(u.uTex, 0); gl.uniform1i(u.uGlow, 1); gl.uniform1f(u.uT, time % 512); setLights(u);
    const cy = cos(cam.yaw), sy = sin(cam.yaw); FLATR[0] = -sy; FLATR[2] = cy; FLATF[0] = cy; FLATF[2] = sy;
  }
  function drawSprite(s, x, y, z, w, h) {
    const u = P.sprite.u, S = SP, pad = S.aura > 0 ? 7 : 0;
    gl.uniform3f(u.uPos, x, y, z); if (S.vm) { gl.uniform3f(u.uR, 1, 0, 0); gl.uniform3f(u.uU, 0, 1, 0); gl.uniform3f(u.uFw, 0, 0, 0); } else if (S.fix) { gl.uniform3f(u.uR, S.rx, 0, S.rz); gl.uniform3f(u.uU, 0, 1, 0); gl.uniform3f(u.uFw, -S.nx, 0, -S.nz); } else { gl.uniform3f(u.uR, FLATR[0], 0, FLATR[2]); gl.uniform3f(u.uU, 0, 1, 0); gl.uniform3f(u.uFw, FLATF[0], 0, FLATF[2]); }
    gl.uniform4f(u.uSize, w, h, max(S.pad, pad / s.w), pad / s.h); if (EN) gl.uniform4f(u.uEnd, S.end, S.endK, S.char, S.head); gl.uniform4f(u.uLean, S.roll, S.sx * S.flip, S.sy, S.pull); gl.uniform2f(u.uTexel, 1 / s.w, 1 / s.h);
    gl.uniform4f(u.uFlash, S.fr, S.fg, S.fb, S.flash); gl.uniform4f(u.uTint, S.tr, S.tg, S.tb, S.tint); gl.uniform4f(u.uAura, S.ar, S.ag, S.ab, S.aura); gl.uniform4f(u.uCrack, S.cr, S.cg, S.cb, S.crack);
    gl.uniform1f(u.uDis, S.dis); gl.uniform1f(u.uGlowK, S.glow); gl.uniform1f(u.uFogK, S.fogK); gl.uniform1f(u.uBase, S.base); gl.uniform1f(u.uSeed, S.seed); gl.uniform1f(u.uAlpha, S.alpha); gl.uniform1f(u.uIsVM, S.vm || S.lit ? 1 : 0); { const L = S.lit || vmLight; gl.uniform3f(u.uVM, L[0], L[1], L[2]); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.tex); gl.uniform1i(u.uPass, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (s.glow && (S.glow > 0 || !S.end) || S.aura > 0) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, s.glow || s.tex); if (!s.glow) gl.uniform1f(u.uGlowK, 0); gl.uniform1i(u.uPass, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); gl.disable(gl.BLEND); }
  }
  function shadowBlob(x, z, r, a, y) { decals.ground(x, (y || 0) + 0.012, z, r, 0, 0, 0, a, SH.blob, 0, 0, r * 0.62 + r * 0.38 * abs(FLATR[0])); }

  /* enemies and props share one far-to-near list */
  const items = []; for (let i = 0; i < 160; i++) items.push({ d: 0, kind: 0, o: null });
  let nItems = 0; const queue = (kind, o, x, z) => { if (nItems >= items.length) return; const it = items[nItems++]; it.kind = kind; it.o = o; it.d = (x - cam.x) * cam.f[0] + (z - cam.z) * cam.f[2]; if (it.d < -0.3 || it.d > 16) nItems--; };
  function sortItems() { for (let i = 1; i < nItems; i++) { const a = items[i]; let j = i - 1; while (j >= 0 && items[j].d < a.d) { items[j + 1] = items[j]; j--; } items[j + 1] = a; } }

  function drawEnemy(v, dt) {
    const e = v.e, breathe = reduced ? 0 : sin(time * (v.boss ? 1.6 : 2.6) + v.seed), dead = v.dead >= 0; let frame = 'idle0';
    const idleP = (time * (v.boss ? 0.8 : 1.15) + v.seed) % 1; if (idleP > 0.6) frame = 'idle1';
    const st = AT.pose(v, v === land.v), sx0 = 1 - breathe * 0.012, sy0 = 1 + breathe * 0.02; let push = st.push, aside = 0, up = 0, sx = sx0 * st.sx, sy = sy0 * st.sy, roll = v.roll + st.roll, y = st.y; if (st.atk) frame = 'attack';
    if (v === land.v) frame = poseOf(v, frame);
    if (v.walk && !dead && !reduced) y += abs(sin(v.walk * 7)) * 0.03;
    const ps = v.posed > 0 ? ease(v.posed) : 0, how = !ps ? '' : v.poseOf === 'lying' && v.w > v.h * 1.05 ? 'curled' : v.poseOf; if (ps && how !== 'back') { roll *= 1 - ps; sy = lerp(sy, 1 + (how === 'lying' ? 0 : breathe * 0.012), ps); sx = lerp(sx, how === 'lying' ? 1 + breathe * 0.03 : 1, ps); push *= 1 - ps; if (!dead) y *= 1 - ps; }
    if (v.pop > 0 && !ps) { const q = v.pop; sy *= 1 + sin(q * PI * 2.4) * q * 0.2; sx *= 1 - sin(q * PI * 2.4) * q * 0.13; y += max(0, sin((1 - q) * PI * 1.8)) * 0.1 * q; }
    const dx = cam.x - v.x, dz = cam.z - v.z, il = 1 / (hypot(dx, dz) || 1), maxPush = max(0.06, 1 / il - max(0.85, v.h * 1.02)), P2 = min(push, maxPush) - (v.dark ? ease(v.rise) * 0.55 : 0), down2 = how === 'lying' ? (v.seed > 5 ? 1 : -1) * ps : 0, x = v.x + dx * il * P2 + v.kx + FLATR[0] * (st.side + down2 * v.h * 0.46), z = v.z + dz * il * P2 + v.kz + FLATR[2] * (st.side + down2 * v.h * 0.46), s = enemySprite(v.id, frame, v.fam) || enemySprite(v.id, 'idle0', v.fam); if (!s) return;
    spReset(); SP.seed = v.seed; SP.flip = v.face; SP.roll = roll; SP.sx = sx; SP.sy = sy; SP.base = 1.05; SP.fogK = 0.55; SP.glow = 1.9 + v.pop * 3 + v.wind * 1.6; SP.flash = v.flash * (v.boss ? 0.5 : 0.8);
    if (down2) { SP.roll += down2 * PI / 2; y += min(v.w * 0.36, v.h * 0.27) * ps; } else if (how === 'curled') { SP.sy *= 1 - 0.32 * ps; SP.sx *= 1 + 0.06 * ps; } else if (how === 'sitting') y -= v.h * 0.33 * ps; else if (how === 'back') { if (ps > 0.5) SP.flip = -v.face; SP.tint = 0.6 * ps; SP.tr = SP.tg = SP.tb = 0; SP.glow *= 1 - ps; } if (how === 'lying' || how === 'curled') SP.glow *= 1 - ps * 0.9;      // whoever is broader than high sleeps as he stands, only flatter
    if (e && !dead) {
      if (hasStatus(e, 'chill')) { SP.tint = 0.42; SP.tr = 0.32; SP.tg = 0.72; SP.tb = 1.25; if (random() < dt * 5) { const p = part(x + rnd(-0.2, 0.2), rnd(0.1, v.h), z, '#dff2ff', 0.8, 0.014); p.vy = -0.25; p.wob = 0.2; } }
      if (hasStatus(e, 'poison')) { SP.tint = max(SP.tint, 0.26); SP.tr = 0.36; SP.tg = 0.85; SP.tb = 0.14; if (random() < dt * 7) bubble(x - FLATF[0] * 0.1, v.h * 0.5, z - FLATF[2] * 0.1, '#9ae04a'); }
      if (hasStatus(e, 'burn')) { SP.tint = max(SP.tint, 0.2 + 0.08 * sin(time * 20)); SP.tr = 1.5; SP.tg = 0.5; SP.tb = 0.12; v.ember += dt * 16; while (v.ember > 1) { v.ember--; const p = part(x + FLATR[0] * rnd(-0.4, 0.4) * v.w, rnd(0.1, v.h * 0.8), z + FLATR[2] * rnd(-0.4, 0.4) * v.w, random() < 0.5 ? '#ffb050' : '#ff6a2a', rnd(0.4, 0.8), rnd(0.015, 0.035)); p.vy = rnd(0.5, 1.1); p.wob = 0.3; p.s1 = 0; boost(p, 1.6); } const f = 0.16 * v.h; for (let q = 0; q < 3; q++) fx.quad(x + FLATR[0] * (q - 1) * v.w * 0.26 - FLATF[0] * 0.06, 0.05 + f + q % 2 * 0.1, z + FLATR[2] * (q - 1) * v.w * 0.26 - FLATF[2] * 0.06, FLATR[0] * 0.15, 0, FLATR[2] * 0.15, 0, f * 1.1, 0, 1, 0.3, 0.05, 0.85 * v.room, SH.flame, (q * 0.3 + v.seed) % 1, 0.55); putLight(x, 0.5, z, 2.2, 1.1, 0.4, 0.1, -1, 0, 0); }
      if (hasStatus(e, 'shock')) { if (v.shockT <= 0) v.shockT = rnd(0.5, 1.1); if (v.shockT < 0.05 && !reduced) { SP.flash = max(SP.flash, 0.35); SP.fr = 1.3; SP.fg = 1.2; SP.fb = 0.5; } if (random() < dt * 5) { const a = rnd(0, v.h), b = clamp(a + rnd(-0.4, 0.4), 0.05, v.h), q = bolt3(x + FLATR[0] * rnd(-0.4, 0.4) * v.w - FLATF[0] * 0.1, a, z + FLATR[2] * rnd(-0.4, 0.4) * v.w - FLATF[2] * 0.1, x + FLATR[0] * rnd(-0.4, 0.4) * v.w - FLATF[0] * 0.1, b, z + FLATR[2] * rnd(-0.4, 0.4) * v.w - FLATF[2] * 0.1, '#ffe85a', 0.12, 0.014); q.seed = random() * 99; } }
      if (hasStatus(e, 'bleed') && random() < dt * 6) { const p = part(x + FLATR[0] * rnd(-0.2, 0.2), v.h * rnd(0.3, 0.6), z + FLATR[2] * rnd(-0.2, 0.2), BLOOD[v.fam] || '#b8242c', 0.8, 0.02); p.grav = 5; p.add = 0; p.lit = true; p.bounce = true; }
      if (hasStatus(e, 'stun')) for (let q = 0; q < 3; q++) { const a = time * 4 + q * TAU / 3; fx.bill(x + FLATR[0] * cos(a) * 0.17, v.h * (0.98 - ease(v.pit) * 0.5) + sin(a) * 0.03, z + FLATR[2] * cos(a) * 0.17, 0.05, 0.05, a, 1.6, 1.3, 0.5, 1, SH.star, 0, 1); }
      if (v.rise > 0) { const q = ease(v.rise); SP.glow *= 1 - q; if (v.dark) { SP.tint = min(1, q * 1.3); SP.tr = SP.tg = 0.004; SP.tb = 0.01; } else y -= q * v.h * 0.98; }
      if (v.pit > 0) y -= ease(v.pit) * v.h * 0.5;
      if (e.phased && v === land.v) { SP.alpha = 0.78; SP.tint = 0.7; SP.tr = 0.03; SP.tg = 0.17; SP.tb = 0.15; SP.glow *= 0.55; } else if (e.phased && !posing(e)) { SP.alpha = 0.42; SP.tint = 0.6; SP.tr = 0.5; SP.tg = 0.4; SP.tb = 1.2; }
      if (e.shield > 0) fx.bill(x - FLATF[0] * 0.16, v.h * 0.5, z - FLATF[2] * 0.16, max(v.w, v.h) * 0.6, max(v.w, v.h) * 0.6, 0, 0.55, 0.7, 1.1, 0.5 + 0.15 * sin(time * 5), SH.ring, 0.1, 1);
    }
    if (v.elite || v.champ) { SP.aura = v.champ ? 1.5 : 1.2; SP.ar = v.aura[0]; SP.ag = v.aura[1]; SP.ab = v.aura[2]; }
    if (v === land.v && land.dark > 0 && !dead) { SP.base = lerp(SP.base, 0.5, land.dark); if (SP.tint < 0.4) { SP.tint = 0.34 * land.dark; SP.tr = 0.01; SP.tg = 0.05; SP.tb = 0.05; } }
    if (v.boss && v === land.v) { SP.aura = dead ? 0 : 0.7 + land.dark * 0.45 - (e.phased ? 0.45 : 0); SP.ar = land.c[0]; SP.ag = land.c[1]; SP.ab = land.c[2]; if (!dead && random() < dt * 8) { const a = random() * TAU, p = part(v.x + cos(a) * 0.7, 0.03, v.z + sin(a) * 0.5, land.color, rnd(0.8, 1.6), 0.02); p.vy = rnd(0.2, 0.6); p.wob = 0.15; p.s1 = 0; } }
    else if (v.boss) { SP.aura = 0.85; const c = look.torchL; SP.ar = c[0]; SP.ag = c[1]; SP.ab = c[2]; putLight(v.x + FLATF[0] * 0.5, 0.9, v.z + FLATF[2] * 0.5, 4.2, c[0] * 1.6, c[1] * 1.6, c[2] * 1.6, -1, 0, 0); if (!dead && random() < dt * 9) { const a = random() * TAU, p = part(v.x + cos(a) * 0.55, 0.03, v.z + sin(a) * 0.4, look.torch, rnd(0.8, 1.6), 0.02); p.vy = rnd(0.2, 0.6); p.wob = 0.15; p.s1 = 0; } }
    if (dead && v.last) { const k = v.dead / (v.boss ? 3.1 : 1.5); SP.alpha = clamp(1.25 - k * 1.25, 0, 1); SP.base = 1.5; SP.sy *= 1 - k * 0.55; SP.sx *= 1 + k * 0.12; SP.glow *= 1 - k; crumble(v, x, z, k, dt); }
    else if (dead && v.end) { const k = v.dead / (v.boss ? 1.7 : 0.85), o = EN.pose(v, k, SP); aside = o.side; up = o.y; EN.bits(v, k, dt, x, z, TIERS[tier].parts); }
    else if (dead) { const k = v.dead / (v.boss ? 1.7 : 0.85); SP.dis = min(1, k * 1.05); SP.sy *= 1 - k * 0.22; SP.flash = max(SP.flash, 0.7 * (1 - k * 4)); SP.roll += k * 0.1 * (v.seed > 5 ? 1 : -1); for (let i = times(dt * 60 * TIERS[tier].parts); i > 0; i--) { const p = part(x + FLATR[0] * rnd(-0.4, 0.4) * v.w, rnd(0, 1) * v.h, z + FLATR[2] * rnd(-0.4, 0.4) * v.w, '#d8b48c', rnd(0.4, 0.9), 0.02); p.vy = rnd(0.2, 0.7); p.s1 = 0; p.wob = 0.3; } }
    if (AT.look) AT.look(v, SP); v.dx = x; v.dz = z; v.dy = y; drawSprite(s, x + FLATR[0] * aside, y + up, z + FLATR[2] * aside, v.w, v.h); if (e && e.wears) drawWorn(v, e.wears, x, y, z, how, ps);
    if (v.tag > 0 && !dead) { const t = ownSprite('label'), q = v.tag > 1 ? 1 + (v.tag - 1) * 0.8 : 1; if (v.tag > 1) v.tag = max(1, v.tag - dt * 1.6); if (t) { spReset(); SP.base = 2.2; SP.fogK = 0.4; SP.roll = reduced ? 0.12 : 0.12 + sin(time * 2.6 + v.seed) * 0.16; drawSprite(t, x + FLATR[0] * v.w * 0.24 * v.face - FLATF[0] * 0.09, y + v.h * 0.72 - 0.34 * q, z + FLATR[2] * v.w * 0.24 * v.face - FLATF[2] * 0.09, 0.34 * q * t.w / t.h, 0.34 * q); } }
  }

  /* what he holds or has on: a small picture beside him at 45% of his height, which sways and lunges with him and goes when he goes. A sprite with worn: 'head' sits on his head, one with a grip is held there. MD.Worn[id] = [side, up, size] puts it anywhere else, in shares of his width and height */
  const ON_HEAD = [0, 0.93, 1], crowns = new Map();
  /* how much of his picture is empty above the middle of his head, as a share of its height: measured once for each kind, so that a hat sits on short ones too */
  function crown(v) {
    let c = crowns.get(v.id); if (c !== undefined) return c; c = 0;
    try { const s = MD.Sprites.get(v.id, 'idle0'), w = max(2, s.w >> 3), d = s.color.getContext('2d').getImageData((s.w - w) >> 1, 0, w, s.h).data; let i = 3; while (i < d.length && d[i] < 128) i += 4; c = min(0.5, ((i / 4 / w) | 0) / s.h); } catch (e) { c = 0; }
    crowns.set(v.id, c); return c;
  }
  function drawWorn(v, id, x, y, z, how, ps) {
    const s = propSprite(id, flameFrame(id, v.seed)) || sprites.get('p/' + id + '/0'); if (!s) return; const at = MD.Worn && MD.Worn[id] || (s.worn === 'head' ? ON_HEAD : null), g = s.grip, h = min((s.scale || 0.35) * (at && at[2] || 1) * clamp(v.h / 0.95, 0.8, 1.5), v.h * 0.8), w = h * s.w / s.h, dead = v.dead >= 0, low = how === 'lying' ? ps : how === 'sitting' ? ps * 0.2 : 0, turn = SP.flip, own = MD.Twins && MD.Twins.HELD.has(id) ? 1 : turn;      // in the other hand if he stands the other way round, and turned itself unless there is something to read on it
    let side = (at ? at[0] : 0.36) * v.w * SP.sx * turn + (g ? (0.5 - g[0]) * w * own : 0), up = (at ? (at[1] - (at[0] ? 0 : crown(v))) * v.h * SP.sy : 0.45 * v.h * SP.sy - h * (g ? 1 - g[1] : 0.35)) * (1 - low) + (at || low < 0.5 ? 0 : 0.02), dis = SP.dis, alpha = SP.alpha, lean = how === 'lying' ? 0 : SP.roll, sway = reduced || dead ? 0 : sin(time * 2.1 + v.seed) * 0.05;
    if (dead && v.end) { const q = v.dead / (v.boss ? 1.7 : 0.85); lean = 0; up = max(0, up - v.h * 7 * q * q); }      // nobody holds it any more: it drops where it is
    spReset(); SP.base = 1.2; SP.fogK = 0.5; SP.glow = 1.6; SP.dis = dis; SP.alpha = alpha; SP.seed = v.seed; SP.flip = own; SP.roll = lean * 0.7 + (at ? 0 : sway); drawSprite(s, x + FLATR[0] * (side - sin(lean) * up) - FLATF[0] * 0.05, how === 'sitting' ? max(0.01, y + up) : y + max(0.01, up), z + FLATR[2] * (side - sin(lean) * up) - FLATF[2] * 0.05, w, h);
  }

  const propId = p => (p.look && p.type !== 'errand' && MD.Props && MD.Props.has(p.look) ? p.look : typeId(p));      // look: the picture somebody gave it, type stays what it is to everybody else
  const typeId = p => { if (p.type === 'errand') return MD.ErrandProps ? MD.ErrandProps.id(p) : 'candles'; const st = String(p.state == null ? '' : p.state), used = p.used || p.open || /open|used|spent|done|sprung|taken/i.test(st) || st === '1' || st === 'true'; return p.type === 'chest' && used ? 'chestopen' : p.type === 'cache' && used ? 'cacheopen' : p.type === 'shrine' && used ? 'shrineused' : p.type; };
  const isSprung = p => { const st = String(p.state == null ? '' : p.state); return !!p.used || /sprung|dodged|used|done|spent|open/i.test(st) || st === '1' || st === 'true'; };
  const propAnim = new Map();                           // prop id -> time since it was used
  const FLAT_ON_WALL = { door: 1, grate: 1 };
  /* sprites that stand against a wall are turned to match it instead of facing the camera */
  function drawProp(p) {
    const id = propId(p), sd = hash(p.x * 8, p.y * 8, 11), vn = variants(id), full = vn > 1 ? id + (floor(sd * vn) || '') : id, fire = id === 'brazier' ? (meshKey === 3 ? '#ff8a3a' : look.torch) : null, s = propSprite(full, flameFrame(full, sd), fire) || sprites.get('p/' + full + '/0' + (fire || '')); if (!s) return;
    const h = s.scale || 0.5, w = h * s.w / s.h, lift = s.lift || 0; let x = p.x, z = p.y; spReset(); SP.base = 0.55; SP.fogK = 0.9;
    const an = propAnim.get(p.id);
    if (p.type === 'trapspikes' && id === 'trapspikes') { if (!isSprung(p)) SP.sy = 0.24; else SP.sy = lerp(0.24, 1.25, an == null ? 1 : clamp((time - an) / 0.12, 0, 1)); }
    else if (an != null && time - an < 0.5) { const k = 1 - (time - an) / 0.5; SP.sy = 1 + sin(k * PI * 3) * 0.12 * k; SP.sx = 1 - sin(k * PI * 3) * 0.08 * k; }
    if (p.trade && TV) TV.pose(p, SP, time, reduced); if (p.type === 'shrine') SP.glow = 1.5 + 0.5 * sin(time * 2.2 + p.x); if (id === 'chestopen') SP.glow = 1.9; if (land.dim) SP.glow *= stillLit(p.type, p.x, p.y);
    if (FLAT_ON_WALL[id] && p.ang != null && level) {
      const nx = Math.round(cos(p.ang)), nz = Math.round(sin(p.ang)); if (abs(nx) + abs(nz) === 1 && !level.open(floor(x) - nx, floor(z) - nz)) { x = floor(x) + 0.5 - nx * 0.43; z = floor(z) + 0.5 - nz * 0.43; SP.fix = true; SP.rx = nz; SP.rz = -nx; SP.nx = nx; SP.nz = nz; }
    }
    drawSprite(s, x, lift, z, w, h);
  }
  function drawTorch(t) {
    const sd = hash(t.x * 8, t.y * 8, 4), s = propSprite('torch', flameFrame('torch', sd), look.torch) || sprites.get('p/torch/0' + look.torch); if (!s) return; const h = s.scale || 0.46, w = h * s.w / s.h, x = t.x + t.nx * 0.1, z = t.y + t.ny * 0.1, y = s.lift || 0.5; spReset(); const lit = land.dim ? stillLit('torch', t.x, t.y) : 1; SP.base = 0.9; SP.glow = 1.7 * flicker(t.x * 3, 0.2) * lit; drawSprite(s, x, y, z, w, h);
    const c = look.torchL, f = flicker(t.x * 3 + t.y, 0.25); fx.bill(x - FLATF[0] * 0.2, y + h * 0.72, z - FLATF[2] * 0.2, 0.66, 0.66, 0, c[0], c[1], c[2], 0.2 * f * lit, SH.soft, 0, 1);
    if (wx && wx.id === 'draught' && lit > 0.5) { const q = 0.09 + (reduced ? 0 : 0.03 * sin(time * 7 + t.x * 5)); fx.quad(x + wind[0] * q * 0.8 - FLATF[0] * 0.05, y + h * 0.86, z + wind[1] * q * 0.8 - FLATF[2] * 0.05, FLATR[0] * 0.075, 0, FLATR[2] * 0.075, wind[0] * q, 0.1, wind[1] * q, c[0], c[1], c[2], 0.9 * f, SH.flame, 0.3, 0.6); }      // the flame leans with it
  }
  /* what passes by (js/gfx/passing.js): it only says where */
  function drawPassing(q) { const s = propSprite(q.id, q.frame) || sprites.get('p/' + q.id + '/0'); if (!s) return; const h = (s.scale || 0.3) * q.k; spReset(); SP.base = 0.7 * q.lit; SP.fogK = 0.7; SP.glow = 1.7; SP.flip = q.flip; SP.alpha = q.alpha; SP.seed = 3; if (q.roll) { SP.roll = q.roll; const c = q.id === 'pass_ball' || q.id === 'pass_skull' ? h * 0.5 : 0; if (c) { drawSprite(s, q.x + FLATR[0] * sin(q.roll) * c, q.y + c - cos(q.roll) * c, q.z + FLATR[2] * sin(q.roll) * c, h * s.w / s.h, h); return; } } drawSprite(s, q.x, q.y, q.z, h * s.w / s.h, h); }

  /* the ground gave way under him (js/abilities-more.js, 'pit'): a hole for as long as he is stunned, and he is in it to the waist */
  function grave(v) { const q = ease(v.pit), r = max(0.34, v.w * 0.78) * q; decals.ground(v.x, 0.016, v.z, r * 1.25, 0.1, 0.065, 0.045, 0.95, SH.blob, 0, 0, r * 1.25); decals.ground(v.x, 0.02, v.z, r, 0, 0, 0, 1, SH.blob, 0, 0, r); }
  /* how far it is from x, z along dx, dz to the first wall, never more than far */
  function wayTo(x, z, dx, dz, far) {
    if (!level) return far; let i = floor(x), j = floor(z), t = 0; if (!level.open(i, j)) return 0; const sx = dx < 0 ? -1 : 1, sz = dz < 0 ? -1 : 1, tx = 1 / max(1e-6, abs(dx)), tz = 1 / max(1e-6, abs(dz)); let ax = (dx < 0 ? x - i : i + 1 - x) * tx, az = (dz < 0 ? z - j : j + 1 - z) * tz;
    while (t < far) { if (ax < az) { t = ax; ax += tx; i += sx; } else { t = az; az += tz; j += sz; } if (!level.open(i, j)) return min(t, far); } return far;
  }
  /* a place beside the hero that is not in the wall: d ahead and a to the side as far as there is room, with r of it kept free around him */
  const spotAt = [0, 0];
  function beside(d, a, side, r) {
    d = min(d, max(0.3, wayTo(cam.x, cam.z, FLATF[0], FLATF[2], d + r) - r)); const x = cam.x + FLATF[0] * d, z = cam.z + FLATF[2] * d, rx = FLATR[0] * side, rz = FLATR[2] * side; a = min(a, max(0, wayTo(x, z, rx, rz, a + r) - r)); spotAt[0] = x + rx * a; spotAt[1] = z + rz * a; return spotAt;
  }
  /* whoever follows with a delay cuts corners: out of the wall again, r clear of it on either hand */
  function outOfWall(x, z, r) {
    spotAt[0] = x; spotAt[1] = z; if (!level) return spotAt;
    if (!level.open(floor(x), floor(z))) { const dx = x - cam.x, dz = z - cam.z, d = hypot(dx, dz) || 1, t = max(0, wayTo(cam.x, cam.z, dx / d, dz / d, d) - 0.01); spotAt[0] = x = cam.x + dx / d * t; spotAt[1] = z = cam.z + dz / d * t; }
    const rx = FLATR[0], rz = FLATR[2], p = wayTo(x, z, rx, rz, r), q = wayTo(x, z, -rx, -rz, r), k = p < r && q < r ? (p - q) / 2 : p < r ? -min(r - p, wayTo(x, z, -rx, -rz, r * 2) - r) : q < r ? min(r - q, wayTo(x, z, rx, rz, r * 2) - r) : 0; spotAt[0] += rx * k; spotAt[1] += rz * k; return spotAt;
  }
  /* right before his face in a tight turn: thin, so it never fills the picture */
  const thin = s => clamp((hypot(s.dx - cam.x, s.dz - cam.z) - 0.35) / 0.4, 0, 1);
  /* bound dead: small skulls that keep pace at the edge of sight and dart at whoever is being hit */
  const spirits = []; for (let i = 0; i < 12; i++) spirits.push({ x: 0, y: 0, z: 0, dart: 0, last: 0, on: false });
  function drawSpirits(run, dt, add) {
    const ms = run.hero.minions || [], n = min(ms.length, 12);
    for (let i = 0; i < 12; i++) {
      const s = spirits[i], who = i === n - 1 && run.raised || null; if (s.who !== who) { s.who = who; s.on = false; } if (i >= n) { if (s.on) { s.on = false; burst(s.x, s.y, s.z, '#63d3b4', 6, 0.8, 0.02, 0.5); } continue; }
      const side = i & 1 ? 1 : -1, row = i >> 1, a = 0.55 + row * 0.17, d = 1.15 + row * 0.16, bob = reduced ? 0 : sin(time * 2.1 + i * 1.7) * 0.05, to = beside(d, a, side, 0.19), tx = to[0], tz = to[1], ty = 0.62 + (row % 3) * 0.13 + bob; if (who) { walkBeside(s, who, side, dt); if (add && !s.gone) queue(3, s, s.dx, s.dz); continue; }
      if (!s.on) { s.on = true; s.x = tx; s.y = 0.1; s.z = tz; ring(tx, 0.03, tz, 0.05, 0.4, 0.5, '#63d3b4', 0.2); burst(tx, 0.2, tz, '#8ff0d4', 10, 1, 0.022, 0.6); }
      const atk = ms[i].atk || 0; if (atk < s.last - 0.35) s.dart = 1; s.last = atk; const q = 1 - exp(-dt * 7); s.x += (tx - s.x) * q; s.y += (ty - s.y) * q; s.z += (tz - s.z) * q; let w = outOfWall(s.x, s.z, 0.17); s.x = w[0]; s.z = w[1];
      let x = s.x, y = s.y, z = s.z; if (s.dart > 0) { s.dart = max(0, s.dart - dt * 3.4); const v = vis.get(run.hero.target), k = sin(s.dart * PI) * 0.75; if (v) { x = lerp(x, v.x, k); y = lerp(y, v.h * 0.5, k); z = lerp(z, v.z, k); w = outOfWall(x, z, 0.17); x = w[0]; z = w[1]; } }
      s.dx = x; s.dy = y; s.dz = z; if (add) queue(3, s, x, z);
      if (random() < dt * 5) { const p = part(x, y, z, '#63d3b4', 0.5, 0.018); p.vy = -0.1; p.s1 = 0; }
    }
  }
  /* one of the dead of the last crowd who has got up again (js/trades.js): he comes from where he fell, keeps pace at the hero's side with his feet on the floor, and lunges when it is his turn to strike */
  function walkBeside(s, who, side, dt) {
    const own = vis.get(who.uid); s.gone = !!own && own.dead >= 0 || cur.state === 'stairs'; if (s.gone) { s.on = false; return; }      // he has to be down before he can get up, and stairs are too narrow for two
    if (!s.on) { s.on = true; const d = hypot(who.x - cam.x, who.y - cam.z), near = who.met !== cur.floor && d < 5; who.met = cur.floor; s.x = near ? who.x : cam.x + FLATF[0]; s.z = near ? who.y : cam.z + FLATF[2]; s.dart = s.last = s.pace = 0; ring(s.x, 0.03, s.z, 0.1, 0.7, 0.6, '#63d3b4', 0.16); burst(s.x, 0.3, s.z, '#8ff0d4', 12, 1, 0.022, 0.7); }
    let a = 0.2 + (cur.state === 'combat' ? 0.8 : 0.55) * min(1, W / H), d = 2; const r = min(0.34, (s.wide || 0.5) * 0.4); while (d > 1.4 && wayTo(cam.x + FLATF[0] * d, cam.z + FLATF[2] * d, FLATR[0] * side, FLATR[2] * side, a + r) < a + r) { d -= 0.15; a *= 0.88; } const to = beside(d, a, side, r), tx = to[0], tz = to[1];
    const q = 1 - exp(-dt * 4), ox = s.x, oz = s.z; s.x += (tx - s.x) * q; s.z += (tz - s.z) * q; let w = outOfWall(s.x, s.z, r); s.x = w[0]; s.z = w[1]; s.pace += hypot(s.x - ox, s.z - oz);
    const l = cur.hero.minions, atk = l[l.length - 1].atk || 0; if (atk < s.last - 0.35) s.dart = 1; s.last = atk; let k = 0; if (s.dart > 0) { s.dart = max(0, s.dart - dt * 3.4); k = sin(s.dart * PI) * 0.45; } const v = k && vis.get(cur.hero.target); s.dx = v ? lerp(s.x, v.x, k) : s.x; s.dz = v ? lerp(s.z, v.z, k) : s.z; if (v) { w = outOfWall(s.dx, s.dz, r); s.dx = w[0]; s.dz = w[1]; } s.dy = 0;
  }
  function drawRaised(s) {
    const i = MD.Sprites.info(s.who.id), t = enemySprite(s.who.id, (s.pace * 1.6 + time * 0.4) % 1 > 0.5 ? 'idle1' : 'idle0', s.who.family) || enemySprite(s.who.id, 'idle0', s.who.family); if (!t) return; const h = min(0.78, (i && i.scale || 0.8) * 0.82), w = h * t.w / t.h, st = reduced ? 0 : sin(s.pace * 9); s.wide = w; shadowBlob(s.dx, s.dz, w * 0.4, 0.5);
    spReset(); SP.base = 1.1; SP.fogK = 0.5; SP.glow = 2; SP.tint = 0.34; SP.tr = 0.16; SP.tg = 0.72; SP.tb = 0.56; SP.aura = 0.9; SP.ar = 0.12; SP.ag = 0.62; SP.ab = 0.45; SP.roll = st * 0.06; SP.alpha = clamp((hypot(s.dx - cam.x, s.dz - cam.z) - 0.3) / 0.3, 0, 1); drawSprite(t, s.dx, abs(st) * 0.03, s.dz, w, h);
  }
  function drawSpirit(s) { if (s.who) { drawRaised(s); return; } const t = MD.Props ? propSprite('minion', s.dart > 0 ? 2 : floor(time * 3 + s.y * 9) % 2) : ownSprite('spirit'); if (!t) return; spReset(); SP.base = 1.4; SP.fogK = 0.3; const k = thin(s); SP.glow = 2.4; SP.alpha = 0.9 * k; drawSprite(t, s.dx, s.dy - 0.17, s.dz, 0.36 * t.w / t.h, 0.36); fx.bill(s.dx, s.dy, s.dz, 0.24, 0.24, 0, 0.12, 0.62, 0.45, 0.3 * k, SH.soft, 0, 1); }

  /* ---------- the air: each biome has something floating in it ---------- */
  const AIR = [
    { c: '#c9b08c', n: 26, s: 0.007, vy: -0.02, wob: 0.06 }, { c: '#c8e060', n: 24, s: 0.011, vy: 0.03, wob: 0.14, glow: 1.4 }, { c: '#9ae0ff', n: 20, s: 0.008, vy: -1.6, wob: 0, drip: true }, { c: '#ff8a3c', n: 40, s: 0.012, vy: 0.4, wob: 0.22, glow: 2.4 },
    { c: '#f2faff', n: 60, s: 0.013, vy: -0.22, wob: 0.16, glow: 0.9 }, { c: '#ffdc80', n: 34, s: 0.009, vy: -0.05, wob: 0.08, glow: 1.6 }, { c: '#ff7a9a', n: 30, s: 0.012, vy: 0.1, wob: 0.16, glow: 1 }, { c: '#a070ff', n: 34, s: 0.012, vy: 0.14, wob: 0.12, glow: 1.6 }
  ];
  const motes = []; for (let i = 0; i < 64; i++) motes.push({ x: random() * 6, y: random() * 1.5, z: random() * 6, p: random() * 9 });
  function drawAir(A, dt, hmax, some) {
    const n = some == null ? min(64, count(A.n)) : some, c = lin(A.c), R = 3; for (let i = 0; i < n; i++) {
      const m = motes[i]; m.y += A.vy * dt * (0.6 + m.p * 0.09); m.x += sin(time * 0.9 + m.p * 5) * A.wob * dt; m.z += cos(time * 0.7 + m.p * 3) * A.wob * dt;
      while (m.x < cam.x - R) m.x += R * 2; while (m.x > cam.x + R) m.x -= R * 2; while (m.z < cam.z - R) m.z += R * 2; while (m.z > cam.z + R) m.z -= R * 2; if (m.y < 0) { m.y += hmax; if (A.drip && random() < 0.5) { const e = ring(m.x, 0.02, m.z, 0.01, 0.12, 0.4, '#5aa8c0', 0.25); e.r *= 0.4; e.g *= 0.4; e.b *= 0.4; } } if (m.y > hmax) m.y -= hmax;
      if (level && !level.open(floor(m.x), floor(m.z))) continue; const d = hypot(m.x - cam.x, m.z - cam.z); if (d < 0.35) continue; const g = (A.glow || 0.6) * (0.6 + 0.4 * sin(time * 2 + m.p * 7)), k = A.glow ? g : g * 1.2;
      if (A.drip) fx.quad(m.x, m.y, m.z, FLATR[0] * 0.004, 0, FLATR[2] * 0.004, 0, 0.03, 0, c[0], c[1], c[2], 0.4, SH.px, 0, 1); else fx.bill(m.x, m.y, m.z, A.s * min(1, d * 0.8), A.s * min(1, d * 0.8), 0, c[0] * k, c[1] * k, c[2] * k, 0.8 * min(1, (R - d) * 1.5), SH.px, 0, 1);
    }
  }

  /* ---------- and on some floors it has weather (js/data/floors.js). It takes its motes from the same 64, those from a to b. dt is 0 with reduced motion: then it only hangs there */
  let wx = null, crumbs = 0, puffT = 1.5; const wind = [1, 0], WIND = 1.15;
  const split = { wx: null, A: null, tier: -1, q: null }, share = A => { if (split.wx !== wx || split.A !== A || split.tier !== tier) { split.wx = wx; split.A = A; split.tier = tier; split.q = MD.Floors.motes(A, wx, TIERS[tier].parts); } return split.q; };
  function drawWeather(a, b, dt, hmax) {
    const id = wx.id, R = 1.9, ox = cam.x + FLATF[0] * 1.45, oz = cam.z + FLATF[2] * 1.45, T = dt ? time : 0, L = vmLight,      // a box of air in front of him, not round him: what is behind him nobody sees
      fall = id === 'drizzle' ? -2.5 : id === 'ash' ? -0.15 : id === 'spores' ? 0.13 : id === 'warm' ? 0.03 : 0;
    if (id === 'moths') { moths(a, b, T); return; }
    if (id === 'breath') { puffT -= dt; if (dt && puffT <= 0 && cur && cur.state === 'walk') { puffT = 3.4; for (let i = 0; i < 3; i++) { const p = part(cam.x + FLATF[0] * 0.34 + FLATR[0] * rnd(-0.03, 0.03), cam.y - 0.12, cam.z + FLATF[2] * 0.34 + FLATR[2] * rnd(-0.03, 0.03), '#cfe4f2', rnd(1, 1.5), 0.03); p.shape = SH.smoke; p.add = 0; p.a = 0.12; p.s1 = 0.12; p.follow = false; p.vx = FLATF[0] * 0.32; p.vz = FLATF[2] * 0.32; p.vy = 0.07; p.drag = 0.8; p.lit = true; p.delay = i * 0.12; } } return; }
    for (let i = a; i < b; i++) {
      const m = motes[i];
      if (id === 'dust' && !reduced) {                                   // a few specks come down each time he sets a foot
        if (!(m.f > 0)) { if (crumbs < 1 && dt) continue; if (dt) { crumbs--; const d = rnd(0.5, 2.3), o = rnd(-0.45, 0.45); m.x = cam.x + FLATF[0] * d + FLATR[0] * o; m.z = cam.z + FLATF[2] * d + FLATR[2] * o; m.y = hmax; m.f = 0.2; } else m.f = 0.2; }
        m.f += dt * 2.6; m.y -= m.f * dt; if (m.y < 0.01) { m.f = 0; continue; }
      } else {
        m.y += fall * dt * (0.7 + m.p * 0.06); if (id === 'draught') { m.x += wind[0] * WIND * dt * (0.7 + m.p * 0.07); m.z += wind[1] * WIND * dt * (0.7 + m.p * 0.07); } else if (id !== 'drizzle') { const k = id === 'mist' ? 0.05 : id === 'warm' ? 0.03 : 0.16; m.x += sin(T * 0.8 + m.p * 5) * k * dt; m.z += cos(T * 0.6 + m.p * 3) * k * dt; }
        m.x -= Math.round((m.x - ox) / (R * 2)) * R * 2; m.z -= Math.round((m.z - oz) / (R * 2)) * R * 2;
        if (m.y < 0) { m.y += hmax; if (id === 'drizzle' && hypot(m.x - cam.x, m.z - cam.z) > 1.5 && random() < 0.3) { const e = ring(m.x, 0.02, m.z, 0.01, 0.07, 0.35, '#a8825c', 0.25); e.r *= 0.4; e.g *= 0.4; e.b *= 0.4; } } else if (m.y > hmax) m.y -= hmax;
      }
      if (level && !level.open(floor(m.x), floor(m.z))) continue; const d = hypot(m.x - cam.x, m.z - cam.z), far = clamp((R - max(abs(m.x - ox), abs(m.z - oz))) * 2.5, 0, 1);
      if (id === 'mist') { const k = 0.3 * far * clamp((d - 0.5) * 1.6, 0, 1), u = (i - a) / (b - a), s = 0.62 + m.p * 0.05, cr = 0.5 * L[0] + 0.07, cg = 0.53 * L[1] + 0.08, cb = 0.53 * L[2] + 0.09; if (k > 0.01) { if (i & 1) fx.ground(m.x, 0.05 + u * 0.26, m.z, s, cr, cg, cb, k, SH.smoke, m.p, 0, s); else fx.quad(m.x, 0.19, m.z, FLATR[0] * s * 1.2, 0, FLATR[2] * s * 1.2, 0, 0.24, 0, cr, cg, cb, k * 0.8, SH.soft, 0, 0); } continue; }
      if (d < 0.35) continue; const q = min(1, d * 0.8);
      if (id === 'drizzle') fx.quad(m.x, m.y, m.z, FLATR[0] * 0.0055, 0, FLATR[2] * 0.0055, 0, 0.06, 0, 0.8 * L[0] + 0.05, 0.56 * L[1] + 0.03, 0.34 * L[2] + 0.02, 0.85 * far * clamp((d - 0.8) * 0.9, 0, 1), SH.px, 0, 0);
      else if (id === 'dust') fx.bill(m.x, m.y, m.z, 0.009 * q, 0.009 * q, 0, 0.72 * L[0], 0.68 * L[1], 0.6 * L[2], 0.9, SH.px, 0, 0);
      else if (id === 'draught') fx.quad(m.x, m.y, m.z, wind[0] * 0.05, 0, wind[1] * 0.05, 0, 0.0045, 0, 0.5, 0.56, 0.64, 0.42 * far, SH.px, 0, 1);
      else if (id === 'ash') { const hot = i % 10 === 0, g = hot ? 1.2 + 0.6 * sin(T * 5 + m.p * 9) : 0; if (hot) fx.bill(m.x, m.y, m.z, 0.011 * q, 0.011 * q, m.p, 1.1 * g, 0.26 * g, 0.06 * g, far, SH.px, 0, 1); else fx.bill(m.x, m.y, m.z, 0.017 * q, 0.012 * q, m.p + T * 0.5, 0.5 * L[0] + 0.03, 0.46 * L[1] + 0.03, 0.45 * L[2] + 0.03, 0.9 * far, SH.px, 0, 0); }
      else if (id === 'spores') { const g = 0.7 + 0.3 * sin(T * 1.6 + m.p * 7); fx.bill(m.x, m.y, m.z, 0.015 * q, 0.015 * q, 0, 0.45 * g, 1 * g, 0.18 * g, 0.85 * far, SH.px, 0, 1); }
      else if (i % 4 === 0) { const g = 0.055 * far * (0.6 + 0.4 * sin(T * 0.7 + m.p * 7)), s = 0.5 + m.p * 0.05; fx.bill(m.x, 0.3 + m.y * 0.5, m.z, s, s * 0.7, 0, 1 * g, 0.5 * g, 0.14 * g, 1, SH.soft, 0, 1); }      // the shimmer
      else { const g = pow2(0.5 + 0.5 * sin(T * 0.9 + m.p * 7)); fx.bill(m.x, m.y, m.z, 0.012 * q, 0.012 * q, 0, 1 * g, 0.52 * g, 0.14 * g, 0.8 * far, SH.px, 0, 1); }
    }
  }
  const pow2 = v => v * v;
  /* four of them: round the nearest torch on the wall while there is one, else round his own lantern. One has settled on the wall. How they fly and look: GY.flit */
  const mothLit = [1, 1, 1], mothAt = [0, 1, 2, 3].map(i => ({ id: 'moth' + i % 3, f: 0, x: 0, y: 0, z: 0, s: 1, roll: 0, flip: 1, base: 1, glow: 0, pull: 0, b: i * 2.1, lit: mothLit }));
  const WARM = [1, 0.72, 0.42];
  function moths(a, b, T) {
    if (!GY) return; let t0 = null, best = 4.2; for (const t of cur && cur.map && cur.map.torches || []) { const d = hypot(t.x - cam.x, t.y - cam.z), f = (t.x - cam.x) * FLATF[0] + (t.y - cam.z) * FLATF[2]; if (f > 0.7 && d < best) { best = d; t0 = t; } }
    let x = t0 ? t0.x + t0.nx * 0.24 : cam.x - FLATR[0] * 0.27 + FLATF[0] * 0.66, y = t0 ? 0.96 : cam.y - 0.1, z = t0 ? t0.y + t0.ny * 0.24 : cam.z - FLATR[2] * 0.27 + FLATF[2] * 0.66;
    if (!t0) { const w = outOfWall(x, z, 0.2); x = w[0]; z = w[1]; }
    { const c = t0 ? look.torchL : WARM, q = 1 / max(c[0], c[1], c[2], 0.01); for (let i = 0; i < 3; i++) mothLit[i] = 0.6 + 0.34 * c[i] * q; }
    for (let i = 0; i < min(4, b - a); i++) {
      const m = motes[a + i], o = mothAt[i]; if (!(m.f > 0)) { m.f = 1; m.x = x; m.y = y; m.z = z; } if (!t0) { m.x += camDX; m.z += camDZ; } const k = T ? 0.07 : 1; m.x += (x - m.x) * k; m.y += (y - m.y) * k; m.z += (z - m.z) * k; const there = t0 && hypot(m.x - x, m.z - z) < 0.05;
      if (t0) GY.flit(o, i, T, m.x, m.y, m.z, -t0.ny, t0.nx, t0.nx, t0.ny, 0.2, there && i === 3, CAMPE); else GY.flit(o, i, T, m.x, m.y, m.z, FLATR[0], FLATR[2], FLATF[0], FLATF[2], 0.13, false, CAMPE); o.pull = t0 ? -0.04 : 0; o.s = t0 ? 1 : 0.58; if ((o.x - cam.x) * FLATF[0] + (o.z - cam.z) * FLATF[2] > 0.45) queue(7, o, o.x, o.z);      // never one right before the eye
    }
  }
  function drawGy(o) { const s = o.own ? ownSprite(o.id) : gySprite(o.id, o.f); if (!s) return; const h = s.scale * o.s; spReset(); SP.base = o.base; SP.glow = o.glow; SP.fogK = 0.8; SP.flip = o.flip; SP.roll = o.roll; SP.pull = o.pull; SP.lit = o.lit || null; drawSprite(s, o.x, o.y, o.z, h * s.w / s.h, h); }

  /* ================================================================== loot
     A drop is a 1 in 100 event. The thing itself jumps out of the corpse, lands in a pillar of its rarity's light and waits there
     until the fight is over; then it drifts up to the lantern for a look and goes in the sack. Real seconds, whatever the game speed. */
  const LOOT = [                                        // by rarity: pillar half width and height, brightness, seconds on the floor, light, rays, motes a second, size
    { w: 0.1, h: 0.95, k: 0.75, hold: 1.8, light: 0.9, rays: 0.22, motes: 6, s: 0.3 }, { w: 0.17, h: 1.35, k: 1.1, hold: 2.2, light: 1.8, rays: 0.4, motes: 14, s: 0.32 }, { w: 0.25, h: 1.9, k: 1.5, hold: 2.8, light: 2.8, rays: 0.62, motes: 24, s: 0.35 },
    { w: 0.36, h: 2.5, k: 1.9, hold: 3.6, light: 3.2, rays: 0.9, motes: 38, s: 0.38 }, { w: 0.55, h: 3.2, k: 2.2, hold: 4.8, light: 3.9, rays: 1.3, motes: 60, s: 0.42 }];
  const drops = []; let hush = 0, claimed = 0;                       // hush: every other flame shrinks while a relic or mythic lands
  const depthOf = (x, z) => (x - cam.x) * FLATF[0] + (z - cam.z) * FLATF[2], sideOf = (x, z) => (x - cam.x) * FLATR[0] + (z - cam.z) * FLATR[2];
  function dropLoot(it, x, z) {
    const r = clamp(it.rarity | 0, 0, 4), L = LOOT[r], color = MD.RARITIES[r].color, c = lin(color), m = max(c[0], c[1], c[2]), av = (c[0] + c[1] + c[2]) / 3;
    // keep it where the eye can find it: in front, off the edges, not behind a corner
    let f = clamp(x == null ? 1.5 : depthOf(x, z), 1.15, 3.4), s = x == null ? 0 : sideOf(x, z); const lim = f * min(cam.tx, 1.1) * 0.55; s = clamp(s, -lim, lim);
    for (let i = 0; i < 6; i++) { const X = cam.x + FLATF[0] * f + FLATR[0] * s, Z = cam.z + FLATF[2] * f + FLATR[2] * s; if (!level || sightline(level.open, cam.x, cam.z, X, Z)) break; s *= 0.6; f = max(0.8, f * 0.88); }
    if (drops.length > 5) drops.shift();
    // push the pastel rarity colour apart so it survives being added to a lit room
    const d = { it, r, L, color, c: c.map(v => max(0.02, (av + (v - av) * 1.7) / m)), x: cam.x + FLATF[0] * f + FLATR[0] * s, z: cam.z + FLATF[2] * f + FLATR[2] * s, x0: 0, z0: 0, t: 0, take: 0, landed: false, mote: 0, seed: random(), tag: claimed > 0 }; claimed = 0; d.x0 = d.x; d.z0 = d.z; drops.push(d);
    burst(d.x, 0.4, d.z, color, 10 + r * 9, 1.4 + r * 0.35, 0.018 + r * 0.003, 0.9, { grav: 2, boost: 2 }); flash(d.x, 0.5, d.z, color, 1.5 + r * 1.4, 3 + r, 0.5);
    if (r >= 2) { kickFlash(color, 0.05 + (r - 2) * 0.09); kickShake((r - 1) * 0.22); }
  }
  const named = it => (it && MD.Named ? MD.Named.mark(it) : '');      // '!name' for a piece with a picture of its own
  const lootSprite = it => { const I = MD.Icons, k = 'it/' + (I && I.itemKind ? I.itemKind(it) + I.itemTier(it) + named(it) : 'x'); return sprites.get(k) || sprite(k, () => I && I.itemSprite && I.itemSprite(it), OWN.spade); };
  function updateLoot(run, dt) {
    let want = 0;
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i], L = d.L, up2 = MD.FindView ? MD.FindView.took(d.it) : 0, busy = up2 !== 2 && run.state === 'combat' && d.t < 14; d.t += dt; if (up2) d.pale = min(0.85, (d.pale || 0) + dt * 3); if (up2 > 1 && !d.take) d.take = 1e-4;      // js/ui/find.js holds it up to a light of its own: here the pillar pales, and goes when that does
      if (d.r >= 3 && d.t < 2) want = d.r === 4 ? 0.8 : 0.5;
      // the hero turns to the next enemy at once: the drop slides along so it is never left behind the lantern or off the edge
      if (!d.take && (busy || d.t < 0.9)) { const f0 = depthOf(d.x, d.z), s0 = sideOf(d.x, d.z), F = max(f0, 1.15), lim = F * cam.tx * 0.5, q = min(1, dt * 9), ds = (clamp(s0, -lim, lim) - s0) * q, df = (F - f0) * q; d.x += FLATR[0] * ds + FLATF[0] * df; d.z += FLATR[2] * ds + FLATF[2] * df; }
      const f = depthOf(d.x, d.z), gone = d.t > 0.9 && (f < 0.7 || abs(sideOf(d.x, d.z)) > f * cam.tx * 0.9 + 0.1 || /stairs|dead|left/.test(run.state)); if (!d.take && (gone || d.t > L.hold && !busy)) d.take = 1e-4;
      if (d.take) { d.take += dt / (0.9 + d.r * 0.22); if (d.take >= 1) { drops.splice(i, 1); if (!up2) burst(cam.x + cam.f[0] * 0.5 + cam.r[0] * 0.2, cam.y - 0.24, cam.z + cam.f[2] * 0.5 + cam.r[2] * 0.2, d.color, 6 + d.r * 3, 0.5, 0.007, 0.4, { boost: 2 }); continue; } }
      if (!d.landed && d.t > 0.5) { d.landed = true; ring(d.x, 0.03, d.z, 0.08, 0.7 + d.r * 0.55, 0.7 + d.r * 0.12, d.color, 0.14); if (d.r >= 3) { const e = ring(d.x, 0.05, d.z, 0.1, 2 + d.r * 0.5, 1.2, d.color, 0.08); e.delay = 0.16; kickShake(d.r === 4 ? 0.7 : 0.3); } }
      const c = d.c, up = ease(d.t / 0.35), out = d.take ? max(0, 1 - d.take * 3) : 1, a = up * out, pulse = reduced ? 1 : 0.9 + 0.1 * sin(time * 3 + d.seed * 9), k = L.k * a * pulse * (1 - (d.pale || 0)), w = L.w * (0.6 + 0.4 * up), hh = L.h * up / 2, px = d.x + FLATF[0] * 0.04, pz = d.z + FLATF[2] * 0.04;
      if (a > 0.01) {
        fx.quad(px, hh, pz, FLATR[0] * w, 0, FLATR[2] * w, 0, hh, 0, c[0] * k, c[1] * k, c[2] * k, 1, SH.pillar, d.seed, 1);
        fx.ground(d.x, 0.025, d.z, 0.3 + d.r * 0.14, c[0] * k * 0.7, c[1] * k * 0.7, c[2] * k * 0.7, 0.8, SH.soft, 0, 1); if (d.r >= 2 && d.landed) fx.ground(d.x, 0.03, d.z, 0.34 + d.r * 0.12, c[0] * k, c[1] * k, c[2] * k, 0.7, SH.sigil, d.r === 4 ? 0.9 : 0.5, 1);
        putLight(d.x, 0.55, d.z, 2.4 + d.r * 0.9, c[0] * L.light * a, c[1] * L.light * a, c[2] * L.light * a, -1, 0, 0);
        d.mote += dt * L.motes * TIERS[tier].parts; while (d.mote > 1) { d.mote--; const an = random() * TAU, q = rnd(0.3, 1.3) * w + 0.04, p = part(d.x + cos(an) * q, rnd(0, 0.25), d.z + sin(an) * q, random() < 0.3 ? '#fff6e0' : d.color, rnd(0.8, 1.6), rnd(0.008, 0.016 + d.r * 0.002)); p.vy = rnd(0.4, 0.9 + d.r * 0.25); p.wob = 0.12; p.s1 = 0; boost(p, 2); }
      }
      // where the thing itself is right now
      const j = min(1, d.t / 0.5); let x = d.x - FLATF[0] * 0.06, y = 0.36 + (1 - j) * 0.15 + sin(j * PI) * 0.55 + (reduced || j < 1 ? 0 : sin(time * 2.4 + d.seed * 9) * 0.025), z = d.z - FLATF[2] * 0.06, s = L.s;
      if (d.take) { const u = ease(d.take / 0.38), v = ease((d.take - 0.72) / 0.28), sx = v * 0.26, sy = 0.03 - v * 0.42; x = lerp(x, cam.x + cam.f[0] * 0.62 + cam.r[0] * sx + cam.u[0] * sy, u); y = lerp(y, cam.y + cam.f[1] * 0.62 + cam.r[1] * sx + cam.u[1] * sy, u); z = lerp(z, cam.z + cam.f[2] * 0.62 + cam.r[2] * sx + cam.u[2] * sy, u); s = lerp(s, 0.17 * (1 - v * 0.5), u); }
      d.dx = x; d.dy = y; d.dz = z; d.s = s; const ra = up2 ? 0 : L.rays * up * (d.take > 0.72 ? 1 - ease((d.take - 0.72) / 0.28) : 1), rs = s * (1.5 + d.r * 0.32);
      fx.bill(x + FLATF[0] * 0.03, y, z + FLATF[2] * 0.03, rs, rs, 0, c[0], c[1], c[2], ra, SH.rays, d.seed * 6, 1); const tw = max(0, sin(time * 2.6 + d.seed * 9)); if (tw > 0.7 && !up2) fx.bill(x + FLATR[0] * s * 0.28 - FLATF[0] * 0.03, y + s * 0.26, z + FLATR[2] * s * 0.28 - FLATF[2] * 0.03, s * 0.3 * (tw - 0.5), s * 0.3 * (tw - 0.5), 0, 1.6, 1.5, 1.3, 1, SH.star, 0, 1);
      if (!d.take && !up2) queue(4, d, x, z);
    }
    hush += (want - hush) * min(1, dt * 5);
  }
  function drawLoot(d) { const s = lootSprite(d.it); if (!s) return; const j = min(1, d.t / 0.5); const u = P.sprite.u; spReset(); gl.uniform1i(u.uN, 0); SP.base = 0.8 / (0.05 + (look.hi[0] + look.hi[1] + look.hi[2]) / 3); SP.fogK = 0;   /* its own pillar would bleach it: light it evenly instead */ SP.glow = 1.5; SP.aura = 0.9 + d.r * 0.12; SP.ar = d.c[0]; SP.ag = d.c[1]; SP.ab = d.c[2]; SP.sx = reduced || j >= 1 ? 1 : cos(j * TAU) || 0.05; drawSprite(s, d.dx, d.dy - d.s / 2, d.dz, d.s, d.s);
    if (d.tag) { const t = ownSprite('label'), h = d.s * 0.62 * (1 + (1 - ease(d.t / 0.5)) * 0.8); if (t) { const b = SP.base; spReset(); SP.base = b; SP.fogK = 0; SP.pull = -0.05; SP.roll = 0.25 + (reduced ? 0 : sin(time * 3 + d.seed * 9) * 0.18); drawSprite(t, d.dx + FLATR[0] * d.s * 0.3, d.dy - d.s * 0.05 - h * 0.85, d.dz + FLATR[2] * d.s * 0.3, h * t.w / t.h, h); } } gl.uniform1i(u.uN, nL); }

  /* ================================================================== the landings
     Every twentieth floor from 100 belongs to somebody (js/endgame.js: run.deep.landing). The camera stands back and looks up at him until his whole
     figure is in view, he has a light of his own, and each of his tricks is a drawing in squares. The last one also puts the lights out. */
  const LAMP = { doorman: '#ffc062', tailor: '#8fc4ff', choir: '#ea86dc', surveyor: '#c4e25c', landlady: '#ff6a4e', bottom: '#63d3b4' }, CHALK = [1.05, 1, 0.84], NOFRAMES = {}, coldOnes = {};
  const land = { l: null, on: false, v: null, frames: NOFRAMES, color: '#ffc062', c: [1, 0.6, 0.2], k: 0, face: 0, exit: 1, quiet: false, x: 0, y: 1, z: 0, ox: 0, oz: 0, off: 0, pitch: 0, top: 0.75, look: 0, loud: 0, loudTo: 0, jump: 0, jt: 9, jn: 1, blink: 0, bt: 9, dark: 0, lamp: 1, dim: false, fall: 0, fx: 0, fz: 0,
    mark: -1, hit: -1, mx: 0, mz: 0, ax: 1, az: 0 };
  const hands = []; for (let i = 0; i < 14; i++) hands.push({ on: false, x: 0, z: 0, t: 0, seed: 0, y: 0 });
  function clearLand(run) {
    const q = land, l = run && run.deep && run.deep.landing || null; q.l = l; q.on = !!l; q.v = null; q.k = q.face = q.ox = q.oz = q.off = q.pitch = q.look = q.loud = q.loudTo = q.jump = q.blink = q.dark = q.fall = 0; q.jt = q.bt = 9; q.lamp = 1; q.dim = q.quiet = false; q.mark = q.hit = -1; for (const h of hands) h.on = false;
    if (l) { q.color = l.light || LAMP[l.id] || '#ffc062'; const c = lin(q.color), e = min(1.3, sqrt(0.42 / (c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15 + 0.02))); q.c = c.map(v => v * e); }
  }
  /* somebody new on a landing: the keeper himself, one more from the queue, or one of those you have been */
  function greet(v, e) {
    const l = cur && cur.deep && cur.deep.landing; if (!l) return;
    if (e.id === l.who && e.boss) { const i = MD.Sprites.info(e.id); land.v = v; land.frames = i && i.frames || NOFRAMES; const h = min(v.h, BOSS_H - 0.12); v.w *= h / v.h; v.h = h; }
    else if (e.active && land.k > 0.2) { v.rise = 1; v.dark = e.id !== 'you_before'; if (v.dark) gloom(e.x, e.y); else soil(e.x, e.y, 14); }
  }
  function gloom(x, z) { for (let i = 0; i < count(10); i++) { const p = part(x + FLATR[0] * rnd(-0.3, 0.3), rnd(0.05, 1), z + FLATR[2] * rnd(-0.3, 0.3), '#1a1018', rnd(0.8, 1.5), rnd(0.03, 0.07)); p.add = 0; p.a = 0.8; p.vx = -FLATF[0] * rnd(0.1, 0.5); p.vz = -FLATF[2] * rnd(0.1, 0.5); p.vy = rnd(-0.1, 0.3); p.wob = 0.2; } }
  function soil(x, z, n) { burst(x, 0.04, z, '#8a6e58', n, 1.5, 0.03, 1.1, { grav: 6, solid: true, up: 1.6 }); burst(x, 0.04, z, '#4c3a34', n, 1.1, 0.04, 1, { grav: 6, solid: true, up: 1.2 }); }
  function papers(x, y, z, n, color) { for (let i = 0; i < count(n); i++) { const p = part(x + rnd(-0.12, 0.12), y + rnd(-0.1, 0.1), z + rnd(-0.12, 0.12), i % 3 ? color : '#a88c5c', rnd(1, 1.9), rnd(0.014, 0.028)); p.vx = rnd(-0.6, 0.6); p.vz = rnd(-0.6, 0.6); p.vy = rnd(0.3, 1.1); p.grav = 1.1; p.drag = 1.4; p.wob = 0.5; p.vr = rnd(-7, 7); p.add = 0.1; p.bounce = true; p.r *= 0.7; p.g *= 0.7; p.b *= 0.7; } }
  /* back until he fits, but never out through the door, and to the side if something hides him */
  function standBack(run) {
    const v = land.v, hx = run.hero.x, hz = run.hero.y, dx = v.x - hx, dz = v.z - hz, d = hypot(dx, dz) || 1, c = dx / d, s = dz / d, open = level.open; let bo = 0, bs = -9; stepGoal = 0;
    for (let q = 0; q < 5; q++) { const o = LEAN[q], x = hx - s * o, z = hz + c * o; if (!open(floor(x - s * o * 0.5), floor(z + c * o * 0.5))) continue; const g = (sightline(open, x, z, v.x, v.z) ? 1 : 0) + (sightline(open, x, z, v.x - s * 0.5, v.z + c * 0.5) ? 0.7 : 0) + (sightline(open, x, z, v.x + s * 0.5, v.z - c * 0.5) ? 0.7 : 0) - abs(o) * 0.9; if (g > bs) { bs = g; bo = o; } }
    sideGoal = bo; backOff(run, v, bo, v.h * 1.55 - d);
  }
  /* so far back from him as the room allows, o: how far he has leaned to the side */
  function backOff(run, v, o, need) {
    const hx = run.hero.x, hz = run.hero.y, dx = v.x - hx, dz = v.z - hz, d = hypot(dx, dz) || 1, c = dx / d, s = dz / d, open = level.open, room = level.height(floor(hx), floor(hz)), x = hx - s * o, z = hz + c * o; need = min(1.1, need);
    for (let t = 0.1; t <= need; t += 0.1) { const X = x - c * (t + 0.2), Z = z - s * (t + 0.2); if (!open(floor(X - s * 0.28), floor(Z + c * 0.28)) || !open(floor(X + s * 0.28), floor(Z - c * 0.28)) || level.height(floor(X), floor(Z)) < room - 0.01) break; stepGoal = -t; }
  }
  /* how wide the view has to be for all of him, from the floor to under his own name plate */
  function keepWhole(run, nx) {
    const v = land.v; if (!v) return 1; const D = max(0.9, hypot(v.x - cam.x, v.z - cam.z)), need = Math.atan((v.h + 0.1 - EYE) / D) + Math.atan(EYE / D), have = Math.atan(land.top * cam.tall) + Math.atan(0.95 * cam.tall);
    return clamp(max(need / have, run.turned || nx > 8 ? 0 : nx * 1.04 / cam.wide), 0.78, 1.28);
  }
  function poseOf(v, frame) {
    const f = land.frames; if (v.last) return 'idle0'; if (cur.turned && f.refuse) return 'refuse'; if (v.lunge > 0 && 1 - v.lunge / v.lungeD < (land.dark > 0.5 ? 0.4 : 0.7)) return frame === 'attack' && land.dark > 0.5 && f.darkattack ? 'darkattack' : frame; if (frame === 'attack') frame = 'idle0';
    if (land.dark > 0.5 && f.dark && (v.pose <= 0 || land.jn < 3 || land.jt > 0.6)) return 'dark'; return v.pose > 0 ? f.act ? 'act' : 'attack' : frame;
  }
  const cold = t => { if (coldOnes[t] === undefined) { const L = PROP_LIGHT[t], c = L && lin(L[3]); coldOnes[t] = !!c && c[1] > c[0] * 1.3; } return coldOnes[t]; };
  /* what is left of a flame when he knocks, and once he has put them out. When it is over they come back, the nearest to him first */
  function stillLit(type, x, z) {
    const q = land, back = q.fall > 0 ? clamp((q.fall - 0.7 - hypot(x - q.fx, z - q.fz) * 0.42) * 7, 0, 1) : 0; return max(q.fall > 0 ? 0.04 : 1 - q.dark * (cold(type) ? 0.25 : 0.96), back) * (1 - q.blink * 0.85);
  }
  function stepLand(run, dt) {
    const q = land, l = run.deep && run.deep.landing || null; if (!l) { if (q.on) clearLand(run); return; } q.l = l; q.on = true;
    const v = q.v, e = v && v.e, alive = !!v && v.dead < 0, here = alive && e.active && (run.state === 'combat' || run.state === 'draft'), end = q.fall > 0, turned = !!run.turned, near = (a, b, s) => a + (b - a) * min(1, dt * s);
    q.k = near(q.k, here || turned || end ? 1 : 0, 2.4); if (q.k < 0.003) q.k = 0; q.face = near(q.face, turned ? 1 : 0, 3); q.quiet = turned || end || !!run.won; q.loud = near(q.loud, here ? q.loudTo : 0, 2);
    // the jump: whole pixels, up and back, and the lamps with it
    q.jt += dt; q.bt += dt; q.jump = reduced || !shakePref || q.jt > 0.2 ? 0 : (q.jt < 0.06 ? -1 : q.jt < 0.12 ? 0.5 : -0.5) * (q.jn > 2 ? 3 : 2);
    q.blink = reduced ? 0.25 * exp(-q.bt * 3) : q.bt < 0.08 ? 1 : q.bt < 0.13 ? 0.25 : q.bt < 0.21 ? 0.9 : exp(-(q.bt - 0.21) * 7) * 0.7; if (q.blink < 0.01) q.blink = 0;
    const out = end || here && run.deep.phase >= 3; q.dark = near(q.dark, out ? 1 : 0, out ? 1.7 : 0.8); if (q.dark < 0.003) q.dark = 0; q.lamp = max(0, 1 - q.dark * 1.03); if (!reduced && q.dark > 0.05 && q.dark < 0.93) q.lamp *= 0.6 + 0.4 * sin(time * 29) * sin(time * 11);
    q.dim = q.blink > 0 || q.dark > 0 || end; if (end) q.fall += dt;
    if (v) {
      const dx = v.x - hero.x, dz = v.z - hero.z, il = 1 / (hypot(dx, dz) || 1), away = alive && e.phased ? 0.55 : 0; q.off = near(q.off, away && level && level.open(floor(e.x + dx * il * 0.95), floor(e.y + dz * il * 0.95)) ? away : 0, 2.5); q.ox = dx * il * q.off; q.oz = dz * il * q.off;
      q.x = v.x - dx * il * 0.2; q.y = v.h * 0.55; q.z = v.z - dz * il * 0.2;
      const D = max(0.9, hypot(v.x - cam.x, v.z - cam.z)); q.top = clamp(1 - 2 * (cssW < 480 ? 84 : underBar()) / (cssH || 1), 0.42, 0.8); if (alive) q.pitch = near(q.pitch, clamp(Math.atan((v.h + 0.08 - EYE) / D) - Math.atan(q.top * cam.ty), -0.12, 0.32), 4);
    }
    const busy = q.mark >= 0 && q.hit < 0; if (busy && (run.time - q.mark > 4 || !here)) q.mark = -1; q.look = near(q.look, busy ? 1 : 0, 4); if (q.hit >= 0) { q.hit += dt; if (q.hit > 2) q.hit = q.mark = -1; }
    if (turned && leftT < 0.05) q.exit = level && level.open(floor(cam.x + cam.r[0]), floor(cam.z + cam.r[2])) ? 1 : -1;
  }
  function lightLand(run, dt) {
    const q = land, v = q.v, c = q.c, k = q.k; if (v && v.dead < 0 && k > 0) {
      const dx = cam.x - v.x, dz = cam.z - v.z, il = 1 / (hypot(dx, dz) || 1), a = k * (v.e.phased ? 0.3 : 1) * (1 - q.dark) * (1 - q.blink * 0.5) * (0.94 + 0.06 * sin(time * 2.1));
      putLight(v.x + dx * il * 0.8, v.h * 0.6, v.z + dz * il * 0.8, 4.4, c[0] * 1.45 * a, c[1] * 1.45 * a, c[2] * 1.45 * a, -1, 0, 0); putLight(v.x - dx * il * 0.55, v.h * 0.75, v.z - dz * il * 0.55, 3.6, c[0] * 1.7 * a, c[1] * 1.7 * a, c[2] * 1.7 * a, -1, 0, 0); fx.ground(v.x, 0.02, v.z, 0.95, c[0] * 0.5 * a, c[1] * 0.5 * a, c[2] * 0.5 * a, 0.5, SH.soft, 0, 1);
      if (q.dark > 0) { const b = q.dark * (0.9 + 0.1 * sin(time * 1.3)); putLight(v.x + dx * il * 0.45, v.h * 0.84, v.z + dz * il * 0.45, 3.4, 0.35 * b, 1.15 * b, 0.95 * b, -1, 0, 0); }
    }
    if (q.fall > 0) { const b = max(0, 1 - q.fall / 3.4) * 1.5, dx = cam.x - q.fx, dz = cam.z - q.fz, il = 0.9 / (hypot(dx, dz) || 1); putLight(q.fx + dx * il, 0.9, q.fz + dz * il, 4, 0.5 * b, 1.1 * b, 0.95 * b, -1, 0, 0); }
    if (q.dark > 0) { const b = q.dark * 0.5; putLight(cam.x + FLATF[0] * 1.3, 2, cam.z + FLATF[2] * 1.3, 6, 0.24 * b, 0.62 * b, 0.68 * b, -1, 0, 0); }      // just enough of it that everybody stays a shape
    for (let i = 0; i < hands.length; i++) {
      const h = hands[i]; if (!h.on) continue; h.t += dt; const up = ease(h.t / 0.45) - ease((q.fall - 1.6 - h.seed * 0.1) / 0.6); if (h.t < 0) continue; if (h.y === -1) { h.y = 0; soil(h.x, h.z, 7); } h.y = -(1 - max(0, up)) * 0.46; if (up > 0) queue(5, h, h.x, h.z);
      const b = q.dark * 0.55 + (q.fall > 0 ? stillLit('hand', h.x, h.z) * 1.3 : 0); if (b > 0.03 && (h.x - cam.x) * FLATF[0] + (h.z - cam.z) * FLATF[2] > 0.3) { const f = 0.13 * (0.6 + b * 0.55) * flicker(h.seed * 3, 0.25), X = h.x + FLATR[0] * 0.17, Z = h.z + FLATR[2] * 0.17; fx.quad(X, f, Z, FLATR[0] * 0.06, 0, FLATR[2] * 0.06, 0, f, 0, 0.22 * b, 0.95 * b, 0.72 * b, 1, SH.flame, h.seed * 0.1, 0.5); putLight(X, 0.3, Z, 2 + b * 0.5, 0.12 * b, 0.72 * b, 0.55 * b, -1, 0, 0); }
    }
    if (q.mark >= 0) chalk(run);
  }
  function drawGraveHand(h) { const s = ownSprite((time * 0.9 + h.seed) % 1 < 0.45 ? 'hand1' : 'hand0'); if (!s) return; spReset(); SP.base = 0.9; SP.fogK = 0.6; SP.flip = h.seed > 5 ? -1 : 1; SP.roll = reduced ? 0 : sin(time * 1.6 + h.seed) * 0.07; drawSprite(s, h.x, h.y, h.z, 0.46 * s.w / s.h, 0.46); }
  /* a cross, a square at a time, and a frame that closes in on it; afterwards a dent */
  function chalk(run) {
    const q = land, p = clamp((run.time - q.mark) / 2.5, 0, 1), hit = q.hit >= 0, a = hit ? 1 - ease((q.hit - 0.9) / 1.1) : 1, dot = (f, s, z, r, g, b, al) => decals.ground(q.mx + q.ax * f - q.az * s, 0.02, q.mz + q.az * f + q.ax * s, z, r, g, b, al, SH.px, 0, 0);
    const n = hit ? 22 : p * 5 * 22; for (let i = 0; i < 22 && i < n; i++) { const u = (i % 11 - 5) * 0.085, m = i < 11 ? 1 : -1, j = (hash(i, 3, 5) - 0.5) * 0.016; dot(u + j, u * m - j, 0.052, 0.01, 0.008, 0.01, a * 0.6); dot(u + j, u * m - j, 0.04, CHALK[0], CHALK[1], CHALK[2], a * (hash(i, 7, 2) < 0.12 ? 0.5 : 1)); }
    if (hit) { for (let i = 0; i < 42; i++) { const w = i % 7, t = (i / 7 | 0) + 1, g = w / 7 * TAU + (hash(w, t, 4) - 0.5) * 0.5, d = t * 0.085 * (0.8 + hash(w, 1, 9) * 0.6); if (t * 0.03 > q.hit) continue; dot(cos(g) * d, sin(g) * d, 0.034 - t * 0.003, 0.004, 0.002, 0.004, a * 0.85); } return; }
    const s = Math.round(lerp(17, 4, p)), z = 0.075, r = 0.5 + p * 1.1, g = 0.36 - p * 0.28, b = 0.24 - p * 0.18; for (let i = -s; i < s; i += 2) { const u = i * z, o = s * z; dot(u, o, 0.044, r, g, b, 1); dot(-u, -o, 0.044, r, g, b, 1); dot(o, -u, 0.044, r, g, b, 1); dot(-o, u, 0.044, r, g, b, 1); }
  }
  /* he does not fall over: he comes apart from the top down, for a long time, and the squares lie where they land */
  function giveWay(v) {
    v.last = true; const him = v === land.v; if (!him) { soil(v.x, v.z, 8); return; } land.fall = 1e-4; land.fx = v.x; land.fz = v.z; land.mark = land.hit = -1; for (let i = 0; i < 3; i++) ring(v.x, 0.03, v.z, 0.1, 1.2 + i * 0.9, 1.6, '#63d3b4', 0.1).delay = i * 0.55;
  }
  const CRUMBS = ['#6d7a70', '#4c5650', '#8d8a72', '#5c4a48', '#63d3b4'];
  function crumble(v, x, z, k, dt) {
    let n = dt * (v.boss ? 130 : 45) * TIERS[tier].parts * (1 - k * 0.5); n = floor(n) + (random() < n % 1 ? 1 : 0); for (let i = 0; i < n; i++) { const y = v.h * (1 - k * 0.6) * rnd(0.25, 1), w = v.w * 0.36, p = part(x + FLATR[0] * rnd(-w, w) - FLATF[0] * 0.05, y, z + FLATR[2] * rnd(-w, w) - FLATF[2] * 0.05, CRUMBS[random() < 0.08 ? 4 : floor(random() * 4)], rnd(1.3, 2.6), rnd(0.02, 0.046)); p.grav = rnd(1.4, 3.2); p.vx = rnd(-0.25, 0.25); p.vz = rnd(-0.25, 0.25); p.bounce = true; p.add = 0; }
  }
  /* a dead lantern smokes, for want of anything better to do */
  function wick(x, y, h) { const s = max(1, Math.round(H / 200)); for (let i = 0; i < 6; i++) { const u = (time * 0.3 + i / 6) % 1; screen.quad(floor(x + sin(u * 5 + i) * h * 0.05), floor(y + u * h * 0.55), 0.4, s, 0, 0, 0, s, 0, 0.05, 0.065, 0.075, (1 - u) * 0.55 * (1 - land.lamp * 2), SH.px, 0, 0); } }
  function hookLand(on) {
    const him = d => (d.uid != null && vis.get(d.uid)) || land.v, to = (v, o) => { const dx = cam.x - v.x, dz = cam.z - v.z, il = o / (hypot(dx, dz) || 1); return [v.x + dx * il, v.z + dz * il]; };
    on('landing', d => { const v = land.v; if (!v || d.barred) return; const q = to(v, 0.3); ring(v.x, 0.04, v.z, 0.3, 4.2, 1.3, land.color, 0.1); ring(v.x, 0.045, v.z, 0.2, 2.6, 1.1, land.color, 0.1).delay = 0.22; flash(q[0], v.h * 0.6, q[1], land.color, 4, 6, 1.2); v.pose = 0.8; });
    on('bolt', () => { const v = land.v; if (!v || land.l && land.l.last) return; ring(v.x, 0.04, v.z, 0.2, 4.6, 1.4, land.color, 0.12); const e = eff('col', 1.6, land.color); e.x = v.x; e.z = v.z; e.s0 = 0.5; e.s1 = 2.1; e.style = 'behind'; });
    on('keeper', d => {
      const v = him(d); if (!v) return; const n = d.n || 1, q = to(v, 0.25); v.pose = 0.7;
      if (d.act === 'queue') { papers(q[0], v.h * 0.62, q[1], 16, '#e6d8b0'); ring(v.x, 0.04, v.z, 0.2, 1.9, 0.7, land.color, 0.12); flash(q[0], v.h * 0.6, q[1], land.color, 2, 4, 0.5); }
      else if (d.act === 'unpick') {
        for (let i = 0; i < 7; i++) { const s = (i - 3) * 0.13, e = eff('thread', rnd(0.85, 1.2), ['#e8dcc4', '#c8504a', '#8fc4ff'][i % 3]); e.x = cam.x + FLATF[0] * 0.6 + FLATR[0] * s; e.y = 0.2 + abs(s) * 0.3; e.z = cam.z + FLATF[2] * 0.6 + FLATR[2] * s; e.x1 = q[0] + FLATR[0] * (i & 1 ? 0.28 : -0.28); e.y1 = v.h * 0.55; e.z1 = q[1] + FLATR[2] * (i & 1 ? 0.28 : -0.28); e.s0 = 0.012; e.s1 = rnd(0.05, 0.3); e.p = rnd(0.06, 0.14); e.delay = i * 0.07; }
        for (let i = 0; i < count(10 + n * 3); i++) { const p = part(cam.x + FLATF[0] * 0.75 + FLATR[0] * rnd(-0.4, 0.4), rnd(0.2, 0.5), cam.z + FLATF[2] * 0.75 + FLATR[2] * rnd(-0.4, 0.4), ['#8a6a5c', '#c8504a', '#d8c8a8'][i % 3], rnd(0.8, 1.5), rnd(0.008, 0.018)); p.vy = rnd(0.2, 0.9); p.vx = rnd(-0.4, 0.4); p.vz = rnd(-0.4, 0.4); p.grav = 1.6; p.add = 0.1; p.vr = rnd(-9, 9); } kickShake(0.12);
      }
      else if (d.act === 'louder') {
        land.loudTo = min(1, n * 0.13); const m = min(7, 3 + n); for (let i = 0; i < m; i++) { const s = (i % 3 - 1) * v.w * 0.2, e = eff('howl', 0.75, i & 1 ? '#f6d8ee' : land.color); e.x = q[0] + FLATR[0] * s; e.y = v.h * (0.55 + (i * 0.37 % 1) * 0.3); e.z = q[1] + FLATR[2] * s; e.x1 = lerp(e.x, cam.x, 0.55) + FLATR[0] * s * 2; e.y1 = lerp(e.y, cam.y, 0.4); e.z1 = lerp(e.z, cam.z, 0.55) + FLATR[2] * s * 2; e.s0 = 0.06; e.s1 = 0.36 + n * 0.03; e.p = 0.16; e.delay = i * 0.13; } ring(v.x, 0.04, v.z, 0.2, 2 + n * 0.25, 0.8, land.color, 0.1); kickShake(min(0.7, 0.15 + n * 0.06));
      }
      else if (d.act === 'mark') {
        const D = depthOf(v.x, v.z), a = land.pitch - 0.045 - Math.atan(0.55 * cam.ty), f = clamp(a < -0.2 ? EYE / Math.tan(-a) : 9, 0.95, max(1, D - 0.62)); land.mark = cur.time; land.hit = -1; land.mx = cam.x + FLATF[0] * f; land.mz = cam.z + FLATF[2] * f; land.ax = FLATF[0]; land.az = FLATF[2];
        for (let i = 0; i < count(10); i++) { const p = part(land.mx + rnd(-0.3, 0.3), 0.04, land.mz + rnd(-0.3, 0.3), '#d8ceb0', rnd(0.6, 1.1), 0.012); p.vy = rnd(0.1, 0.5); p.wob = 0.2; p.add = 0.2; }
      }
      else if (d.act === 'marked') {
        if (land.mark < 0) { land.mx = cam.x + FLATF[0] * 1.2; land.mz = cam.z + FLATF[2] * 1.2; land.ax = FLATF[0]; land.az = FLATF[2]; land.mark = cur.time - 2.5; } land.hit = 0; const x = land.mx, z = land.mz, e = eff('col', 0.4, '#fff4d0'); e.x = x; e.z = z; e.s0 = 0.26; e.s1 = 2.3;
        soil(x, z, 18); burst(x, 0.05, z, '#b8b0a4', 16, 2.4, 0.045, 1.1, { grav: 7, solid: true, up: 1.8 }); ring(x, 0.03, z, 0.1, 1.9, 0.5, '#fff0c8', 0.2); ring(x, 0.035, z, 0.1, 2.8, 0.8, land.color, 0.12).delay = 0.08; flash(x, 0.5, z, '#fff0c8', 4, 4, 0.35); kickShake(1.2); recoil = 1; land.jt = 0; land.jn = 3; for (let i = 0; i < count(5); i++) { const p = part(x + rnd(-0.3, 0.3), 0.1, z + rnd(-0.3, 0.3), '#8a7a74', rnd(0.7, 1.2), 0.1); p.shape = SH.smoke; p.add = 0; p.a = 0.5; p.lit = true; p.s1 = 0.3; p.vy = 0.3; }
      }
      else if (d.act === 'rent') {
        for (let i = 0; i < count(26); i++) { const p = part(cam.x + FLATF[0] * 0.65 + FLATR[0] * rnd(-0.05, 0.3), 0.32 + rnd(-0.06, 0.06), cam.z + FLATF[2] * 0.65 + FLATR[2] * rnd(-0.05, 0.3), i % 4 ? '#f0c050' : '#fff0b0', rnd(0.95, 1.35), rnd(0.014, 0.024)); p.vy = rnd(0.7, 1.7); p.vx = rnd(-0.5, 0.5); p.vz = rnd(-0.5, 0.5); p.grav = 1.4; p.seek = 1; p.vr = rnd(-9, 9); p.delay = i * 0.02; p.add = 0.15; }
        for (let i = 0; i < count(22); i++) { const p = part(cam.x + FLATF[0] * 0.6 - FLATR[0] * 0.12, 0.42, cam.z + FLATF[2] * 0.6 - FLATR[2] * 0.12, i % 3 ? '#e2333a' : '#ff9a8a', 1.35, 0.036 * (1 - i / 34)); p.vy = 0.5; p.vx = -FLATR[0] * 0.5; p.vz = -FLATR[2] * 0.5; p.seek = 0.8; p.delay = 0.1 + i * 0.022; p.a = 1 - i / 30; p.s1 = p.s0 * 0.5; p.add = 0.4; boost(p, 1.4); }
        flash(q[0], v.h * 0.5, q[1], '#ff5a4a', 2.2, 3.5, 0.6, 0.9); wound(0.25, 'phys');
      }
      else if (d.act === 'letgo') { ring(v.x, 0.04, v.z, 0.2, 3.4, 1, '#63d3b4', 0.14); flash(q[0], v.h * 0.6, q[1], '#63d3b4', 4, 6, 0.8); burst(v.x, v.h * 0.4, v.z, '#8ff0d4', 24, 1.6, 0.024, 0.9, { grav: -0.4, drag: 1.4, boost: 1.4 }); kickShake(0.5); }
    });
    on('knock', d => {
      const n = d.n || 1, hard = n > 2, v = him(d); land.jt = land.bt = 0; land.jn = n; kickShake(hard ? 0.85 : 0.22); if (v) { v.pose = hard ? 0.45 : 0.25; ring(v.x, 0.03, v.z, 0.2, hard ? 4 : 1.6 + n * 0.5, hard ? 0.9 : 0.5, '#63d3b4', hard ? 0.18 : 0.1); if (hard) { const q = to(v, 0.6); soil(q[0], q[1], 14); recoil = 1; } }
      for (let i = 0; i < count(hard ? 44 : 20); i++) { const f = rnd(1.4, 3.8), s = rnd(-0.75, 0.75) * f, x = cam.x + FLATF[0] * f + FLATR[0] * s, z = cam.z + FLATF[2] * f + FLATR[2] * s, h = level && level.height(floor(x), floor(z)); if (!h) continue; const p = part(x, h - 0.03, z, ['#8a7c74', '#5e524e', '#b0a294'][i % 3], rnd(1.1, 1.7), i % 5 ? rnd(0.008, 0.018) : rnd(0.024, 0.042)); p.grav = 5.5; p.vy = -rnd(0, 0.4); p.bounce = true; p.add = 0; p.delay = rnd(0, 0.3); p.r *= 0.6; p.g *= 0.6; p.b *= 0.6; }
    });
    on('phase', d => {
      const v = land.v; if (!v) return; if (d.n === 2) {
        kickShake(0.8); ring(v.x, 0.03, v.z, 0.2, 5, 1.4, '#63d3b4', 0.1); let k = 0; for (const h of hands) h.on = false;
        for (let t = 0; t < 90 && k < hands.length; t++) { const a = cam.yaw + rnd(-0.75, 0.75), r = abs(a - cam.yaw) < 0.4 ? rnd(2.5, 4.6) : rnd(1.8, 4.4), x = cam.x + cos(a) * r, z = cam.z + sin(a) * r; let ok = level && level.height(floor(x), floor(z)) > WALL; for (let i = 0; ok && i < 4; i++) ok = level.open(floor(x + (i & 1 ? 0.25 : -0.25)), floor(z + (i & 2 ? 0.25 : -0.25))); if (ok) for (const h of hands) if (h.on && hypot(h.x - x, h.z - z) < 0.42) ok = false; if (ok && hypot(v.x - x, v.z - z) < 0.5) ok = false; if (!ok) continue; const h = hands[k]; h.on = true; h.x = x; h.z = z; h.t = -k * 0.11; h.seed = rnd(0, 10); h.y = -1; k++; }
      } else if (d.n === 3) { land.bt = 0; kickShake(0.4); const v2 = to(v, 0.3); flash(v2[0], v.h * 0.8, v2[1], '#8ff0d4', 2.4, 4, 1); for (let i = 0; i < count(12); i++) { handPos(tmpHand); const p = part(tmpHand.x + rnd(-0.05, 0.05), tmpHand.y, tmpHand.z + rnd(-0.05, 0.05), '#4a4a50', rnd(0.8, 1.6), 0.014); p.vy = rnd(0.2, 0.5); p.add = 0; p.wob = 0.15; } }
    });
    on('claimed', () => { claimed = 1; });
    on('owner', d => { const v = vis.get(d.uid); if (!v) return; v.tag = 2; const q = to(v, 0.2); papers(q[0], v.h * 0.7, q[1], 12, '#e0c890'); });
  }

  /* ================================================================== first-person hands */
  const vm = { t: 1, dur: 0.3, arc: 1, style: 'arc', heavy: 0, last: null, lower: 0, cast: 0, castC: '#ffffff', x: 0, y: 0, off: 0, offT: 0, offUp: 0, offRest: 0, bump: 0, swap: 0, tipC: '#ffffff', tipT: 0 };
  const THRUST = { spear: 1, dagger: 1 }, AT_HAND = { dagger: 1, hook: 1 };      // AT_HAND: off hands that join in when he strikes, not only when he casts or blocks
  /* What he holds looks as it does in the Gear picture: the same metal, and from a relic up a line round it in the colour of its rarity. The line tells them apart
     without the colour too: thin for a relic, double for a mythic one, and more sparks. key names its pictures, slot w (weapon), l (lantern) or f (the other hand) */
  function holding(slot, it, type) {
    let t = 0, r = 0; if (it) { type = it.type || type; r = it.unique ? 4 : it.rarity | 0; t = it.tier != null ? it.tier : MD.Icons && MD.Icons.itemTier ? MD.Icons.itemTier(it) : MD.Items && MD.Items.tierOf ? MD.Items.tierOf(it.ilvl || 1) : 0; }
    t = clamp(t | 0, 0, 7); const rim = r > 2 && MD.RARITIES[r] ? MD.RARITIES[r].color : ''; const own = named(it); return { type, art: type + own, tier: slot === 'l' && !it ? null : t, rim, wide: r > 3, stars: r > 3 ? 5 : r > 2 ? 3 : 0, key: slot + '/' + type + own + (slot === 'l' && !it ? '' : t) + rim + (r > 3 ? '+' : '') + '/' };
  }
  function weaponInfo(run) {
    let type = 'spade', it = null, off = null; try { const E = MD.Meta && MD.Meta.equipped; it = E && E('weapon'); off = E && E('offhand'); if (!it) { const v = MD.DATA.vocations && MD.DATA.vocations[run && run.vocation || (MD.Meta && MD.Meta.save && MD.Meta.save.voc)]; if (v && v.weapon) type = v.weapon; } } catch (e) { /* no save yet */ }
    if (run && run.weapon && run.weapon.type) it = run.weapon; if (run && run.offhand && run.offhand.type) off = run.offhand;      // the test pages say it themselves
    const w = holding('w', it, type), lamp = off && off.type === 'lantern'; w.lamp = holding('l', lamp ? off : null, 'lantern'); w.off = off && !lamp ? holding('f', off, 'shield') : null; if (MD.CompanyArtA && MD.CompanyArtA.tied(run)) w.key += 'tied/'; return w;
  }
  let weapon = holding('w', null, 'spade'), held = null, heldLamp = ''; weapon.lamp = holding('l', null, 'lantern'); weapon.off = null;      // held: what was drawn last, until the new one is painted
  const grab = run => { weapon = weaponInfo(run); weaponKey = weapon.key; };
  const rimmed = (s, q) => (s && q.rim && MD.Props.rim ? MD.Props.rim(s, q.rim, q.wide) : s);
  const weaponSprite = frame => sprites.get(weapon.key + frame) || sprite(weapon.key + frame, () => MD.Props && MD.Props.weapon && rimmed(MD.Props.weapon(weapon.art, weapon.tier, frame), weapon), OWN.spade);
  const lanternSprite = f => { const q = weapon.lamp; return sprites.get(q.key + f) || sprite(q.key + f, () => MD.Props && MD.Props.lantern && rimmed(MD.Props.lantern(f, q.tier == null ? undefined : q.tier, q.art.split('!')[1]), q), OWN.lantern); };
  const offSprite = () => { const q = weapon.off; return q && (sprites.get(q.key) || sprite(q.key, () => MD.Props && MD.Props.offhand && rimmed(MD.Props.offhand(q.art, q.tier), q), OWN.lantern)); };
  /* on a new floor the pictures of things he no longer holds are let go */
  function dropOldHands() { held = null; heldLamp = ''; for (const [k, s] of sprites) if (/^[wlf]\//.test(k) && !k.startsWith(weapon.key) && !k.startsWith(weapon.lamp.key) && !(weapon.off && k === weapon.off.key)) { gl.deleteTexture(s.tex); if (s.glow) gl.deleteTexture(s.glow); sprites.delete(k); } }
  /* the other hand: on a block or a cast the lantern sinks away and the shield, book or knife comes up. Never for longer than a second and a half, then the lantern
     has a while to itself, so that a fast fight does not juggle them. True when it is up or on its way */
  function offUp(block) {
    if (!weapon.off || !cur || cur.state === 'dead' || cur.state === 'stairs' || land.lamp < 0.9 || vm.offT <= 0 && vm.offRest > 0) return false; vm.offT = max(vm.offT, 0.6); if (block && !reduced) vm.bump = 1; return true;
  }
  function stepOff(dt) {
    vm.bump *= exp(-dt * 11); if (vm.offT > 0) { vm.offT -= dt; vm.offUp += dt; if (vm.offUp > 1.5 || cur && cur.state === 'dead' || land.lamp < 0.9) vm.offT = 0; if (vm.offT <= 0) { vm.offT = vm.offUp = 0; vm.offRest = 1; } } else vm.offRest = max(0, vm.offRest - dt);
    vm.off = clamp(vm.off + (vm.offT > 0 ? dt / 0.13 : -dt / 0.18), 0, 1);
  }
  const handPx = () => H / 256 * (W < H * 0.95 ? 0.84 : 1.06);      // low-res pixels to one of the drawing's own
  function swing(style, heavy) { vm.t = 0; vm.dur = clamp((heavy ? 0.42 : 0.3) / max(1, track.rate * 0.75), 0.13, 0.45); vm.arc = -vm.arc; vm.style = weapon.type === 'crossbow' ? 'recoil' : SHOOTS[weapon.type] ? 'raise' : style || (THRUST[weapon.type] ? 'thrust' : 'arc'); vm.heavy = heavy || 0; }
  /* where a shot leaves: the tip of what he holds up, brought out into the world */
  function muzzle(o) {
    const s = sprites.get(weapon.key + 'swing'), q = handPx() * 1.1, sx = s && s.tip ? W + H * 0.035 + (s.tip[0] - s.w) * q : W * 0.62, sy = s && s.tip ? (s.h - s.tip[1]) * q - H * 0.035 : H * 0.36, nx = (sx / W * 2 - 1) * cam.tx, ny = (sy / H * 2 - 1) * cam.ty, d = 0.6;
    o.x = cam.x + (cam.f[0] + cam.r[0] * nx + cam.u[0] * ny) * d; o.y = cam.y + (cam.f[1] + cam.r[1] * nx + cam.u[1] * ny) * d; o.z = cam.z + (cam.f[2] + cam.r[2] * nx + cam.u[2] * ny) * d;
  }
  function drawHands(run, dt) {
    const h = run.hero; if (h.lastSwing !== vm.last) { const first = vm.last == null; vm.last = h.lastSwing; if (!first && h.lastSwing > 0) swing(); }
    vm.t = min(1, vm.t + dt / vm.dur); vm.cast = max(0, vm.cast - dt * 2.6); vm.tipT = max(0, vm.tipT - dt * 6); vm.swap = max(0, vm.swap - dt * 4); stepOff(dt); const dead = run.state === 'dead', stairs = run.state === 'stairs'; const nod = TV ? TV.nod(dt, reduced) : 0; vm.lower += ((dead ? (deadT > DIE.tip ? 1.5 : deadT > DIE.knees ? 0.42 : 0.12) : stairs ? 0.4 : run.turned ? 0.85 : 0) - vm.lower) * min(1, dt * 3);
    const ph = hero.walk * PI / 0.72, bk = gait(), bx = cos(ph) * 0.014 * bk, by = -abs(sin(ph)) * 0.02 * bk + (reduced ? 0 : sin(time * 1.7) * 0.004), lag = clamp(turnV * 0.02, -0.08, 0.08); vm.x += (lag - vm.x) * min(1, dt * 8);
    gl.clear(gl.DEPTH_BUFFER_BIT); beginSprites(orthoM);
    // a new thing is painted over a few frames. Until then he keeps what he had
    if (held !== weapon.key) { const a = weaponSprite('hold'), b = a && weaponSprite('swing'); if (a && b || !held || !sprites.has(held + 'hold')) { if (held && !reduced) vm.swap = 1; held = weapon.key; } } else if (weapon.off && !sprites.has(weapon.off.key) && lanternSprite(0)) offSprite();
    const loose = weapon.type === 'crossbow', fr = vm.t > (loose ? 0 : 0.12) && vm.t < (loose ? 0.66 : 0.6) ? 'swing' : 'hold', ws = held === weapon.key ? weaponSprite(fr) || weaponSprite('hold') : sprites.get(held + 'hold'), lamp = lanternSprite(floor(time * 8) & 3) || lanternSprite(0); if (lamp) heldLamp = weapon.lamp.key; const ls = lamp || sprites.get(heldLamp + '0'); if (!ws || !ls) return;
    // pose: offset (in view heights) and rotation about the grip, which sits just off the bottom right corner
    let ox = 0, oy = 0, rot = 0, sc = 1; const k = vm.t, A = vm.arc, hv = 1 + vm.heavy * 0.35;
    if (k < 1) {
      const wind = k < 0.16 ? ease(k / 0.16) : 0, hit = k < 0.16 ? 0 : k < 0.45 ? ease((k - 0.16) / 0.29) : 1, back = k < 0.45 ? 0 : ease((k - 0.45) / 0.55);
      if (vm.style === 'arc') { const a = A > 0 ? [-0.34, 0.1, 0.05, -0.015, 0.1, -0.01] : [0.08, -0.32, 0, 0.06, 0.08, 0.1], w = k < 0.16 ? wind : 1; rot = lerp(lerp(0, a[0], w), a[1], hit) * (1 - back) * hv; ox = lerp(lerp(0, a[2], w), a[3], hit) * (1 - back); oy = lerp(lerp(0, a[4], w), a[5], hit) * (1 - back); }
      else if (vm.style === 'thrust') { const q = k < 0.16 ? -wind * 0.35 : lerp(-0.35, 1, hit); ox = -0.03 * q * (1 - back); oy = 0.05 * q * (1 - back); rot = 0.07 * q * (1 - back) * A; sc = 1 + 0.14 * q * (1 - back); }
      else if (vm.style === 'recoil') { const q = (k < 0.1 ? k / 0.1 : 1 - ease((k - 0.1) / 0.6)) * hv; ox = 0.045 * q; oy = -0.055 * q; rot = -0.1 * q; sc = 1 + 0.07 * q; if (k > 0.66) oy -= 0.05 * sin((k - 0.66) / 0.34 * PI); }      // it kicks; then a bolt goes in
      else { const q = (k < 0.16 ? wind * 0.4 : lerp(0.4, 1, hit)) * (1 - back); oy = 0.12 * q; ox = -0.1 * q; rot = 0.22 * q; }
    } else { const w = ease((clamp(h.swing || 0, 0, 1) - 0.7) / 0.3) * combatK; rot = -0.1 * w; oy = 0.02 * w; }
    const rest = k < 1 ? k < 0.16 ? 1 - ease(k / 0.16) : k > 0.6 ? ease((k - 0.6) / 0.4) : 0 : 1; ox += 0.035 * rest; oy -= 0.05 * rest + ease(vm.swap) * 0.3; rot -= 0.12 * rest;
    oy -= (vm.lower + nod) * 0.7; const px = handPx(), punch = k < 0.6 && k > 0.12 && !loose ? 1.18 : 1, wh = ws.h * px * sc * punch, ww = ws.w * px * sc * punch, gx = W + (ox + bx - vm.x + 0.035) * H, gy = (oy + by - 0.035) * H;
    // rotate about the corner the arm comes in from by moving the quad's base point
    spReset(); SP.vm = true; SP.roll = rot; SP.glow = 1.5 + vm.cast * 2; SP.base = 0; const c = cos(rot), s = sin(rot), lx = -ww * 0.5; drawSprite(ws, gx + lx * c, gy + lx * s, 0.5, ww, wh);
    if (ws.tip) { const u = (ws.tip[0] / ws.w - 1) * ww, v = (1 - ws.tip[1] / ws.h) * wh; atTip(gx + u * c - v * s, gy + u * s + v * c); }
    const e = ease(vm.off), lh = ls.h * px, lw = ls.w * px, sw = reduced ? 0 : sin(time * 1.9) * 0.012 + cos(ph) * 0.03 * bk + vm.x * 0.8, lx0 = lw * 0.5 + (bx * 1.4 - vm.x - 0.03) * H - e * lw * 0.2, ly = (by * 1.3 - vm.lower * 0.6 - 0.02 + vm.cast * 0.07) * H - e * lh * 1.02;
    SP.roll = sw; SP.glow = (1.5 * flicker(3, 0.12) + vm.cast) * land.lamp; if (land.lamp < 1) { SP.tint = 0.8 * (1 - land.lamp); SP.tr = 0.016; SP.tg = 0.026; SP.tb = 0.036; } if (e < 1) drawSprite(ls, lx0, ly, 0.5, lw, lh);
    const os = e > 0 && offSprite(), fx0 = lx0 + lw * 0.12, fy0 = ly + lh * 0.3, lc = lin('#8af0c2'); let cx = fx0, cy = fy0;
    if (os) { const oh = os.h * px, ow = os.w * px, b = vm.bump * px, x = ow * 0.5 + (bx * 1.2 - vm.x - 0.035) * H - b * 3, y = (by * 1.2 - vm.lower * 0.6 - 0.02) * H - (1 - e) * oh * 1.05 + vm.cast * 0.05 * H - b * 9; SP.roll = sw * 0.6 + (1 - e) * 0.25 + vm.bump * 0.07; SP.glow = 1.5 + vm.cast * 1.5; drawSprite(os, x, y, 0.55, ow, oh); if (e > 0.5) { cx = x + ow * 0.06; cy = y + oh * 0.55; } }
    if (e < 1) screen.quad(fx0, fy0, 0.4, H * 0.2, 0, 0, 0, H * 0.2, 0, lc[0], lc[1], lc[2], 0.17 * flicker(3, 0.15) * (1 - min(1, vm.lower)) * land.lamp * (1 - e), SH.soft, 0, 1); if (land.lamp < 0.5) wick(fx0, fy0 + lh * 0.24, lh);
    if (vm.style === 'arc' && k < 0.62 && k > 0.14) { const q = (k - 0.14) / 0.5, R = H * 0.52 * hv, col = vm.heavy ? lin(vm.castC) : lin('#e8dcc8'), d = A > 0 ? -1 : 1; screen.quad(W * 0.52, H * 0.34, 0.4, R * d * 1.15, R * 0.18, 0, -R * 0.1 * d, R * 0.62, 0, col[0], col[1], col[2], 0.34, SH.slash, q, 1); }
    if (vm.style === 'thrust' && k < 0.5 && k > 0.14) { const q = 1 - (k - 0.14) / 0.36, col = lin('#e8dcc8'); for (let i = -1; i < 2; i++) screen.quad(W * 0.56 + i * H * 0.05, H * 0.36 + i * H * 0.015, 0.4, H * 0.18, -H * 0.13, 0, H * 0.006, H * 0.008, 0, col[0], col[1], col[2], q * 0.6, SH.streak, 0, 1); }
    if (vm.cast > 0) { const cc = lin(vm.castC); screen.quad(cx, cy, 0.4, H * 0.24 * vm.cast, 0, 0, 0, H * 0.24 * vm.cast, 0, cc[0] * 1.5, cc[1] * 1.5, cc[2] * 1.5, vm.cast * 0.8, SH.soft, 0, 1); }
  }
  /* at the tip: the light a shot leaves behind, and for a thing with a rim a few slow sparks, whole squares that climb and go out one after another */
  function atTip(x, y) {
    const u = max(1, Math.round(H / 220)), sq = (X, Y, s, c, k, a) => screen.quad(floor(X / u) * u + u / 2, floor(Y / u) * u + u / 2, 0.6, s, 0, 0, 0, s, 0, c[0] * k, c[1] * k, c[2] * k, a, SH.px, 0, 1);
    if (vm.tipT > 0) { const c = lin(vm.tipC), a = vm.tipT, r = Math.round(3 + 4 * a); if (weapon.type === 'crossbow') { for (let i = 0; i < 3; i++) sq(x + (i - 1) * 4 * u, y + (3 + i % 2 * 3) * u * (1.6 - a), u / 2, [0.6, 0.55, 0.48], 1, a * 0.7); } else { sq(x, y, u * 1.5, [1.4 + c[0], 1.4 + c[1], 1.4 + c[2]], 1, a); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let q = 2; q < r; q++) sq(x + i * q * u, y + j * q * u, u / 2, c, 1.6, a * (1 - q / r)); } }
    if (!weapon.stars || held !== weapon.key || vm.lower > 0.6) return; const c = lin(weapon.rim), n = weapon.stars;
    for (let i = 0; i < n; i++) { const t = reduced ? 0.35 : time * 0.34 + i / n, q = t % 1, g = floor(t), dx = (hash(i, g, 41) - 0.5) * 26, dy = (hash(i, g, 43) - 0.35) * 16; sq(x + (dx + sin(q * 5 + i) * 2) * u, y + (dy + q * 20) * u, u * (q < 0.45 ? 1 : 0.5), [c[0] + 0.25, c[1] + 0.25, c[2] + 0.25], 1.5, min(1, q * 6) * (1 - q)); }
  }
  /* where spells leave from: just ahead of the left hand */
  const handPos = o => { o.x = cam.x + FLATF[0] * 0.55 - FLATR[0] * 0.28; o.y = cam.y - 0.2; o.z = cam.z + FLATF[2] * 0.55 - FLATR[2] * 0.28; };

  /* ================================================================== events */
  const inRun = () => cur && ready && !lost;
  const spot = v => { const dx = cam.x - v.x, dz = cam.z - v.z, il = 0.16 / (hypot(dx, dz) || 1); return [v.x + dx * il, v.h * 0.5, v.z + dz * il]; };
  function onHit(d) {
    if (!inRun()) return;
    if (d.uid === 'hero') {
      if (d.dodged) { dodgeLean = (random() < 0.5 ? -1 : 1) * (reduced ? 0 : 1); for (let i = 0; i < count(5); i++) { const q = part(cam.x + cam.f[0] * 0.7 + rnd(-0.3, 0.3), cam.y + rnd(-0.3, 0.2), cam.z + cam.f[2] * 0.7 + rnd(-0.3, 0.3), '#cfd8dc', 0.25, 0.006); q.vx = cam.r[0] * -dodgeLean * 5; q.vz = cam.r[2] * -dodgeLean * 5; q.stretch = 14; q.a = 0.5; } if (AT.hit) AT.hit(d, 0); return; }
      const mx = cur.hero.maxHp || 1, f = clamp((d.dmg || 0) / mx, 0, 1);
      if (d.blocked) { const up = offUp(true), o = up ? -0.2 : 0.12, x = cam.x + cam.f[0] * 0.55 + cam.r[0] * o, y = cam.y - (up ? 0.14 : 0.1), z = cam.z + cam.f[2] * 0.55 + cam.r[2] * o; burst(x, y, z, '#ffe6b0', 14, 2.2, 0.012, 0.3, { stretch: 5, boost: 2, grav: 4 }); const s = eff('star', 0.18, '#fff0c8'); s.x = x; s.y = y; s.z = z; s.s0 = 0.14; flash(x, y, z, '#ffe0a0', 2, 2, 0.2); kickShake(0.2); recoil = max(recoil, 0.5); wound(f * 1.2, d.type); if (AT.hit) AT.hit(d, f); return; }
      if (d.src === 'dot') { wound(0.2 + f, d.type); return; }
      wound(clamp((d.move ? 0.5 : 0.35) + f * 2.4, 0, 1), d.type); kickShake(clamp(0.25 + f * 2.2, 0, 0.95)); recoil = max(recoil, clamp(0.35 + f * 2, 0, 1)); if (AT.hit) AT.hit(d, f); return;
    }
    const v = vis.get(d.uid); if (!v) return; if (!d.dodged) v.blow = d.type || 'phys'; const p = spot(v), far = d.src === 'hero' && SHOOTS[weapon.type], col = d.type === 'phys' || !d.type ? null : DTYPE[d.type], crit = !!d.crit;
    if (d.dodged) { if (far) { const o = random() < 0.5 ? -0.45 : 0.45; shoot(v, p[0] + cam.r[0] * o + cam.f[0] * 0.8, p[1] + 0.2, p[2] + cam.r[2] * o + cam.f[2] * 0.8, col || DTYPE.phys, false, false, false, true); } for (let i = 0; i < 3; i++) { const q = part(p[0] + rnd(-0.1, 0.1), p[1] + rnd(-0.2, 0.2), p[2] + rnd(-0.1, 0.1), '#cfd8dc', 0.3, 0.01); q.vx = cam.r[0] * 2; q.vz = cam.r[2] * 2; q.stretch = 8; q.a = 0.5; } return; }
    if (d.src === 'dot') { if (random() < 0.5) burst(p[0], p[1], p[2], col || BLOOD[v.fam] || '#b8242c', 2, 0.7, 0.018, 0.4, { grav: 2 }); return; }
    const jx = rnd(-0.16, 0.16), jy = rnd(-0.18, 0.18), x = p[0] + cam.r[0] * jx, y = p[1] + jy, z = p[2] + cam.r[2] * jx;
    if (far) { shoot(v, x, y, z, col || DTYPE.phys, crit); if (crit) kickShake(0.2); return; }      // the rest when it gets there
    if (d.src === 'hero') {
      const s = eff('slash', 0.22, col || (crit ? '#ffd880' : '#f4e6cc')); s.x = x; s.y = y; s.z = z; s.s0 = crit ? 0.42 : 0.3; s.s1 = THRUST[weapon.type] ? 0.45 : 0.9; s.rot = vm.arc * rnd(0.6, 1.1) + (vm.arc > 0 ? 0 : PI); kickShake(crit ? 0.32 : 0.1);
    } else if (d.src === 'minion') { const s = eff('star', 0.18, '#8ff0d4'); s.x = x; s.y = y; s.z = z; s.s0 = 0.12; }
    struck(v, x, y, z, col, crit);
  }
  /* the blow has landed: he flinches, and bits fly */
  function struck(v, x, y, z, col, crit) {
    const fresh = hitVis(v, crit ? 1 : 0.8), solid = v.fam !== 'demon' && v.fam !== 'construct'; burst(x, y, z, BLOOD[v.fam] || BLOOD.undead, crit ? 12 : 6, 1.8, 0.02, 0.6, { grav: 7, solid, up: 0.7 });
    burst(x, y, z, col || '#ffe2b0', (crit ? 12 : 5) * (v.room || 1), 2.4, 0.01, 0.25, { stretch: 5, boost: 2, grav: 2 }); if (v.fam === 'undead' || v.fam === 'construct') burst(x, y, z, CHIP[v.fam], crit ? 5 : 2, 1.8, 0.018, 0.8, { grav: 7, solid: true, up: 0.8, shape: SH.shard });
    if (crit) { const s = eff('star', 0.3, col || '#ffcf5a'); s.x = x; s.y = y; s.z = z; s.s0 = 0.34; s.rot = random(); if (fresh) flash(x, y, z, col || '#ffcf70', 2.6, 2.6, 0.22); } else if (fresh) flash(x, y, z, col || '#ffd9a0', 0.9, 1.6, 0.14);
  }
  const abilityOf = a => MD.Learned && MD.Learned.look(a) || (typeof a === 'object' && a) || (MD.DATA.abilities && MD.DATA.abilities[a]) || { id: a, kind: 'bolt', dtype: 'shadow', color: '#a884ff' };
  function novaAt(x, z, color, n, o) { ring(x, 0.05, z, 0.3, 3.2, 0.65, color, 0.14); const e = ring(x, 0.34, z, 0.2, 2.7, 0.5, color, 0.08); e.delay = 0.05; flash(x + FLATF[0] * 1.2, 0.7, z + FLATF[2] * 1.2, color, 5, 6, 0.45); n = count(n); for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(-0.1, 0.1), p = part(x + cos(a) * 0.5, rnd(0.05, 0.3), z + sin(a) * 0.5, color, rnd(0.4, 0.8), rnd(0.02, 0.045)), v = rnd(3, 4.6); p.vx = cos(a) * v; p.vz = sin(a) * v; p.vy = rnd(0, 1); p.drag = 2.2; p.s1 = 0; boost(p, 1.7); if (o && o.shape != null) p.shape = o.shape; if (o && o.grav) p.grav = o.grav; if (o && o.solid) { p.add = 0; p.lit = true; p.s1 = p.s0; p.vr = rnd(-14, 14); } } }
  function swirl(color, n, up) { n = count(n); for (let i = 0; i < n; i++) { const a = i % 3 ? cam.yaw + rnd(-1.3, 0.5) : random() * TAU, r = rnd(0.6, 1), p = part(cam.x + cos(a) * r, rnd(0.02, 0.4), cam.z + sin(a) * r, color, rnd(0.8, 1.4), rnd(0.012, 0.024)); p.vy = rnd(0.5, 1) * (up || 1); p.swirl = rnd(0.8, 1.6); p.follow = true; p.s1 = p.s0 * 0.4; p.delay = i / n * 0.35; boost(p, 1.8); } flash(cam.x, cam.y - 0.2, cam.z, color, 1.6, 3.4, 0.7); }
  const tmpHand = { x: 0, y: 0, z: 0 };
  function onCast(d) {
    if (!inRun()) return; const a = abilityOf(d.ability), col = a.color || DTYPE[a.dtype] || '#ffffff', ids = (d.uids && d.uids.length ? d.uids : [cur.hero.target]).filter(u => vis.has(u)); vm.castC = col; handPos(tmpHand); const hp = tmpHand, id = a.id;
    if (a.kind !== 'strike' || weapon.off && AT_HAND[weapon.off.type]) offUp(false);
    if (a.kind !== 'strike') { vm.cast = 1; flash(hp.x, hp.y, hp.z, col, 1.6, 2.6, 0.3); }
    if (a.kind === 'strike') {
      swing(id === 'gutstab' ? 'thrust' : 'arc', id === 'flurry' || id === 'hamstring' ? 0 : 1); if (id === 'whirl') { ring(cam.x, 0.45, cam.z, 0.5, 2.6, 0.35, col, 0.22); kickShake(0.3); }
      for (const u of ids) { const v = vis.get(u), p = spot(v), n = min(a.hits || 1, 5); for (let i = 0; i < n; i++) { if (SHOOTS[weapon.type]) { shoot(v, p[0] + rnd(-0.1, 0.1), p[1] + rnd(-0.12, 0.12), p[2], col, false, n < 2, true).delay = i * 0.05; continue; } const s = eff('slash', 0.3, col); s.x = p[0] + rnd(-0.1, 0.1) * (n > 1); s.y = p[1] + rnd(-0.12, 0.12) * (n > 1); s.z = p[2]; s.s0 = n > 1 ? 0.34 : 0.58; s.s1 = id === 'gutstab' ? 0.3 : 0.85; s.rot = id === 'headsman' || id === 'shovelslam' || id === 'heavyblow' ? -PI / 2 + rnd(-0.2, 0.2) : rnd(0, TAU); s.delay = i * 0.07; } if (id === 'shovelslam' || id === 'heavyblow' || id === 'headsman') { ring(v.x, 0.03, v.z, 0.1, 1.2, 0.4, col, 0.2); burst(v.x, 0.05, v.z, '#8a7a6c', 10, 1.8, 0.03, 0.6, { grav: 6, solid: true, up: 1 }); kickShake(0.5); } }
      return;
    }
    if (a.kind === 'bolt') {
      if (a.dtype === 'storm') { let x = hp.x, y = hp.y, z = hp.z, i = 0; for (const u of ids) { const v = vis.get(u), p = spot(v); const b = bolt3(x, y, z, p[0], p[1], p[2], col, 0.36, 0.034); b.delay = i * 0.06; const b2 = bolt3(x, y, z, p[0], p[1], p[2], '#fffbe0', 0.22, 0.014); b2.delay = i * 0.06; flash(p[0], p[1], p[2], col, 4, 3.4, 0.3, i * 0.06); burst(p[0], p[1], p[2], col, 8, 2, 0.014, 0.4, { stretch: 4, boost: 1.6 }); x = p[0]; y = p[1]; z = p[2]; i++; } kickFlash(col, 0.05); return; }
      const st = a.dtype === 'fire' ? 'fire' : a.dtype === 'frost' ? 'frost' : a.dtype === 'venom' ? 'venom' : 'shadow', n = st === 'frost' ? 3 : st === 'venom' ? min(a.hits || 3, 4) : 1;
      for (const u of ids.slice(0, 4)) for (let i = 0; i < n; i++) { const e = eff('proj', st === 'venom' ? 0.36 : 0.26, col); e.style = st; e.uid = u; e.x = hp.x + (i - (n - 1) / 2) * 0.16 * cam.r[0]; e.y = hp.y + (i === 1 ? 0.08 : 0); e.z = hp.z + (i - (n - 1) / 2) * 0.16 * cam.r[2]; e.s0 = st === 'frost' ? 0.06 : st === 'venom' ? 0.07 : 0.1; e.delay = i * 0.05; e.x1 = e.x + cam.f[0] * 2; e.y1 = 0.5; e.z1 = e.z + cam.f[2] * 2; }
      return;
    }
    if (a.kind === 'nova') {
      const x = cam.x, z = cam.z;
      if (id === 'bonestorm') { novaAt(x, z, '#efe3cf', 34, { shape: SH.shard, solid: true }); for (let i = 0; i < count(26); i++) { const an = random() * TAU, r = rnd(0.7, 1.7), p = part(x + cos(an) * r, rnd(0.1, 1), z + sin(an) * r, '#f0e4c8', rnd(0.6, 1.1), rnd(0.025, 0.05)); p.swirl = 5; p.shape = SH.shard; p.add = 0; p.lit = true; p.vr = rnd(-16, 16); } }
      else if (a.dtype === 'frost') { novaAt(x, z, col, 34, { shape: SH.shard }); for (const u of ids) { const v = vis.get(u); for (let i = 0; i < count(6); i++) { const p = part(v.x + rnd(-0.25, 0.25), 0.02, v.z + rnd(-0.12, 0.12), '#d8f0ff', 0.7, 0.05); p.shape = SH.shard; p.vy = rnd(0.6, 1.3); p.grav = 2.6; p.stretch = 3; p.add = 0.4; } } }
      else if (a.dtype === 'storm') { novaAt(x, z, col, 20); for (const u of ids) { const v = vis.get(u), p = spot(v), t = level ? level.height(floor(v.x), floor(v.z)) || ROOM_H : ROOM_H; bolt3(p[0] + rnd(-0.2, 0.2), t, p[2], p[0], 0.05, p[2], col, 0.42, 0.07); flash(p[0], 0.8, p[2], '#e8e4ff', 5, 4, 0.35); burst(p[0], 0.05, p[2], col, 8, 2, 0.016, 0.4, { boost: 1.6 }); } kickShake(0.7); kickFlash('#dcd6ff', 0.14); }
      else if (id === 'lanternflare') { kickFlash('#fff0c8', 0.28); novaAt(x, z, col, 26); for (let i = 0; i < 5; i++) { const an = cam.yaw + (i - 2) * 0.32, e = eff('beam', 0.45, '#fff2d0'); e.x = hp.x; e.y = hp.y; e.z = hp.z; e.x1 = hp.x + cos(an) * 4; e.y1 = 0.6; e.z1 = hp.z + sin(an) * 4; e.s0 = 0.14; } }
      else { novaAt(x, z, col, 44, { grav: -0.6 }); for (const u of ids) { const e = eff('flames', 0.55, col); e.uid = u; e.y = 0; e.s0 = 0.26; const v = vis.get(u); e.x = v.x; e.z = v.z; } kickShake(0.3); }
      return;
    }
    if (a.kind === 'dot') {
      for (const u of ids) { const v = vis.get(u), p = spot(v);
        if (a.dtype === 'fire') { const e = eff('flames', 1.1, col); e.uid = u; e.x = v.x; e.y = 0; e.z = v.z; e.s0 = 0.42; ring(v.x, 0.03, v.z, 0.1, 0.8, 0.5, col, 0.2); burst(v.x, 0.1, v.z, '#ffc060', 18, 1.4, 0.03, 0.8, { grav: -1.4, boost: 1.6 }); }
        else if (a.dtype === 'venom') { for (let i = 0; i < count(12); i++) { const q = part(v.x + rnd(-0.35, 0.35), rnd(0.05, 0.6), v.z + rnd(-0.2, 0.2), i % 3 ? '#5f9a34' : '#8ac04a', rnd(0.9, 1.7), 0.12); q.shape = SH.smoke; q.add = 0.15; q.a = 0.5 * (v.room || 1); q.s1 = 0.36; q.vy = rnd(0.05, 0.25); q.wob = 0.15; } for (let i = 0; i < 5; i++) bubble(p[0], p[1], p[2], '#b8f06a'); flash(v.x, 0.5, v.z, col, 1.6, 3, 0.8); }
        else if (id === 'pillow') { for (let i = 0; i < count(7); i++) { const q = part(p[0] + rnd(-0.16, 0.16), p[1] + rnd(0.02, 0.22), p[2], '#cfc4e6', rnd(0.8, 1.5), 0.13); q.shape = SH.smoke; q.add = 0.1; q.a = 0.55 * (v.room || 1); q.s1 = 0.3; q.vy = rnd(0.02, 0.12); } for (let i = 0; i < count(14); i++) { const q = part(p[0] + rnd(-0.2, 0.2), p[1] + rnd(0.1, 0.35), p[2] + rnd(-0.1, 0.1), i % 4 ? '#f2ecff' : '#c9bfe0', rnd(1.4, 2.4), rnd(0.03, 0.05)); q.shape = SH.shard; q.add = 0; q.lit = true; q.vx = rnd(-0.5, 0.5); q.vz = rnd(-0.3, 0.3); q.vy = rnd(0.3, 0.7); q.grav = 0.5; q.vr = rnd(-3, 3); q.wob = 0.2; q.delay = i * 0.03; } }      // feathers, and nothing that flashes
        else { for (let i = 0; i < count(16); i++) { const q = part(p[0] + rnd(-0.2, 0.2), p[1] + rnd(-0.3, 0.3), p[2], i % 3 ? col : '#f4e8ff', rnd(0.6, 1), rnd(0.02, 0.045)); q.home = 1; q.vx = rnd(-0.8, 0.8); q.vy = rnd(0, 1); q.vz = rnd(-0.8, 0.8); q.delay = i * 0.025; boost(q, 1.6); } for (let i = 0; i < 4; i++) { const b = bolt3(p[0], p[1], p[2], hp.x, hp.y, hp.z, col, 0.3, 0.04); b.delay = i * 0.1; } flash(p[0], p[1], p[2], col, 2.4, 3, 0.5); } }
      return;
    }
    if (a.kind === 'debuff') { for (const u of ids) { const v = vis.get(u), p = spot(v), e = eff('sigil', 1.2, col); e.uid = null; e.x = p[0]; e.y = p[1] + v.h * 0.15; e.z = p[2]; e.s0 = 0.34; const g = eff('sigil', 1.4, col); g.style = 'floor'; g.uid = u; g.x = v.x; g.z = v.z; g.s0 = 0.6; flash(p[0], p[1], p[2], col, 2, 3, 0.6); } return; }
    if (a.kind === 'summon') { ring(cam.x + FLATF[0] * 0.8, 0.03, cam.z + FLATF[2] * 0.8, 0.1, 1.4, 0.8, col, 0.12); const e = eff('sigil', 1.1, col); e.style = 'floor'; e.x = cam.x + FLATF[0] * 1.1; e.z = cam.z + FLATF[2] * 1.1; e.s0 = 0.8; for (let i = 0; i < count(16); i++) { const p = part(e.x + rnd(-0.5, 0.5), 0.02, e.z + rnd(-0.5, 0.5), col, rnd(0.6, 1.1), 0.026); p.vy = rnd(0.6, 1.4); p.s1 = 0; } return; }
    if (a.kind === 'heal') { swirl(id === 'lastrites' ? '#ffe9b0' : '#8fe09a', 34, 1); kickFlash(col, 0.12); return; }
    swirl(col, 40, 1.2); ring(cam.x, 0.04, cam.z, 0.2, 1.5, 0.5, col, 0.14); if (id === 'warcry' || id === 'bloodrage') { kickShake(0.4); fovKick = reduced ? 0 : 0.08; }
  }
  const findProp = p => p && typeof p === 'object' ? p : cur && cur.map && (cur.map.props || []).find(q => q.id === p) || null;
  function ahead(d) { return [cam.x + FLATF[0] * d, cam.z + FLATF[2] * d]; }
  function hook() {
    if (hooked) return; hooked = true; const on = (e, f) => MD.bus.on(e, d => { if (inRun()) f(d || {}); });
    MD.bus.on('hit', onHit); MD.bus.on('cast', onCast);
    on('kill', d => { const v = d.e && vis.get(d.e.uid); if (v) killVis(v); });
    on('encounter', d => { for (const u of d.uids || []) { const v = vis.get(u); if (v) { v.pop = 1; v.active = true; } } if (cur.turned) return; if (d.boss) { kickShake(0.9); fovKick = reduced ? 0 : -0.07; const v = vis.get((d.uids || [])[0]); if (v) { ring(v.x, 0.04, v.z, 0.3, 4, 1.1, look.torch, 0.08); flash(v.x, 1, v.z, look.torch, 6, 7, 1.1); for (let i = 0; i < count(18); i++) { const a = random() * TAU, p = part(v.x + cos(a) * 0.4, 0.05, v.z + sin(a) * 0.4, '#8a7a74', rnd(0.8, 1.4), 0.1); p.shape = SH.smoke; p.add = 0; p.a = 0.5; p.lit = true; p.vx = cos(a) * 1.4; p.vz = sin(a) * 1.4; p.drag = 2; p.s1 = 0.3; } } } else kickShake(0.12); });
    on('ailment', d => { const v = vis.get(d.uid); if (!v) { return; } const p = spot(v), c = { burn: '#ff8a3c', poison: '#9ae04a', chill: '#b8e4ff', shock: '#ffe85a', bleed: '#d8303c', stun: '#ffe2a0' }[d.id]; if (c) burst(p[0], p[1], p[2], c, 6, 1.1, 0.02, 0.5, { boost: 1.3 }); });
    let healT = -9; on('heal', d => { const f = (d.amt || 0) / (cur.hero.maxHp || 1); if (f < 0.03 || time - healT < 0.35) return; healT = time; const n = count(6 + f * 40); for (let i = 0; i < n; i++) { const a = random() * TAU, r = rnd(0.4, 0.7), p = part(cam.x + cos(a) * r, rnd(0.1, 0.5), cam.z + sin(a) * r, i % 3 ? '#7fe08a' : '#e0ffd8', rnd(0.5, 0.9), rnd(0.008, 0.018)); p.vy = rnd(0.3, 0.7); p.s1 = 0; } });
    /* squares run out over the floor, two columns of them climb at the sides, and arrows go up past the eyes */
    on('pit', d => { const v = vis.get(d.uid); if (!v) return; v.dug = true; soil(v.x, v.z, 14); ring(v.x, 0.03, v.z, 0.1, max(0.6, v.w * 1.2), 0.5, '#c08a5a', 0.2); kickShake(0.35); });
    on('together', () => { for (const s of spirits) if (s.on) s.dart = 1; ring(cam.x, 0.04, cam.z, 0.4, 2.4, 0.5, '#63d3b4', 0.16); });
    on('levelup', () => {
      if (land.fall > 0) return;                           // not now
      let far = 1.7; while (far > 0.8 && level && !level.open(floor(cam.x + FLATF[0] * (far + 0.15)), floor(cam.z + FLATF[2] * (far + 0.15)))) far -= 0.15;      // not inside the wall he is looking at
      const q = ahead(far), at = (o, s) => [q[0] + FLATF[0] * o + FLATR[0] * s, q[1] + FLATF[2] * o + FLATR[2] * s];
      ring(cam.x, 0.03, cam.z, 0.2, 2.7, 0.85, '#ffb84a', 0.16); ring(cam.x, 0.035, cam.z, 0.1, 2.2, 0.85, '#fff0c0', 0.08).delay = 0.16;
      for (const s of [-1, 1]) { const p = at(0.2, s * 1.05), f = eff('col', 1.15, '#ffc24a'); f.x = p[0]; f.y = 0; f.z = p[1]; f.s0 = 0.17; f.s1 = 1.25; f.delay = 0.1; f.r *= 0.6; f.g *= 0.6; f.b *= 0.6; }
      const n = reduced ? 3 : 9; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, p = at(rnd(-0.3, 0.3), u * 0.95 + rnd(-0.05, 0.05)), a = part(p[0], rnd(0, 0.16), p[1], i & 1 ? '#ffd24a' : '#ffa63a', rnd(0.95, 1.2), (i & 1 ? 0.1 : 0.15) * (1.15 - abs(u) * 0.3)); a.shape = SH.arrow; a.vy = rnd(0.85, 1.25); a.drag = 0.5; a.add = 0; a.delay = ((i * 4) % 9) * 0.055; }
      for (let i = 0; i < count(30); i++) { const p = at(rnd(-0.6, 0.5), rnd(-1.1, 1.1)), c = part(p[0], 0.03, p[1], ['#fff0c0', '#ffd24a', '#ff9a3a'][i % 3], rnd(0.6, 1.1), [0.016, 0.024, 0.034][i % 3]); c.vy = rnd(1.1, 2.3); c.grav = 2.6; c.delay = rnd(0, 0.25); boost(c, 1.5); }
      flash(q[0], 0.7, q[1], '#ffd070', 2.4, 4, 0.7);
    });
    on('chest', d => { const p = findProp(d.prop), q = p ? [p.x, p.y] : ahead(0.9); if (p) propAnim.set(p.id, time); treasure(q[0], q[1], '#ffd060'); });
    on('secret', d => { const p = findProp(d.prop), q = p ? [p.x, p.y] : ahead(0.8); if (p) propAnim.set(p.id, time); treasure(q[0], q[1], '#63d3b4'); });
    on('shrine', d => { const p = findProp(d.prop), q = p ? [p.x, p.y] : ahead(0.9); if (p) propAnim.set(p.id, time); const e = eff('col', 1.4, '#63d3b4'); e.x = q[0]; e.y = 0; e.z = q[1]; e.s0 = 0.5; e.s1 = 2; e.style = 'behind'; ring(q[0], 0.04, q[1], 0.1, 1.8, 0.9, '#63d3b4', 0.12); flash(q[0], 0.8, q[1], '#63d3b4', 3, 5, 1.1); swirl('#8ff0d4', 34, 1.1); });
    on('trap', d => { let p = findProp(d.prop); if (!p && cur.map.props) for (const t of cur.map.props) if (t.type === 'trapspikes' && hypot(t.x - cam.x, t.y - cam.z) < 1) p = t; const q = p ? [p.x, p.y] : ahead(0.6); if (p) propAnim.set(p.id, time); if (d.dodged) { dodgeLean = reduced ? 0 : 1; } else { wound(0.8, d.type || 'phys'); kickShake(0.8); recoil = 1; } const own = p && p.look, hue = own && d.type && d.type !== 'phys' ? DTYPE[d.type] || '#d8d0d4' : '#d8d0d4'; burst(q[0], 0.1, q[1], hue, 14, 1.8, 0.012, 0.35, { stretch: 5, boost: 1.4, up: 1 }); burst(q[0], 0.03, q[1], '#8a7a6c', 10, 1.4, 0.026, 0.7, { grav: 6, solid: true, up: 1 }); if (own) { if (d.type === 'fire' || d.type === 'frost') for (let i = 0; i < count(6); i++) { const s = part(q[0] + rnd(-0.1, 0.1), 0.1, q[1] + rnd(-0.1, 0.1), '#e8ecec', rnd(0.5, 0.9), 0.06); s.shape = SH.smoke; s.add = 0; s.a = 0.4; s.s1 = 0.24; s.vy = rnd(0.6, 1.3); s.lit = true; } } else for (let i = 0; i < 7; i++) { const o = (i - 3) * 0.1, e = eff('beam', 0.35, '#d8d0dc'); e.x = q[0] + FLATR[0] * o; e.y = 0; e.z = q[1] + FLATR[2] * o; e.x1 = e.x; e.y1 = 0.34 + (i & 1) * 0.08; e.z1 = e.z; e.s0 = 0.018; } });
    /* he has seen to it: the thing gives, the dust flies, and the candle beside it goes out with a thread of smoke */
    on('errand', d => { if (d.what !== 'stop') return; let p = null, b = 2.5; for (const q of cur.map.props || []) { const r = q.type === 'errand' ? hypot(q.x - cam.x, q.y - cam.z) : 9; if (r < b) { b = r; p = q; } } if (!p) return; propAnim.set(p.id, time); burst(p.x, 0.05, p.y, '#8a7a6c', 12, 0.9, 0.024, 0.7, { grav: 4, solid: true, up: 1 }); for (let i = 0; i < count(4); i++) { const s = part(p.x + FLATR[0] * 0.2, 0.18 + i * 0.03, p.y + FLATR[2] * 0.2, '#9a8c88', rnd(0.8, 1.4), 0.03); s.shape = SH.smoke; s.add = 0; s.a = 0.4; s.s1 = 0.12; s.vy = rnd(0.2, 0.35); s.lit = true; } });
    on('step', () => { if (wx && wx.id === 'dust' && !reduced) crumbs = min(12, crumbs + 5); });
    on('marrow', d => { if (d.x != null && (d.amt || 0) > 0 && !d.quiet) marrowMotes(d.x, d.y, 3, 0.35); });
    on('gold', () => { });
    hookLand(on);
    if (EN) EN.bind({ SH, FLATF, FLATR, part, burst, count, shake: kickShake });
    if (TV) { TV.bind({ SH, vis, part, burst, ring, count, times, rnd, boost, lin, putLight, flicker, swing, wound }); on('trade', d => TV.act(d)); }
    if (AT.bind) AT.bind({ on, SH, cam, fx, near, decals, vis, part, burst, eff, ring, flash, bolt3, count, boost, lin, putLight, FLATF, FLATR, DTYPE, shake: kickShake, lean: s => { if (!reduced) dodgeLean = s * 0.5; }, fine: () => TIERS[tier].parts, edge: (a, type) => { if (hurt < 0.15) wound(a, type); } });
    on('item', d => { if (d.item && MD.RARITIES[d.item.rarity]) dropLoot(d.item, d.x, d.y); });
    on('boon', () => { swirl('#d78be0', 44, 1.3); ring(cam.x, 0.04, cam.z, 0.2, 1.8, 0.7, '#d78be0', 0.12); });
    on('revive', () => { kickFlash('#fff2d8', 0.6); swirl('#fff0c0', 60, 1.6); ring(cam.x, 0.04, cam.z, 0.2, 4, 0.9, '#fff0c0', 0.1); flash(cam.x, 1, cam.z, '#fff0c0', 8, 8, 1.1); kickShake(0.5); });
    on('undying', () => { kickFlash('#e8dcff', 0.7); ring(cam.x, 0.3, cam.z, 0.2, 3, 0.7, '#c8b0ff', 0.12); kickShake(0.7); });
    on('flask', () => { swirl('#ff6a5a', 26, 1); });
    on('guard', () => { const q = ahead(0.7); burst(q[0], 0.55, q[1], '#8ff0d4', 12, 1.6, 0.018, 0.4, { boost: 1.4 }); });
    on('death', () => { kickShake(1.2); hurt = 0; wound(1, 'phys'); recoil = 1; });
    MD.bus.on('change', () => { weaponKey = null; });
  }
  function treasure(x, z, color) {
    const e = eff('col', 1.3, color); e.x = x; e.y = 0.1; e.z = z; e.s0 = 0.4; e.s1 = 1.6; e.style = 'behind'; flash(x, 0.7, z, color, 3, 4.5, 0.9); ring(x, 0.04, z, 0.1, 1.2, 0.6, color, 0.16);
    for (let i = 0; i < count(26); i++) { const p = part(x + rnd(-0.12, 0.12), 0.3, z + rnd(-0.1, 0.1), i % 4 ? color : '#fff4d0', rnd(0.7, 1.2), rnd(0.014, 0.026)); p.vx = rnd(-0.9, 0.9); p.vz = rnd(-0.9, 0.9); p.vy = rnd(1.4, 2.8); p.grav = 5; p.bounce = true; p.shape = SH.shard; p.vr = rnd(-8, 8); boost(p, 1.5); }
  }

  /* ================================================================== frame pieces */
  function setLights(u) {
    gl.uniform1i(u.uN, nL); gl.uniform4fv(u.uLP, LP); gl.uniform4fv(u.uLC, LC); gl.uniform2fv(u.uLO, LO); gl.uniform3f(u.uEye, cam.x, cam.y, cam.z); gl.uniform3fv(u.uAmbHi, look.hi); gl.uniform3fv(u.uAmbLo, look.lo); gl.uniform3fv(u.uFog, look.fog); gl.uniform1f(u.uFogD, look.fogD);
    gl.uniform1i(u.uVis, 4); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D_ARRAY, visTex || dummyVis);
  }
  function setLook(key) {
    const d = key === CAMP ? { fog: '#1c2438', torch: '#ffa050', ambient: 0.3 } : MD.Textures.look(key), f = K.hex(d.fog).map(v => v / 255), l = max(0.02, f[0] * 0.3 + f[1] * 0.55 + f[2] * 0.15), k = clamp(l, 0.085, 0.16) / l; look.fog = f.map(v => v * v * k * k); look.fogD = key === CAMP ? 0.085 : 0.15;
    look.torch = d.torch; { const c = lin(d.torch), e = min(1.25, sqrt(0.42 / (c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15 + 0.02))); look.torchL = c.map(v => v * e); } const t = look.torchL, a = 0.1 + d.ambient * 0.42; const m = max(t[0], t[1], t[2]), fm = max(f[0], f[1], f[2], 0.01);
    // ambient leans to the biome's haze above and its fire below, never to flat grey
    look.hi = [0, 1, 2].map(i => a * (0.34 + 0.5 * f[i] / fm + 0.2 * t[i] / m)); look.lo = [0, 1, 2].map(i => a * (0.24 + 0.24 * f[i] / fm + 0.34 * t[i] / m)); look.grade = [0, 1, 2].map(i => f[i] / fm); look.emis = key === 3 ? 1.9 : 1.7;
  }
  function drawWorld(m, key) {
    const t = biomeTextures(key), p = P.world; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uVP, false, vp); setLights(p.u); gl.uniform1i(p.u.uCol, 2); gl.uniform1i(p.u.uNor, 3); gl.uniform1f(p.u.uMost, clamp(MOST / max(0.02, t.pale), 1, 40)); gl.uniform1f(p.u.uEmis, look.emis * (1 - land.dark * 0.6) * (0.85 + (reduced ? 0 : 0.15 * sin(time * 2.3) + 0.06 * sin(time * 7.1))));
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t.col); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t.nor); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0);
  }
  function openScene() { const s = target('scene', W, H, true); gl.bindFramebuffer(gl.FRAMEBUFFER, s.fb); gl.viewport(0, 0, W, H); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); const f = look.fog; gl.clearColor(f[0], f[1], f[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
  /* How the dark comes and goes. Two wipes lie ready, one for going dark and one for coming back, and each is used once. They are made while nothing moves: one a
     frame in the black, or a while after the picture is there. If none is ready, or in the blink of a dying eye, or with reduced motion, it is plain dots */
  const wipe = { m: [null, null], tex: [null, null], side: 1, moved: false, since: 0 };
  function wiping(f) {
    if (f <= 0 || f >= 1) {
      const side = f <= 0 ? 0 : 1; if (wipe.moved) wipe.m[wipe.side] = null; wipe.moved = false; if (side !== wipe.side) wipe.since = time; wipe.side = side;
      if (reduced || !MD.Wipes || side === 0 && time - wipe.since < 0.75) return null;
      for (const s of side ? [1, 0] : [0, 1]) { const m = wipe.m[s]; if (m && m.w === W && m.h === H) continue; if (side && !s) break; const n = wipe.m[s] = MD.Wipes.next(W, H, !!s);
        gl.activeTexture(gl.TEXTURE5); if (!wipe.tex[s]) wipe.tex[s] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, wipe.tex[s]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, n.data); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0); break; }
      return null;
    }
    wipe.moved = true; const m = wipe.m[wipe.side]; return reduced || deadT && deadT < DIE.dark || !m || m.w !== W || m.h !== H ? null : m;
  }
  function post(low) {
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(emptyVAO); const bl = TIERS[tier].bloom, bw = max(2, W >> 2), bh = max(2, H >> 2), S = FB.scene;
    if (bl) {
      const a = target('bloomA', bw, bh), b = target('bloomB', bw, bh); gl.viewport(0, 0, bw, bh); gl.activeTexture(gl.TEXTURE0);
      const pass = (p, src, dst, x, y) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb); gl.useProgram(p.p); gl.uniform1i(p.u.uTex, 0); gl.uniform2f(p.u.uStep, x, y); if (p.u.uDec) gl.uniform1f(p.u.uDec, 1); gl.bindTexture(gl.TEXTURE_2D, src.tex); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      pass(P.bright, S, a, 1 / W, 1 / H); pass(P.blur, a, b, 1 / bw, 0); pass(P.blur, b, a, 0, 1 / bh); pass(P.blur, a, b, 1.8 / bw, 0); pass(P.blur, b, a, 0, 1.8 / bh);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); const p = P.post, u = p.u; gl.useProgram(p.p); gl.uniform1i(u.uTex, 0); gl.uniform1i(u.uBloom, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, bl ? FB.bloomA.tex : null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.tex);
    gl.uniform2f(u.uLow, W, H); gl.uniform1f(u.uK, PXK); gl.uniform1f(u.uDec, 1); gl.uniform1f(u.uBloomK, bl ? 0.85 : 0); gl.uniform1f(u.uExpo, expo); gl.uniform1f(u.uHurt, hurt); gl.uniform4fv(u.uEdge, edge.c); gl.uniform1f(u.uLow2, low); gl.uniform1f(u.uFade, clamp(fade, 0, 1)); { const w = wiping(clamp(fade, 0, 1)); gl.uniform1i(u.uWipe, 5); gl.uniform1f(u.uWiped, w ? 1 : 0); if (w) { const r = w.rim; gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, wipe.tex[wipe.side]); gl.activeTexture(gl.TEXTURE0); gl.uniform4f(u.uRim, r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0, r ? r[3] : 0); } } gl.uniform1f(u.uT, time % 512); gl.uniform1f(u.uGrey, grey); gl.uniform3fv(u.uFadeC, fadeRGB); gl.uniform3fv(u.uFlashC, flashC); gl.uniform1f(u.uFlashA, flashA); gl.uniform3fv(u.uGrade, look.grade); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  /* Slow means slower than was asked for. dt is the whole time since the last picture. Below 20 a second nobody is looking, so nothing is measured.
     At 60 the lines are where they always were (42 and 27); at 30 they are 24 and 20, because more than 30 never come however fast the computer is */
  function autoQuality(dt) {
    if (!autoTier || dt <= 0 || dt > 0.4 || wanted < 20) return; sinceTier += dt; slowT += dt; slowN++; if (slowT < 1.5) return; const fps = slowN / slowT; slowT = slowN = 0; if (sinceTier < 3) return;
    if (fps < min(42, wanted * 0.8) && tier > 1 || fps < min(27, wanted * 0.66) && tier > 0) { if (sinceTier < 15 || raisedAt && raisedAt < wanted) raiseAfter = min(600, raiseAfter * 3); raisedAt = 0; tier--; sinceTier = 0; sizeUp(true); }
    else if (fps > min(54, wanted * 0.9) && tier < 2 && sinceTier > raiseAfter) { tier++; raisedAt = wanted; sinceTier = 0; sizeUp(true); }      // a passing hiccup should not cost picture quality for good; failed attempts wait longer each time
  }

  /* ================================================================== a floor */
  function enterFloor(run) {
    curMap = run.map; curFloor = run.floor; grab(run); dropOldHands(); const key = run.biome | 0; setLook(key); wx = MD.Floors ? MD.Floors.weather(run) : null; if (wx) { MD.Floors.apply(look, wx); const a = hash(run.seed | 0, run.floor, 43) * TAU; wind[0] = cos(a); wind[1] = sin(a); crumbs = 0; for (const m of motes) m.f = 0; } level = buildLevel(run); freeMesh(mesh); mesh = level.g.upload(); level.g = null; meshKey = key; vis.clear(); for (const p of parts) p.on = false; for (const e of effs) e.on = false; propAnim.clear(); drops.length = 0; hush = claimed = 0; for (const s of spirits) s.on = false;
    statics.length = 0; for (const t of run.map.torches || []) addStatic(t.x + t.nx * 0.16, 0.98, t.y + t.ny * 0.16, 4.4, 1.7, look.torch, 0.22);
    for (const p of run.map.props || []) { const L = lightOf(p) || p.light; if (L) addStatic(p.x, L[0], p.y, L[1], L[2], p.type === 'brazier' && key !== 3 ? look.torch : L[3], L[4], p); }
    if (level.exit) { const d = level.stair; addStatic(floor(level.exit.x) + 0.5 + d[0] * 0.2, 0.5, floor(level.exit.y) + 0.5 + d[1] * 0.2, 3, 0.5, '#63d3b4', 0.05); }
    bakeVisibility(level.open); track.n = 0; track.last = -1; hero.init = false; stairsT = 0; fade = 1; fadeTarget = 0; fadeRate = 1.5 / ease5(); if ((run.floor > (run.depthStart || 1) || walk.run === run) && !reduced) fovKick = 0.14 * ease5(); walk.run = null; fadeRGB[0] = 0.02; fadeRGB[1] = 0.008; fadeRGB[2] = 0.02;
    clearLand(run); if (AT.clear) AT.clear(); if (TV) TV.forget(); dropOldCreatures(run); queueWarm(run);
  }
  /* creature textures of biomes left behind go back to the GPU; their paintings stay cached, so coming back is cheap */
  function dropOldCreatures(run) { const need = new Set(run.enemies.map(e => e.id)); if (run.raised) need.add(run.raised.id); for (const [k, s] of sprites) { const id = k.replace(/(idle0|idle1|attack|refuse|act|dark)$/, ''), d = id !== k && MD.DATA.enemies && MD.DATA.enemies[id]; if (d && d.biome !== meshKey && !need.has(id)) { gl.deleteTexture(s.tex); if (s.glow) gl.deleteTexture(s.glow); sprites.delete(k); } } }
  /* what this floor needs, nearest first; the fade holds until the essentials are painted */
  function queueWarm(run) {
    warm.length = 0; const seen = {}, add = (k, fn) => { if (!seen[k] && !sprites.has(k)) { seen[k] = 1; warm.push(fn); } }, H = run.hero, near = (a, b) => hypot(a.x - H.x, a.y - H.y) - hypot(b.x - H.x, b.y - H.y);
    for (let f = 0; f < frames('torch'); f++) add('p/torch/' + f + look.torch, () => propSprite('torch', f, look.torch)); for (const f of ['hold', 'swing']) add(weapon.key + f, () => weaponSprite(f)); for (let f = 0; f < 4; f++) add(weapon.lamp.key + f, () => lanternSprite(f)); if (weapon.off) add(weapon.off.key, offSprite);
    const own = run.deep && run.deep.landing; if (own) for (const id of own.last ? [own.who, 'you_before'] : [own.who]) { const d = MD.Sprites.info(id); for (const f of ['idle0', 'attack', 'idle1'].concat(d && d.frames ? ['refuse', 'act', 'dark', 'darkattack'].filter(q => d.frames[q]) : [])) add(id + f, () => enemySprite(id, f, 'undead')); } if (own && own.last) for (const k of ['hand0', 'hand1']) add('o/' + k, () => ownSprite(k)); if (run.place === 'luggage') add('o/label', () => ownSprite('label'));
    const es = run.enemies.slice().sort(near), ps = (run.map.props || []).slice().sort(near); const is = e => e.looks || e.id; for (const e of es.slice(0, 5)) add(is(e) + 'idle0', () => enemySprite(is(e), 'idle0', e.family)); const prop = p => { if (p.type === 'stairs') return; const id = propId(p), vn = variants(id), full = vn > 1 ? id + (floor(hash(p.x * 8, p.y * 8, 11) * vn) || '') : id, fire = id === 'brazier' ? (meshKey === 3 ? '#ff8a3a' : look.torch) : null; for (let f = 0; f < frames(full); f++) add('p/' + full + '/' + f + (fire || ''), () => propSprite(full, f, fire)); };
    for (const p of ps.slice(0, 14)) prop(p); warmHold = warm.length; for (const p of ps) if (p.look) { const T = MD.Things, l = T && T.after && T.after(p) || p.look + '_out'; if (MD.Props && MD.Props.has(l)) add('p/' + l + '/0', () => propSprite(l, 0, null)); } for (const e of es) if (e.wears) add('p/' + e.wears + '/0', () => propSprite(e.wears, 0, null)); for (const e of es) for (const f of ['idle0', 'attack', 'idle1']) add(is(e) + f, () => enemySprite(is(e), f, e.family)); for (const p of ps) { prop(p); if (p.type === 'errand' && !p.done) prop(Object.assign({}, p, { done: true })); } for (const id of ['chestopen', 'shrineused']) add('p/' + id + '/0', () => propSprite(id, 0, null)); warmDone = 0; warmT = 0;
    // near the bottom of a biome, paint the next one's creatures early (canvas only) so its first fight is smooth
    if ((run.floor - 1) % 10 >= 7) for (const id of MD.Sprites.ids()) { const d = MD.DATA.enemies && MD.DATA.enemies[id]; if (d && d.biome === (MD.biomeFor ? MD.biomeFor(run.floor + 10, run.seed) : (meshKey + 1) % 8)) for (const f of ['idle0', 'attack', 'idle1']) warm.push(() => { MD.Sprites.get(id, f); }); }
  }
  let warmHold = 0, warmDone = 0, warmT = 0, warmGap = 0;
  function runWarm(dt) {
    const holding = warmDone < min(warmHold, warm.length) && warmT < 1.2; warmT += dt; paintLeft = holding ? 26 : 7; warmGap -= dt;
    if (holding) while (warmDone < warm.length && paintLeft > 0) warm[warmDone++](); else if (warmGap <= 0 && warmDone < warm.length) { warm[warmDone++](); warmGap = 0.08; }      // one painting at a time, well apart, so no two slow frames touch
    if (warmDone >= warm.length) { warm.length = 0; warmDone = 0; warmHold = 0; }
    if (holding) fade = 1; else paintLeft = max(paintLeft, 1);
  }
  /* A new area is spread over several frames, all of them black: its walls sheet by sheet, unless they are there already, then the floor itself, then the
     creatures nearest to him. Nothing here holds the page for long, and with nobody watching none of it happens at all */
  function wallsReady(run) { const key = run.biome | 0, t0 = performance.now(); if (biomeTex.has(key) || MD.Textures.prepare(key)) { if (performance.now() - t0 < 2) return true; } else while (performance.now() - t0 < (wanted < 45 ? 22 : 12) && !MD.Textures.prepare(key)); return false; }
  function darkFrame() { fade = 1; fadeRGB[0] = 0.02; fadeRGB[1] = 0.008; fadeRGB[2] = 0.02; openScene(); post(0); }
  /* on the last three floors of an area the walls of the next one are painted, one sheet at a time and well apart */
  let aheadT = 0;
  function sheet(key) { const t0 = performance.now(); MD.Textures.prepare(key); if (performance.now() - t0 > 1) paintLeft = 0; }      // a sheet and a creature never share a frame
  function paintAhead(run, dt) {
    const k = (run.floor - 1) % 10; aheadT -= dt; if (k < 7 || aheadT > 0 || warm.length && run.state !== 'stairs') return; aheadT = 0.3;
    sheet(MD.biomeFor ? MD.biomeFor(run.floor - k + 10, run.seed) : (meshKey + 1) % 8);
  }
  function lightHands() {
    vmLight[0] = vmLight[1] = vmLight[2] = 0; for (let i = 0; i < nL; i++) { const k = i * 4, d2 = (LP[k] - cam.x) ** 2 + (LP[k + 2] - cam.z) ** 2, r2 = LP[k + 3] ** 2, a = max(0, 1 - d2 / r2), q = a * a / (0.75 + d2) * (i ? 0.7 : 0.62); vmLight[0] += LC[k] * q; vmLight[1] += LC[k + 1] * q; vmLight[2] += LC[k + 2] * q; } for (let i = 0; i < 3; i++) vmLight[i] = min(1.5, vmLight[i] * 0.55 + look.hi[i] * 1.5);
  }
  function draw(run, dt) {
    if (!gl || lost || !ready) return; if (!run) return idle(dt); if (!canvas.width || !cssW || !cssH) return;
    autoQuality(dt || 0); dt = clamp(dt || 0, 0, LONGEST); time += dt; prefs(); if (cur !== run) setRun(run); if (run.map !== curMap || run.floor !== curFloor || !mesh) { if (wallsReady(run)) enterFloor(run); return darkFrame(); } if (!weaponKey) grab(run);
    runWarm(dt); paintAhead(run, dt);
    decay(dt); followHero(run, dt); stepLand(run, dt); cameraFor(run, dt); const cy = cos(cam.yaw), sy = sin(cam.yaw); FLATR[0] = -sy; FLATR[2] = cy; FLATF[0] = cy; FLATF[2] = sy; updateEnemies(run, dt);
    const h = run.hero, ratio = clamp(h.hp / (h.maxHp || 1), 0, 1), low = run.state === 'dead' ? 0.5 : ratio < 0.35 ? (1 - ratio / 0.35) * (0.45 + (reduced ? 0.1 : 0.3 * Math.pow(abs(sin(time * 3.4)), 3))) + 0.12 : 0; grey += ((run.state === 'dead' ? 0.8 : 0) - grey) * min(1, dt * (run.state === 'dead' ? 0.7 : 1.6));
    if (run.state === 'dead') { fadeTarget = deadT > DIE.dark ? 1 : 0; fade = max(fade, 0.72 * (1 - abs(deadT - DIE.blink) / 0.2)); fadeRGB[0] = 0.09; fadeRGB[1] = 0.014; fadeRGB[2] = 0.026; } else if (run.state === 'left') fadeTarget = leftT * (land.quiet ? hurry() : 1) > (run.won ? 0.9 : run.turned ? 0.75 : 0.5) ? 1 : 0; else if (run.state === 'stairs') fadeTarget = stairsT * max(1, track.rate) > (down && down.near ? STAIRS * 0.66 : 0.6) ? 1 : 0; else fadeTarget = 0;
    // lights: slot 0 is the hero's lantern
    nL = 0; const lr = run.S && run.S.lightRadius || 1, lf = flicker(3, 0.07), swx = cos(hero.walk * PI / 0.72) * 0.07 * (hero.speed > 15 ? gait() : reduced ? 0 : 1), die = run.state === 'dead' ? lerp(lerp(1, 0.6, ease((deadT - DIE.tip) / 0.6)), 0.1, ease((deadT - DIE.tip - 0.6) / 1.5)) * (deadT > DIE.tip && !reduced ? 0.8 + 0.2 * sin(time * 23) * sin(time * 7.7) : 1) : 1, lp = 2.5 * lf * die * (MD.Passing && MD.Passing.dim && !reduced ? MD.Passing.dim : 1) * Math.pow(lr, 0.35) * (1 - hush * 0.5) * land.lamp * (1 - land.k * 0.2) * (1 - land.blink * 0.5);
    putLight(cam.x - cam.r[0] * (0.3 + swx) + cam.f[0] * 0.18, max(0.1, cam.y - 0.16 + abs(swx) * 0.3), cam.z - cam.r[2] * (0.3 + swx) + cam.f[2] * 0.18, 5.6 * Math.pow(lr, 0.7), lp, lp * 0.72, lp * 0.42, -1, 0, 0);
    if (level.well && hypot(level.well.x - cam.x, level.well.z - cam.z) < 8) { const f = 0.9 + 0.1 * sin(time * 1.4), q = level.well.lamp; putLight(q[0], -0.12, q[1], 2.3, 0.45 * f, 2 * f, 1.55 * f, -1, 0, 0); }      // gravelight from the foot of the steps
    const reach = 11; for (const s of statics) { const d = hypot(s.x - cam.x, s.z - cam.z); if (d > reach || (s.prop && (s.prop.state === 'hidden' || lightOf(s.prop) !== s.look))) continue; const f = s.int * flicker(s.seed, s.flick) * min(1, (reach - d) / 2.5) * (1 - hush * 0.7) * (land.dim ? stillLit(s.prop ? s.prop.type : 'torch', s.x, s.z) : 1); putLight(s.x, s.y, s.z, s.rad, s.cr * f * 2, s.cg * f * 2, s.cb * f * 2, s.layer, s.ox, s.oz); }
    // everything that emits this frame is simulated first so its lights reach the walls
    nItems = 0; for (const v of vis.values()) { if (v.inside) continue; queue(0, v, v.x, v.z); if (v.pit > 0) grave(v); shadowBlob(v.x + v.kx, v.z + v.kz, v.w * (v.posed > 0.5 && v.poseOf === 'lying' ? 0.7 : 0.46) * (v.dead >= 0 ? max(0, 1 - v.dead * 1.4) : 1), 0.62); if (v.dead >= 0 && v.end) EN.puddle(v, v.dead / (v.boss ? 1.7 : 0.85), decals, v.x + v.kx, v.z + v.kz, vmLight); }
    if (MD.SnailArt) MD.SnailArt.trail(run, decals, cam, look.fogD, SH.px); if (land.l) lightLand(run, dt); if (AT.frame) AT.frame(run, dt, time, W, H, reduced, track.rate);
    for (const p of run.map.props || []) { if (p.state === 'hidden' || p.type === 'stairs' || p.trade && TV && !TV.up(p, run.time, time)) continue; const d = hypot(p.x - cam.x, p.y - cam.z); if (p.trade && TV) TV.live(p, dt, d); if (d < 14 && (d > 0.28 || FLAT_ON_WALL[p.type])) { queue(1, p, p.x, p.y); if (!FLAT_ON_WALL[p.type] && p.type !== 'trapspikes') shadowBlob(p.x, p.y, 0.3, 0.5); } }
    for (const t of run.map.torches || []) queue(2, t, t.x, t.y); if (MD.Passing && MD.Passing.watch) for (const q of MD.Passing.watch(run, dt, hero.speed)) { queue(6, q, q.x, q.z); if (q.light) { const c = lin(q.light[2]), k = q.light[1] * flicker(1.7, 0.12) * 2; putLight(q.x, q.y + 0.2, q.z, q.light[0], c[0] * k, c[1] * k, c[2] * k, -1, 0, 0); } else if (q.y < 0.3 && q.y >= 0) shadowBlob(q.x, q.z, 0.16, 0.4); } if (run.state !== 'dead') drawSpirits(run, dt, true); updateEffects(dt); updateLoot(run, dt); lightHands();
    updateParts(dt); { const A = (MD.DATA.biomes[meshKey] || {}).air || AIR[meshKey] || AIR[0], q = wx ? share(A) : null; drawAir(A, dt, WALL, q ? q.own : null); if (q && q.wx) drawWeather(q.own, q.own + q.wx, reduced ? 0 : dt, WALL); } if (level.exit && level.well) stairGlow(dt);
    openScene(); drawWorld(mesh, meshKey); decals.flush(vp, false); sortItems(); beginSprites(vp); for (let i = 0; i < nItems; i++) { const it = items[i]; if (it.kind === 0) drawEnemy(it.o, dt); else if (it.kind === 1) drawProp(it.o); else if (it.kind === 2) drawTorch(it.o); else if (it.kind === 4) drawLoot(it.o); else if (it.kind === 5) drawGraveHand(it.o); else if (it.kind === 6) drawPassing(it.o); else if (it.kind === 7) drawGy(it.o); else drawSpirit(it.o); }
    gl.disable(gl.DEPTH_TEST); for (const d of drops) if (d.take && !(MD.FindView && MD.FindView.took(d.it))) drawLoot(d); gl.enable(gl.DEPTH_TEST);
    fx.flush(vp, true); if (AT.marks && AT.marks(dt)) { gl.disable(gl.DEPTH_TEST); near.flush(orthoM, false); gl.enable(gl.DEPTH_TEST); } drawHands(run, dt); screen.flush(orthoM, false); expo = 1.12; post(low);
  }
  /* a cold breath of gravelight rolls out of the exit, so it can be found from across the room */
  function stairGlow(dt) { const e = level.exit, d = level.stair, x = floor(e.x) + 0.5 + d[0] * 0.3, z = floor(e.y) + 0.5 + d[1] * 0.3; if (hypot(x - cam.x, z - cam.z) > 9) return; const c = lin('#63d3b4'); const far = clamp((hypot(x - cam.x, z - cam.z) - 0.7) / 1.2, 0, 1); fx.bill(x, 0.3, z, 0.7, 0.5, 0, c[0], c[1], c[2], (0.1 + 0.02 * sin(time * 1.4)) * far, SH.soft, 0, 1);      // glows are for seeing it from a distance: up close they only blind
    for (const [i, q] of level.well.lamps.entries()) { const h = 0.1 * flicker(i * 5 + 2, 0.2); if ((q[0] - cam.x) * cam.f[0] + (q[1] - cam.z) * cam.f[2] < 0.25) continue; fx.quad(q[0], 0.455 + h, q[1], FLATR[0] * 0.075, 0, FLATR[2] * 0.075, 0, h, 0, 0.22, 0.95, 0.72, 1, SH.flame, i * 0.4, 0.5); fx.bill(q[0], 0.55, q[1], 0.26, 0.26, 0, c[0], c[1], c[2], 0.22 * far, SH.soft, 0, 1); } if (random() < dt * 8) { const p = part(x + rnd(-0.4, 0.4), 0.02, z + rnd(-0.4, 0.4), '#8ff0d4', rnd(1, 2), 0.013); p.vy = rnd(0.2, 0.5); p.vx = -d[0] * 0.2; p.vz = -d[1] * 0.2; p.wob = 0.1; p.s1 = 0; } }

  /* ================================================================== the camp: a graveyard, a fire and a hole */
  const camp = { t: 0, props: [], fire: [1.12, 1.22], post: [-1.8, -0.2], key: '', ghost: 0, warm: 0, runs: -1, graves: 0 }, CAMPE = { T: 0, dt: 0, k: -1, R: FLATR, F: FLATF, cam, hill: (x, z) => hill(x, z) };
  /* gentle ground: flat around the pit and the fire, a heap of spoil beside the hole */
  const PIT = { x0: -1.15, x1: 0.75, z0: -0.75, z1: 0.5 }, DOOR = { z0: -0.5, z1: 0.25, foot: -1.46, top: -0.4, deep: 5 };
  function hill(x, z) { const d = hypot(x * 0.8, z - 0.3), k = ease((d - 1.9) / 3), n = sin(x * 1.3 + 1) * cos(z * 1.1) * 0.13 + sin(x * 0.5 - z * 0.7) * 0.16 + max(0, -z - 2) * 0.09, m = 0.42 * exp(-((x - 1.55) ** 2 * 3.2 + (z + 0.75) ** 2 * 4)); return n * k + m; }
  function buildCamp() {
    const g = new Geo(), L = MD.Textures.LAYER, P0 = PIT, st = 0.25;
    for (let z = -9; z < 6; z += st) for (let x = -8; x < 8; x += st) {
      const inP = x + st > P0.x0 && x < P0.x1 && z + st > P0.z0 && z < P0.z1; let x0 = x, x1 = x + st, z0 = z, z1 = z + st;
      if (inP) { if (x0 >= P0.x0 && x1 <= P0.x1 && z0 >= P0.z0 && z1 <= P0.z1) continue; const cx = x0 < P0.x0 ? 0 : x1 > P0.x1 ? 1 : -1; if (cx === 0) x1 = P0.x0; else if (cx === 1) x0 = P0.x1; else if (z0 < P0.z0) z1 = P0.z0; else z0 = P0.z1; }
      const near = Math.hypot(max(P0.x0 - x, 0, x - P0.x1), max(P0.z0 - z, 0, z - P0.z1)), spoil = hill(x + st / 2, z + st / 2) > 0.13 && hypot(x - 1.5, z + 0.75) < 1, bare = near < 0.24 + hash(x * 8, z * 8, 2) * 0.3 || spoil || hypot(x - camp.fire[0], z - camp.fire[1]) < 0.5 + hash(x * 4, z * 4, 5) * 0.2, layer = bare ? L.floor2 : L.floor;
      const q = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(p => { const y = hill(p[0], p[1]), e = 0.05, nx = hill(p[0] - e, p[1]) - hill(p[0] + e, p[1]), nz = hill(p[0], p[1] - e) - hill(p[0], p[1] + e), il = 1 / hypot(nx, 0.1, nz); return g.vert(p[0], y, p[1], p[0], p[1], layer, nx * il, 0.1 * il, nz * il, 1); }); g.i.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
    // the hole: stone lining, steps going down to the right, a doorway at the foot of them, a kerb round the rim
    const bot = -1.7, w = P0.x1 - P0.x0, d = P0.z1 - P0.z0, n = 8;
    const face = (ox, oz, tx, tz, len) => { for (let k = 0; k < 4; k++) { const y1 = -k * 0.42, y0 = y1 - 0.45; g.wall(ox, oz, tx, tz, len, y0, y1, k ? 1 : 0, 0, -y1, -y0, 0.9 - k * 0.12, 0.9 - k * 0.12, 0.8, 1); } };
    face(P0.x0, P0.z0, 1, 0, w); face(P0.x1, P0.z1, -1, 0, w); face(P0.x0, P0.z1, 0, -1, d);
    const d0 = DOOR.z0, d1 = DOOR.z1, dt = DOOR.top, db = DOOR.foot, X1 = P0.x1, deep = DOOR.deep;
    g.wall(X1, P0.z0, 0, 1, d0 - P0.z0, bot, 0, 0, 0, 0, 1.7, 0.75, 0.75, 0.6, 1); g.wall(X1, d1, 0, 1, P0.z1 - d1, bot, 0, 0, d1 - P0.z0, 0, 1.7, 0.75, 0.75, 0.6, 1); g.wall(X1, d0, 0, 1, d1 - d0, dt, 0, 0, d0 - P0.z0, 0, -dt, 0.85, 0.85, 0.7, 1);
    for (const b of [[d0 - 0.1, d0, db, dt], [d1, d1 + 0.1, db, dt], [d0 - 0.15, d1 + 0.15, dt, dt + 0.13]]) g.box(X1 - 0.07, b[0], X1 + 0.02, b[1], b[2], b[3], L.ceil, null, null, 1);
    for (let i = 0; i < 5; i++) { const a = X1 + deep * i / 5, b = X1 + deep * (i + 1) / 5, l = deep / 5, dim = j => 0.8 * Math.pow(0.5, j), p = dim(i), q = dim(i + 1); g.flat(a, d0, b, d1, db, true, L.ceil, p, q, q, p); g.flat(a, d0, b, d1, dt, false, L.ceil, p * 0.7, q * 0.7, q * 0.7, p * 0.7); g.wall(a, d0, 1, 0, l, db, dt, 0, a, -dt, -db, p, q, 0.8, 1); g.wall(b, d1, -1, 0, l, db, dt, 0, a, -dt, -db, q, p, 0.8, 1); }
    g.wall(X1 + deep, d0, 0, 1, d1 - d0, db, dt, 0, 0, -dt, -db, 0, 0, 1, 1);
    for (let k = 0; k < n; k++) { const x0 = P0.x0 + w * k / n, x1 = P0.x0 + w * (k + 1) / n, y = -0.13 - k * 0.19; const ao = 1 - k * 0.09; g.flat(x0, P0.z0, x1, P0.z1, y, true, L.ceil, ao * 0.8, ao, ao, ao * 0.8); g.wall(x1, P0.z1, 0, -1, d, y - 0.19, y, L.ceil, 0, 0, 0.19, 0.9, 0.9, 0.7, 1); }
    for (const b of [[P0.x0 - 0.13, P0.z0 - 0.14, P0.x1 + 0.13, P0.z0 + 0.005], [P0.x0 - 0.13, P0.z1 - 0.005, P0.x1 + 0.13, P0.z1 + 0.14], [P0.x0 - 0.14, P0.z0, P0.x0 + 0.005, P0.z1], [P0.x1 - 0.005, P0.z0, P0.x1 + 0.14, P0.z1]]) g.box(b[0], b[1], b[2], b[3], -0.02, 0.09, L.ceil, null, null, 1);
    campMesh = g.upload(); camp.warm = 0;
  }
  function campProps() {
    let hist = []; try { hist = (MD.Meta && MD.Meta.save && MD.Meta.save.history) || []; } catch (e) { hist = []; } const n = min(12, hist.length), runs = MD.Meta && MD.Meta.save && MD.Meta.save.runs | 0; if (camp.t === 0) camp.runs = runs; const key = n + '/' + camp.runs; if (camp.key === key && camp.props.length) return; const grew = camp.key !== '' && n > camp.graves; camp.key = key; camp.graves = n; camp.props.length = 0;      // what is strewn about is thrown anew for each visit, never while he looks
    const add = (id, own, x, z, o) => camp.props.push(Object.assign({ id, own, x, z, s: 1, roll: 0, d: 0, rise: 1 }, o));
    const spots = [[-0.55, -1.75], [0.55, -1.85], [-1.55, -1.95], [1.5, -2.1], [0, -2.75], [-1.1, -2.9], [1.05, -3], [-2.3, -2.7], [2.3, -2.9], [-0.5, -3.9], [0.7, -4], [-1.8, -4]];
    for (let i = 0; i < n; i++) add('tombstone', false, spots[i][0], spots[i][1], { v: floor(hash(i, 9, 2) * variants('tombstone')) || '', roll: (hash(i, 2, 5) - 0.5) * 0.2, s: 0.92 + hash(i, 3, 5) * 0.3, rise: grew && i === n - 1 ? 0 : 1 });
    if (GY) camp.props.push(...GY.place(1 + camp.runs * 7919, n)); add('tree', true, -2, -5, { s: 0.8 }); add('tree', true, -6.3, -4.3, { s: 0.85, flip: -1 }); for (let i = -4; i < 5; i++) if (i !== 0) add('fence', true, i * 1.58, -5.6 - abs(i) * 0.05, { roll: (hash(i, 1, 1) - 0.5) * 0.06 }); add('spadeground', true, 1.5, -0.62, { roll: -0.1 }); add('post', true, camp.post[0], camp.post[1], {}); add('campfire', false, camp.fire[0], camp.fire[1], {}); add('candles', false, 0.02, -1.2, { s: 0.62, sh: 0.2 });
  }
  /* the way down, seen through the hero's eyes: across the grass, round the lantern post, down the steps and in at the door.
     k runs 0..1. It leaves from wherever the camp's camera is, so nothing jumps when "Run again" is pressed */
  const walk = { run: null, k: 0, foot: 0 }, WAY = [[0, 0, 0], [0.3, -0.95, 1.55], [0.5, -1.5, 0.4], [0.62, -1.2, -0.1], [0.8, 0, -0.125], [1, 1.75, -0.125]];
  function strideTo(run, k, dt, x0, y0, z0, yaw0, pitch0) {
    if (walk.run !== run) { walk.run = run; walk.foot = 0; hero.walk = 0; vm.lower = 1.3; vm.t = 1; vm.last = null; turnV = 0; grab(run); cam.px = x0; cam.pz = z0; cam.py = yaw0; }
    const u = k < 0.12 ? k * k / 0.24 + k * 0.5 : k, at = i => (i <= 0 ? [0, x0, z0] : WAY[min(i, WAY.length - 1)]); let i = 0; while (i < WAY.length - 2 && u > WAY[i + 1][0]) i++;
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), t = clamp((u - b[0]) / (c[0] - b[0]), 0, 1), cr = q => { const m0 = (c[q] - a[q]) / max(0.01, c[0] - a[0]) * (c[0] - b[0]), m1 = (e[q] - b[q]) / max(0.01, e[0] - b[0]) * (c[0] - b[0]), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[q] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[q] + (t3 - t2) * m1; };
    const x = cr(1), z = cr(2), yaw = lerp(yaw0, 0, ease((u - 0.2) / 0.42)), down = clamp((x - PIT.x0 + 0.12) / (PIT.x1 - PIT.x0), 0, 1), ground = u < 0.5 ? hill(x, z) : DOOR.foot * down, moved = hypot(x - cam.px, z - cam.pz); cam.px = x; cam.pz = z;
    hero.walk += moved; if (dt > 0) { hero.speed += (moved / dt - hero.speed) * min(1, dt * 8); turnV += ((yaw - cam.py) / dt - turnV) * min(1, dt * 10); } cam.py = yaw;
    const ph = hero.walk * PI / 0.55, stairs = down > 0 && down < 1 ? 1 : 0, foot = floor(hero.walk / 0.55); if (foot !== walk.foot) { walk.foot = foot; if (MD.Audio) MD.Audio.play('step'); }
    const look = u < 0.45 ? lerp(pitch0, -0.3, ease(u / 0.45)) : u < 0.7 ? lerp(-0.3, -0.5, ease((u - 0.45) / 0.25)) : lerp(-0.5, -0.04, ease((u - 0.7) / 0.18));
    aimCamera(x, lerp(y0, EYE + ground, u < 0.5 ? ease(u / 0.4) : 1) - abs(sin(ph)) * (0.026 + stairs * 0.022) * min(1, u * 6), z, yaw, look + (stairs ? sin(ph * 2) * 0.012 : 0), cos(ph) * 0.007 - clamp(turnV * 0.012, -0.05, 0.05));
    fade = max(fade * (u < 0.5 ? 1 : 0), ease((u - 0.86) / 0.13)); fadeRGB[0] = 0.02; fadeRGB[1] = 0.008; fadeRGB[2] = 0.02;
  }
  /* w: { run, k } while the hero is on the way down */
  function idle(dt, w) {
    if (!gl || lost || !ready || !canvas.width || !cssW || !cssH) return; autoQuality(dt || 0); dt = clamp(dt || 0, 0, LONGEST); time += dt; prefs(); if (cur) setRun(null); if (!campMesh) buildCamp(); if (meshKey !== CAMP) { meshKey = CAMP; setLook(CAMP); level = null; for (const p of parts) p.on = false; for (const e of effs) e.on = false; camp.t = 0; fade = 1; fadeRate = 0.9; fadeRGB[0] = 0.02; fadeRGB[1] = 0.012; fadeRGB[2] = 0.03; if (visTex) { gl.deleteTexture(visTex); visTex = null; } }
    paintLeft = camp.t < 0.4 ? 40 : 10; campProps(); if (w && (aheadT -= dt) <= 0) { aheadT = 0.12; sheet(w.run.biome | 0); }      // the walls he is walking towards
    camp.t += dt; decay(dt); fadeTarget = 0; grey += (0 - grey) * min(1, dt * 2); hurt *= perSec(0.9, dt); const br = reduced ? 0 : 1; combatK = 0;
    const tall = clamp((1.5 - W / H) / 0.7, 0, 1);              // narrow views stand further back
    const eye = [-0.08 + sin(time * 0.11) * 0.1 * br, 0.86 + tall * 0.16 + sin(time * 0.9) * 0.008 * br, 3.1 + tall * 1.1, -PI / 2 + sin(time * 0.13) * 0.035 * br, -0.13 + sin(time * 0.17) * 0.012 * br]; if (w) { fadeRate = 3; strideTo(w.run, w.k, dt, ...eye); } else { walk.run = null; fadeRate = 0.9; aimCamera(...eye, 0); } const cy = cos(cam.yaw), sy = sin(cam.yaw); FLATR[0] = -sy; FLATR[2] = cy; FLATF[0] = cy; FLATF[2] = sy;
    const F = camp.fire, Q = camp.post, ff = flicker(1, 0.22), lf = flicker(5, 0.08); nL = 0;
    putLight(F[0], 0.42, F[1], 5.4, 5.4 * ff, 2.3 * ff, 0.62 * ff, -1, 0, 0); if (GY) { CAMPE.T = reduced ? 0 : time; CAMPE.dt = dt; CAMPE.k = w ? w.k : -1; GY.step(dt, CAMPE); } const Y = GY ? GY.lit : [Q[0] + 0.4, 1.1, Q[1]]; putLight(Y[0] + 0.12, Y[1], Y[2] + 0.14, 4.8, 3.4 * lf, 2.3 * lf, 1.1 * lf, -1, 0, 0); const pg = 0.8 + 0.2 * sin(time * 0.8); const inn = w ? ease((w.k - 0.4) / 0.4) : 0; putLight(0.35 + inn * 1.5, -0.75 - inn * 0.3, -0.13, 3 - inn * 0.9, 0.35 * pg, 2 * pg, 1.4 * pg, -1, 0, 0); if (w) { const lp = 1.5 * lf * ease(w.k / 0.3); putLight(cam.x - cam.r[0] * 0.3 + FLATF[0] * 0.18, cam.y - 0.16, cam.z - cam.r[2] * 0.3 + FLATF[2] * 0.18, 3.4, lp, lp * 0.72, lp * 0.42, -1, 0, 0); } putLight(2.4, 4.4, -4.6, 12, 5.2, 6.1, 7.2, -1, 0, 0); putLight(0.02, 0.4, -1.1, 1.9, 1.5 * lf, 0.85 * lf, 0.34 * lf, -1, 0, 0);
    updateEffects(dt); updateParts(dt);
    openScene(); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); const p = P.sky; gl.useProgram(p.p); gl.bindVertexArray(emptyVAO); gl.uniform3fv(p.u.uR, cam.r); gl.uniform3fv(p.u.uU, cam.u); gl.uniform3fv(p.u.uF, cam.f); gl.uniform2f(p.u.uTan, cam.tx, cam.ty); gl.uniform1f(p.u.uT, reduced ? 7 : time % 2000); gl.uniform1f(p.u.uEnc, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
    drawWorld(campMesh, CAMP); for (const o of camp.props) if (o.id !== 'fence') decals.ground(o.x, hill(o.x, o.z) + 0.02, o.z, o.sh || 0.34, 0, 0, 0, 0.5, SH.blob, 0, 0, (o.sh || 0.34) * 0.6); decals.flush(vp, false);
    beginSprites(vp); nItems = 0; for (const o of camp.props) queue(1, o, o.x, o.z); if (GY) { for (const o of GY.live) if (o.on) queue(1, o, o.x, o.z); while (paintLeft > 0 && camp.warm < GY.all.length) gySprite(...GY.all[camp.warm++]); } sortItems();
    for (let i = 0; i < nItems; i++) { const o = items[i].o; if (o.live) { drawGy(o); continue; } const s = o.gy ? gySprite(o.id, o.wave ? GY.sway(CAMPE.T, o.x, o.z) : o.id === 'jar' ? floor(time * 7 + o.x * 9) % 3 : 0) : o.own ? ownSprite(o.id) : propSprite(o.id + (o.v || ''), o.id === 'campfire' || o.id === 'candles' ? flameFrame(o.id, 0) : 0); if (!s) continue; const h = (s.scale || 0.6) * o.s; if (o.rise < 1) o.rise = min(1, o.rise + dt * 0.45); spReset(); SP.roll = o.roll; SP.flip = o.flip || 1; SP.base = o.wave ? 1.4 : 0.8; SP.fogK = 0.8; drawSprite(s, o.x, hill(o.x, o.z) - 0.02 - (1 - ease(o.rise)) * h, o.z, h * s.w / s.h, h); }
    campAir(dt, ff, lf, w); fx.flush(vp, false); if (w) { lightHands(); drawHands(w.run, dt); screen.flush(orthoM, false); } expo = 1.1; post(0);
  }
  function campAir(dt, ff, lf, w) {
    const F = camp.fire, Q = camp.post, fy = hill(F[0], F[1]); for (let i = 0; i < 4; i++) { const o = [-0.11, 0.1, 0, 0.03][i], hh = [0.2, 0.17, 0.3, 0.13][i]; fx.quad(F[0] + FLATR[0] * o - FLATF[0] * (0.03 + i * 0.01), fy + 0.07 + hh, F[1] + FLATR[2] * o - FLATF[2] * (0.03 + i * 0.01), FLATR[0] * 0.13, 0, FLATR[2] * 0.13, 0, hh * ff, 0, 1, 0.32, 0.05, 1, SH.flame, i * 0.31, 0.6); } fx.bill(F[0], fy + 0.3, F[1] + 0.2, 1, 1, 0, 1, 0.38, 0.1, 0.17 * ff, SH.soft, 0, 1); if (GY) GY.air(fx, SH, CAMPE, lin); const Y = GY ? GY.lit : [Q[0] + 0.2, 1.1, Q[1]]; fx.bill(Y[0] - FLATF[0] * 0.05, Y[1], Y[2] - FLATF[2] * 0.05, 0.62, 0.62, 0, 1, 0.66, 0.3, 0.2 * lf, SH.soft, 0, 1);
    if (random() < dt * 16) { const p = part(F[0] + rnd(-0.12, 0.12), fy + 0.25, F[1], random() < 0.6 ? '#ff9a3c' : '#ffd080', rnd(1, 2.4), rnd(0.007, 0.014)); p.vy = rnd(0.4, 0.9); p.wob = 0.35; p.vx = 0.08; p.s1 = 0; boost(p, 2); } if (random() < dt * 9) { const p = part(rnd(PIT.x0, PIT.x1), -0.4, rnd(PIT.z0, PIT.z1), '#63d3b4', rnd(1.4, 2.8), 0.012); p.vy = rnd(0.25, 0.5); p.wob = 0.12; p.s1 = 0; boost(p, 1.6); }
    // mist: wide soft sheets sliding past each other, thickest behind the pit
    for (let i = 0; i < 12; i++) { const z = 0.9 - i * 0.52, sp = 0.05 + (i % 3) * 0.022, x = ((i * 2.7 + time * sp * (reduced ? 0.2 : 1) * (i & 1 ? 1 : -1)) % 9 + 9) % 9 - 4.5, a = 0.05 + i * 0.012; fx.quad(x, hill(x, z) + 0.14 + (i % 3) * 0.05, z, 1.9, 0, 0, 0, 0.2 + (i % 2) * 0.08, 0, 0.17, 0.23, 0.27, a * 1.6 * min(1, (4.5 - abs(x)) * 0.8), SH.soft, 0, 0.35); }
    const c = lin('#63d3b4'); fx.quad((PIT.x0 + PIT.x1) / 2 - 0.1, 0.32, -0.2, 0.95, 0, 0, 0, 0.5, 0, c[0], c[1], c[2], 0.4 * (w ? 1 - ease((w.k - 0.3) / 0.15) : 1), SH.col, 0.5, 1);      // a flat sheet: gone before it is seen from the side
  }

  /* ================================================================== public surface */
  function prefs() { let r = false, s = 1; try { const p = MD.Meta && MD.Meta.save && MD.Meta.save.prefs; if (p) { r = !!p.reducedMotion; s = p.shake === false ? 0 : typeof p.shake === 'number' ? clamp(p.shake, 0, 1.5) : 1; } } catch (e) { /* no save yet */ } reduced = r || !!(mq && mq.matches); shakePref = reduced ? 0 : s; }
  let mq = null;
  function sizeUp(force) {
    if (!canvas || !gl) return; DPR = clamp(root.devicePixelRatio || 1, 0.5, 4); const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) { cssW = cssH = 0; return; } if (!force && w === cssW && h === cssH && canvas.width === Math.round(w * DPR)) return; cssW = w; cssH = h;
    const cw = Math.round(w * DPR), ch = Math.round(h * DPR); if (canvas.width !== cw) canvas.width = cw; if (canvas.height !== ch) canvas.height = ch; PXK = max(1, Math.round(ch / TIERS[tier].px)); W = max(2, Math.ceil(cw / PXK)); H = max(2, Math.ceil(ch / PXK));
    orthoM.fill(0); orthoM[0] = 2 / W; orthoM[5] = 2 / H; orthoM[10] = -1; orthoM[12] = -1; orthoM[13] = -1; orthoM[15] = 1;
  }
  function setRun(run) { zoom = 1; clearLand(run); cur = run || null; curMap = null; curFloor = -1; vis.clear(); weaponKey = null; vm.last = null; vm.t = 1; vm.lower = run ? 0.9 : 0; vm.off = vm.offT = vm.offRest = vm.offUp = vm.bump = vm.swap = vm.tipT = 0; shake = hurt = flashA = recoil = dodgeLean = 0; track.n = 0; track.last = -1; hero.init = false; deadT = stairsT = leftT = 0; step = stepGoal = stepT = side = sideGoal = 0; if (run) grey = 0; }

  const R = MD.Renderer = {
    /* start on a canvas; false when WebGL2 is missing */
    init(c) {
      canvas = c; mq = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : null;
      try { gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; } if (!gl) return false;
      lost = ready = false; curMap = null; wipe.m = [null, null]; wipe.tex = [null, null];
      c.addEventListener('webglcontextlost', e => { if (c !== canvas) return; e.preventDefault(); lost = true; ready = false; }); c.addEventListener('webglcontextrestored', () => { if (c !== canvas) return; wipe.m = [null, null]; wipe.tex = [null, null]; try { setupGL(); sizeUp(true); curMap = null; lost = false; } catch (e) { ready = false; console.error(e); } });      // curMap: the floor is built again with the next picture, and everything on it
      try { setupGL(); } catch (e) { console.error(e); gl = null; return false; } hook(); if (root.ResizeObserver) new ResizeObserver(() => sizeUp()).observe(c); sizeUp(true); return true;
    },
    /* the card has let go of the picture and it has not come back (js/ui/app.js): a fresh canvas in the place of the old one, and everything made anew on that. False: it will not have it */
    get lost() { return !!gl && (lost || !ready); },
    relight() { if (!canvas) return false; const c = canvas.cloneNode(false); canvas.replaceWith(c); setRun(null); return R.init(c) && !gl.isContextLost(); },
    /* the flat view takes over */
    quit() { setRun(null); ready = false; gl = canvas = null; },
    resize() { sizeUp(true); }, setRun, draw, idle: dt => idle(dt),
    /* the hero going down the hole, k = 0 at the graveside .. 1 in the dark. The floor itself is drawn by draw(), which fades in from there */
    walk(run, k, dt) { idle(dt, { run, k: clamp(k, 0, 1) }); },
    /* one-off effects from the UI: shake, flash, hurt, levelup, boon, marrow, descend */
    kick(kind, d) {
      if (!ready) return; const v = typeof d === 'number' ? d : d && d.power || 0.5;
      if (kind === 'shake') kickShake(v); else if (kind === 'flash') kickFlash(d && d.color || '#fff0d0', v); else if (kind === 'hurt') wound(v, d && d.type); else if (kind === 'fov') fovKick = reduced ? 0 : v * 0.2; else if (kind === 'fade') { fade = 1; } else if (kind === 'marrow') { if (cur) { const q = ahead(1.2); marrowMotes(q[0], q[1], 10, 0.5); } else for (let i = 0; i < count(14); i++) { const p = part(rnd(PIT.x0, PIT.x1), -0.1, rnd(PIT.z0, PIT.z1), i % 3 ? '#f3d9b8' : '#e08a86', rnd(0.9, 1.6), 0.02); p.vy = rnd(0.7, 1.4); p.wob = 0.3; p.shape = SH.shard; p.vr = 4; boost(p, 1.7); } } else if (kind === 'levelup' || kind === 'boon') swirl(d && d.color || '#ffe2a0', 40, 1.3);
    },
    /* world point (map x, map y, height) to CSS pixels inside the canvas, exactly as last drawn */
    project(x, y, z) {
      const X = x - cam.x, Y = z - cam.y, Z = y - cam.z, w = X * cam.f[0] + Y * cam.f[1] + Z * cam.f[2]; if (w < 0.05 || !cssW) return { x: 0, y: 0, visible: false };
      const nx = (X * cam.r[0] + Y * cam.r[1] + Z * cam.r[2]) / (w * cam.tx), ny = (X * cam.u[0] + Y * cam.u[1] + Z * cam.u[2]) / (w * cam.ty), px = (nx * 0.5 + 0.5) * W * PXK / DPR, py = (canvas.height - (ny * 0.5 + 0.5) * H * PXK) / DPR; return { x: px, y: py, visible: px >= 0 && py >= 0 && px <= cssW && py <= cssH };
    },
    /* where an enemy is actually drawn (smoothed, mid-lunge). at: 0 feet .. 1 top of the head. Adds px = css pixels per tile there */
    anchor(uid, at) { const v = vis.get(uid); if (!v) return { x: 0, y: 0, visible: false, px: 0 }; const X = v.dx == null ? v.x : v.dx, Z = v.dz == null ? v.z : v.dz, p = R.project(X, Z, (v.dy || 0) + v.h * (at == null ? 1 : at)), w = (X - cam.x) * cam.f[0] + (Z - cam.z) * cam.f[2]; p.px = w > 0.05 ? cssH / (2 * w * cam.ty) : 0; return p; },
    /* a still or animated portrait on a plain 2D canvas: preview(canvas, enemyId, {t, frame, biome, dim}) */
    preview(c, id, o) {
      o = o || {}; const x = c.getContext('2d'), w = c.width, h = c.height, d = MD.DATA.enemies && MD.DATA.enemies[id], b = o.biome != null ? o.biome : d ? d.biome : 0; x.imageSmoothingEnabled = false; x.clearRect(0, 0, w, h);
      const set = MD.Textures.get(b), ts = Math.round(h * 0.7), fy = Math.round(h * 0.78); for (let i = 0; i * ts < w; i++) { x.drawImage(set.wall[i % 3 === 1 ? 1 : 0], i * ts, fy - ts, ts, ts); x.drawImage(set.floor, i * ts, fy, ts, ts * 0.4); }
      const g = x.createRadialGradient(w / 2, h * 0.55, h * 0.1, w / 2, h * 0.55, max(w, h) * 0.62); g.addColorStop(0, 'rgba(18,8,14,.25)'); g.addColorStop(1, 'rgba(18,8,14,.94)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      const f = o.frame || ((o.t || 0) % 1 > 0.6 ? 'idle1' : 'idle0'), s = MD.Sprites.get(id, f) || fallbackEnemy(id, d && d.family, f), k = min(h * 0.86 / s.h, w * 0.92 / s.w), sy = 1 + sin((o.t || 0) * 2.6) * 0.015, W2 = s.w * k, H2 = s.h * k * sy; x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.ellipse(w / 2, h * 0.93, W2 * 0.4, h * 0.035, 0, 0, 7); x.fill();
      if (o.dim) x.filter = 'brightness(0)'; x.drawImage(s.color, (w - W2) / 2, h * 0.94 - H2, W2, H2); x.filter = 'none'; if (!o.dim) { x.globalCompositeOperation = 'lighter'; x.drawImage(s.glow, (w - W2) / 2, h * 0.94 - H2, W2, H2); x.globalCompositeOperation = 'source-over'; }
    },
    /* 0 low .. 3 high fixes the quality; 'auto' (the default) starts at 2 and steps down when frames run slow */
    quality(n) { if (n == null) return tier; if (n === 'auto') { autoTier = true; tier = 2; } else { autoTier = false; tier = clamp(n | 0, 0, 3); } sinceTier = slowT = slowN = raisedAt = 0; sizeUp(true); return tier; },
    /* app.js says how many pictures a second it means to draw, so that a calm picture is not taken for a slow computer. Without a number: what was last said */
    pace(fps) { if (fps > 0 && fps !== wanted) { wanted = clamp(fps, 1, 240); slowT = slowN = 0; } return wanted; },
    get info() { return { tier, auto: autoTier, pace: wanted, w: W, h: H, scale: PXK, hdr, lights: nL, enemies: vis.size, lost, camera: { x: cam.x, z: cam.z, yaw: cam.yaw, lean: stepGoal, side: sideGoal } }; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
