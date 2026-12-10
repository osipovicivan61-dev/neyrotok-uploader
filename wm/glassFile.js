// Generated from src/utils/glassFile.ts (npx esbuild src/utils/glassFile.ts --bundle --format=esm --platform=node --outfile=discord-bot/glassFile.js). Do not edit by hand: change the .ts and generate again.
// src/utils/glassFile.ts
var GLASS_FPS = 30;
var GLASS_CYCLE = 7.5;
var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
var lerp = (a, b, k) => a + (b - a) * k;
var prog = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
var eIO = (p) => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
var eOut = (p) => 1 - Math.pow(1 - p, 3);
var eIn = (p) => p * p * p;
var spring = (x, k = 7, w = 9) => x <= 0 ? 0 : 1 - Math.exp(-k * x) * Math.cos(w * x);
var SN = 180;
var SHAPES = {
  circle: () => 1,
  cookie9: (a) => 1 + 0.075 * Math.cos(9 * a),
  squircle: (a) => Math.pow(Math.pow(Math.abs(Math.cos(a)), 4.2) + Math.pow(Math.abs(Math.sin(a)), 4.2), -1 / 4.2),
  clover: (a) => 0.6 + 0.4 * Math.pow(Math.abs(Math.cos(2 * a)), 0.55),
  flower: (a) => 0.76 + 0.24 * Math.pow(Math.abs(Math.cos(4 * a)), 0.75),
  sunny: (a) => 1 + 0.085 * Math.cos(8 * a)
};
var ST = {};
for (const [k, f] of Object.entries(SHAPES)) {
  const arr = [];
  let mx = 0;
  for (let i = 0; i < SN; i++) {
    arr.push(f(i / SN * Math.PI * 2));
    mx = Math.max(mx, arr[i]);
  }
  ST[k] = arr.map((v) => v / mx);
}
var SEQ = ["circle", "cookie9", "squircle", "clover", "flower", "sunny", "cookie9"];
var logoPoints = (R, t) => {
  const x = Math.max(0, t - 0.9) / 3;
  const i = Math.floor(x);
  const p = x - i;
  const k = eIO(clamp((p - 0.35) / 0.65, 0, 1));
  const clay = Math.sin(Math.PI * k);
  const A = ST[SEQ[i % SEQ.length]];
  const B = ST[SEQ[(i + 1) % SEQ.length]];
  const rot = t * 0.12;
  const pts = [];
  for (let j = 0; j < SN; j++) {
    const ang = j / SN * Math.PI * 2;
    const dent = 1 + clay * (0.035 * Math.sin(3 * ang + t * 1.7) + 0.02 * Math.sin(5 * ang - t * 2.3));
    const r = R * (1 + 0.025 * clay * Math.sin(t * 3)) * lerp(A[j], B[j], k) * dent;
    pts.push([Math.cos(ang + rot) * r, Math.sin(ang + rot) * r]);
  }
  return pts;
};
var BRAND_FONT = (s) => `800 ${s}px Outfit, 'Plus Jakarta Sans', sans-serif`;
var NICK_FONT = (s) => `700 ${s}px 'JetBrains Mono', monospace`;
var LOGO_FONT = (s) => `700 ${s}px Outfit, 'Plus Jakarta Sans', sans-serif`;
var setSpacing = (c, px) => {
  try {
    c.letterSpacing = `${px}px`;
  } catch {
  }
};
var glassFileLayout = (makeCanvas, nickname, u) => {
  const nick = `@${String(nickname || "neyrotok").replace(/^@+/, "")}`;
  const c = makeCanvas(8, 8).getContext("2d");
  c.font = BRAND_FONT(u);
  setSpacing(c, -0.02 * u);
  const wB = c.measureText("NeyroTok").width;
  setSpacing(c, 0);
  c.font = NICK_FONT(u * 0.5);
  const wN = c.measureText(nick).width;
  const R = u * 0.82;
  const gap = u * 0.32;
  const w = R * 2 + gap + Math.max(wB, wN);
  const h = R * 2;
  const m = u * 0.6;
  const even = (v) => Math.ceil(v / 2) * 2;
  return { u, R, gap, w, h, m, boxW: even(w + m * 2), boxH: even(h + m * 2), nick };
};
var frostState = (lay, tc, t = tc) => {
  const left = GLASS_CYCLE - tc;
  const pop = spring(tc, 7, 9) * (1 - eIn(prog(left, 0.45, 0)));
  const out = eOut(prog(tc, 0.35, 1.2)) * (1 - eIO(prog(left, 0.85, 0.25)));
  const x0 = lay.m;
  const y0 = (lay.boxH - lay.h) / 2;
  const cx = x0 + lay.R;
  const cy = y0 + lay.R + Math.sin(t * 2.1) * lay.R * 0.04;
  const tx = x0 + lay.R * 2 + lay.gap;
  const fromX = cx - lay.R * 0.3;
  const line = (d) => {
    const k = clamp((out - d) / (1 - d), 0, 1);
    return { k, x: lerp(fromX, tx, k), sx: lerp(0.6, 1, k), sy: lerp(0.75, 1, eOut(k)) };
  };
  const liquid = Math.max(1 - prog(tc, 0.9, 1.5), prog(left, 1, 0.2));
  return {
    pop,
    out,
    cx,
    cy,
    y0,
    liquid,
    /** how soft the shapes are (a gaussian, in the layout's pixels) before they are cut at half strength */
    sigma: lay.u / 100 * (2.5 + liquid * 9),
    /** the letters come out of the logo's middle */
    revealX: cx,
    logo: pop > 0.01 ? logoPoints(lay.R * pop, t) : null,
    brand: { ...line(0), base: y0 + lay.h * 0.56 },
    nick: { ...line(0.12), base: y0 + lay.h * 0.93 },
    wordmark: pop > 0.5 ? { scale: pop, alpha: clamp((pop - 0.5) * 3, 0, 1), size: lay.R * 0.52 } : null,
    empty: pop <= 0.01 && out <= 1e-3
  };
};
var pointsToPath = (pts, dx, dy) => {
  let d = "";
  for (let i = 0; i < pts.length; i++) d += `${i ? "L" : "M"}${(pts[i][0] + dx).toFixed(1)} ${(pts[i][1] + dy).toFixed(1)}`;
  return `${d}Z`;
};
var boxesFor = (sigma) => {
  const n = 3;
  const wIdeal = Math.sqrt(12 * sigma * sigma / n + 1);
  let wl = Math.floor(wIdeal);
  if (wl % 2 === 0) wl--;
  const wu = wl + 2;
  const mm = Math.round((12 * sigma * sigma - n * wl * wl - 4 * n * wl - 3 * n) / (-4 * wl - 4));
  const out = [];
  for (let i = 0; i < n; i++) out.push(Math.max(0, Math.round(((i < mm ? wl : wu) - 1) / 2)));
  return out;
};
var boxPass = (src, dst, w, h, r, horizontal) => {
  const len = horizontal ? w : h;
  const lines = horizontal ? h : w;
  const step = horizontal ? 1 : w;
  const inv = 1 / (2 * r + 1);
  for (let l = 0; l < lines; l++) {
    const base = horizontal ? l * w : l;
    let acc = 0;
    for (let i = -r; i <= r; i++) acc += src[base + clamp(i, 0, len - 1) * step];
    for (let i = 0; i < len; i++) {
      dst[base + i * step] = acc * inv;
      acc += src[base + clamp(i + r + 1, 0, len - 1) * step] - src[base + clamp(i - r, 0, len - 1) * step];
    }
  }
};
var gaussBlur = (a, w, h, sigma, tmp) => {
  if (sigma < 0.35) return;
  for (const r of boxesFor(sigma)) {
    if (r < 1) continue;
    boxPass(a, tmp, w, h, r, true);
    boxPass(tmp, a, w, h, r, false);
  }
};
var smooth = (a, b, x) => {
  const k = clamp((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};
var drawFrost = (c, lay, tc, makeCanvas) => {
  const st = frostState(lay, tc);
  const W = lay.boxW;
  const H = lay.boxH;
  c.clearRect(0, 0, W, H);
  if (st.empty) return true;
  const { u } = lay;
  const mc = makeCanvas(W, H);
  const mk = mc.getContext("2d");
  mk.fillStyle = "#000";
  mk.fillRect(0, 0, W, H);
  mk.globalCompositeOperation = "lighter";
  if (st.logo) {
    mk.beginPath();
    st.logo.forEach(([x, y], i) => i ? mk.lineTo(st.cx + x, st.cy + y) : mk.moveTo(st.cx + x, st.cy + y));
    mk.closePath();
    mk.fillStyle = "#00FF00";
    mk.fill();
  }
  for (const [ln, str, font, sp] of [
    [st.brand, "NeyroTok", BRAND_FONT(u), -0.02 * u],
    [st.nick, lay.nick, NICK_FONT(u * 0.5), 0]
  ]) {
    if (ln.k <= 0) continue;
    mk.save();
    mk.beginPath();
    mk.rect(st.revealX, 0, W, H);
    mk.clip();
    mk.translate(ln.x, ln.base);
    mk.scale(ln.sx, ln.sy);
    mk.font = font;
    setSpacing(mk, sp);
    mk.fillStyle = "#FF0000";
    mk.fillText(str, 0, 0);
    setSpacing(mk, 0);
    mk.restore();
  }
  const N = W * H;
  const src = mk.getImageData(0, 0, W, H).data;
  const fr = new Float32Array(N);
  const fg = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    fr[i] = src[i * 4] / 255;
    fg[i] = src[i * 4 + 1] / 255;
  }
  const tmp = new Float32Array(N);
  gaussBlur(fr, W, H, st.sigma, tmp);
  gaussBlur(fg, W, H, st.sigma, tmp);
  const out = c.createImageData(W, H);
  const o = out.data;
  const top = st.y0;
  const bottom = st.y0 + lay.h;
  const shade = new Float32Array(N);
  for (let y = 0; y < H; y++) {
    const v = clamp((y - top) / (bottom - top), 0, 1);
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const fa = fr[i] + fg[i];
      const a = smooth(0.4, 0.6, fa);
      shade[i] = a;
      if (a <= 2e-3 && fa < 0.38) continue;
      const rim = smooth(0.4, 0.48, fa) * (1 - smooth(0.48, 0.62, fa));
      const logo = fg[i] / Math.max(fa, 1e-4);
      const bodyA = a * Math.min(0.85, lerp(0.3, 0.16, v) + 0.45 * st.liquid);
      const r = lerp(255, lerp(205, 70, v), logo);
      const g = lerp(255, lerp(255, 225, v), logo);
      const b = lerp(255, lerp(225, 140, v), logo);
      const rimA = rim * lerp(0.95, 0.45, v);
      const A = bodyA + rimA * (1 - bodyA);
      o[i * 4] = Math.round((r * bodyA + 255 * rimA * (1 - bodyA)) / Math.max(A, 1e-4));
      o[i * 4 + 1] = Math.round((g * bodyA + 255 * rimA * (1 - bodyA)) / Math.max(A, 1e-4));
      o[i * 4 + 2] = Math.round((b * bodyA + 255 * rimA * (1 - bodyA)) / Math.max(A, 1e-4));
      o[i * 4 + 3] = Math.round(A * 255);
    }
  }
  const sh = new Float32Array(shade);
  gaussBlur(sh, W, H, u * 0.18, tmp);
  const dy = Math.round(u * 0.07);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const s = y - dy >= 0 ? sh[(y - dy) * W + x] : 0;
      const sa = clamp(s, 0, 1) * 0.34 * (1 - shade[i]);
      if (sa <= 2e-3) continue;
      const A = o[i * 4 + 3] / 255;
      const nA = A + sa * (1 - A);
      for (let ch = 0; ch < 3; ch++) o[i * 4 + ch] = Math.round(o[i * 4 + ch] * A / Math.max(nA, 1e-4));
      o[i * 4 + 3] = Math.round(nA * 255);
    }
  }
  c.putImageData(out, 0, 0);
  if (st.wordmark) {
    const wm = st.wordmark;
    c.save();
    c.translate(st.cx, st.cy);
    c.scale(wm.scale, wm.scale);
    c.globalAlpha = wm.alpha;
    c.textAlign = "center";
    c.font = LOGO_FONT(wm.size);
    setSpacing(c, -wm.size * 0.03);
    c.shadowColor = "rgba(0,0,0,0.35)";
    c.shadowBlur = wm.size * 0.12;
    c.shadowOffsetY = wm.size * 0.04;
    c.fillStyle = "#FFFFFF";
    c.fillText("Neyro", 0, -wm.size * 0.06);
    c.fillStyle = "#00E85D";
    c.fillText("tok", 0, wm.size * 0.82);
    setSpacing(c, 0);
    c.restore();
  }
  return false;
};
var glassFrameCount = () => Math.round(GLASS_CYCLE * GLASS_FPS);
var glassFilter = (o) => {
  const C = `mod(floor(t/${GLASS_CYCLE}),6)`;
  const X = o.xExpr.split("C").join(C);
  const Y = o.yExpr.split("C").join(C);
  const r = Math.max(1, Math.round(o.blur));
  return [
    "[1:v]format=rgba,split=2[mk][mk2]",
    // where the glass is: its alpha made solid, only where it is light (the glass, not its dark shadow)
    "[mk2]extractplanes=g+a[mg][ma0]",
    "[ma0]lut=y='min(255,val*5)'[ma1]",
    "[mg][ma1]blend=all_mode=multiply[ma]",
    "[0:v]split=2[base][src]",
    // the picture under the glass, softened and a little brighter and more colourful: the glass takes its colours
    `[src]crop=w=${o.boxW}:h=${o.boxH}:x='${X}':y='${Y}',boxblur=${r}:2,eq=saturation=1.5:brightness=0.05,format=rgba[bl]`,
    "[bl][ma]alphamerge=shortest=1[frost]",
    "[frost][mk]overlay=format=auto:shortest=1[mark]",
    `[base][mark]overlay=x='${X}':y='${Y}':eval=frame:shortest=1,format=yuv420p[vout]`
  ].join(";");
};
var glassPlan = (makeCanvas, nickname, videoWidth, videoHeight) => {
  const landscape = videoWidth > videoHeight;
  const geo = landscape ? { refWidth: 366, unit: 17, top: 12, bottom: 12, sideLeft: 14, sideRightTop: 14, sideRightBottom: 14 } : { refWidth: 390, unit: 22, top: 14, bottom: 100, sideLeft: 16, sideRightTop: 16, sideRightBottom: 64 };
  const k = Math.max(0.5, videoWidth / geo.refWidth);
  const lay = glassFileLayout(makeCanvas, nickname, geo.unit * k);
  const px = (v) => Math.round(v * k);
  const inset = 3 * k;
  const fitX = (x) => Math.round(clamp(x, 0, Math.max(0, videoWidth - lay.boxW)));
  const fitY = (y) => Math.round(clamp(y, 0, Math.max(0, videoHeight - lay.boxH)));
  const padY = (lay.boxH - lay.h) / 2;
  const right = (side) => fitX(videoWidth - px(side) - inset - (lay.m + lay.w));
  const left = fitX(px(geo.sideLeft) + inset - lay.m);
  const top = fitY(px(geo.top) - padY);
  const bottom = fitY(videoHeight - px(geo.bottom) - lay.h - padY);
  const mid = fitY(videoHeight / 2 - lay.boxH / 2);
  return {
    lay,
    /** how much the picture under the glass is blurred, in video pixels */
    blur: Math.max(3, lay.u * 0.3),
    xExpr: `if(eq(mod(C,2),0),if(eq(C,2),${right(geo.sideRightBottom)},${right(geo.sideRightTop)}),${left})`,
    yExpr: `if(eq(C,0)+eq(C,3),${top},if(eq(C,1)+eq(C,4),${mid},${bottom}))`
  };
};
export {
  BRAND_FONT,
  GLASS_CYCLE,
  GLASS_FPS,
  LOGO_FONT,
  NICK_FONT,
  drawFrost,
  frostState,
  glassFileLayout,
  glassFilter,
  glassFrameCount,
  glassPlan,
  pointsToPath
};
