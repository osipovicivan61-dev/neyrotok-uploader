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
var smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
var SN = 240;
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
var logoShapeAt = (t) => {
  const x = Math.max(0, t - 0.9) / 3;
  const i = Math.floor(x);
  const p = x - i;
  const k = eIO(clamp((p - 0.35) / 0.65, 0, 1));
  return { from: SEQ[i % SEQ.length], to: SEQ[(i + 1) % SEQ.length], k, clay: Math.sin(Math.PI * k) };
};
var shapePath = (c, R, rot, from, to, k, clay, t) => {
  const A = ST[from];
  const B = ST[to];
  c.beginPath();
  for (let i = 0; i <= SN; i++) {
    const j = i % SN;
    const ang = j / SN * Math.PI * 2;
    const dent = 1 + clay * (0.035 * Math.sin(3 * ang + t * 1.7) + 0.02 * Math.sin(5 * ang - t * 2.3));
    const r = R * lerp(A[j], B[j], k) * dent;
    const a = ang + rot;
    if (i) c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  c.closePath();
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
  const m = u * 0.7;
  const even = (v) => Math.ceil(v / 2) * 2;
  return { u, R, gap, w, h, m, boxW: even(w + m * 2), boxH: even(h + m * 2), nick };
};
var boxesFor = (sigma, n = 3) => {
  const wIdeal = Math.sqrt(12 * sigma * sigma / n + 1);
  let wl = Math.floor(wIdeal);
  if (wl % 2 === 0) wl--;
  const wu = wl + 2;
  const mIdeal = (12 * sigma * sigma - n * wl * wl - 4 * n * wl - 3 * n) / (-4 * wl - 4);
  const mm = Math.round(mIdeal);
  const sizes = [];
  for (let i = 0; i < n; i++) sizes.push(i < mm ? wl : wu);
  return sizes.map((s) => Math.max(0, (s - 1) / 2));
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
      const add = clamp(i + r + 1, 0, len - 1);
      const sub = clamp(i - r, 0, len - 1);
      acc += src[base + add * step] - src[base + sub * step];
    }
  }
};
var gaussBlur = (a, w, h, sigma, tmp) => {
  if (sigma < 0.3) return;
  for (const r0 of boxesFor(sigma)) {
    const r = Math.round(r0);
    if (r < 1) continue;
    boxPass(a, tmp, w, h, r, true);
    boxPass(tmp, a, w, h, r, false);
  }
};
var glassFileFrame = (makeCanvas, lay, tc) => {
  const W = lay.boxW;
  const H = lay.boxH;
  const N = W * H;
  const t = tc;
  const left = GLASS_CYCLE - tc;
  const pop = spring(tc, 7, 9) * (1 - eIn(prog(left, 0.45, 0)));
  const out = eOut(prog(tc, 0.35, 1.2)) * (1 - eIO(prog(left, 0.85, 0.25)));
  const liquid = Math.max(1 - prog(tc, 0.9, 1.5), prog(left, 1, 0.2));
  const maps = new Uint8ClampedArray(N * 4);
  const k2 = new Uint8ClampedArray(N * 4);
  const a3 = new Uint8ClampedArray(N * 4);
  for (let i = 0; i < N; i++) {
    maps[i * 4] = 128;
    maps[i * 4 + 1] = 128;
    maps[i * 4 + 2] = 255;
    maps[i * 4 + 3] = 0;
    k2[i * 4 + 3] = 255;
    a3[i * 4 + 3] = 255;
  }
  const overC = makeCanvas(W, H);
  const ov = overC.getContext("2d");
  if (pop <= 0.01 && out <= 1e-3) {
    return { maps, k2, a3, over: new Uint8ClampedArray(N * 4), empty: true };
  }
  const maskC = makeCanvas(W, H);
  const mk = maskC.getContext("2d");
  mk.fillStyle = "#000";
  mk.fillRect(0, 0, W, H);
  mk.globalCompositeOperation = "lighter";
  const { R, u, gap, m } = lay;
  const x0 = m;
  const y0 = (H - lay.h) / 2;
  const cx = x0 + R;
  const cy = y0 + R;
  const ls = logoShapeAt(t);
  const bob = Math.sin(t * 2.1) * R * 0.04;
  if (pop > 0.01) {
    mk.save();
    mk.translate(cx, cy + bob);
    shapePath(mk, R * pop * (1 + 0.025 * ls.clay * Math.sin(t * 3)), t * 0.12, ls.from, ls.to, ls.k, ls.clay, t);
    mk.fillStyle = "#00FF00";
    mk.fill();
    mk.restore();
    if (pop > 0.5) {
      ov.save();
      ov.translate(cx, cy + bob);
      ov.scale(pop, pop);
      ov.globalAlpha = clamp((pop - 0.5) * 3, 0, 1);
      ov.textAlign = "center";
      const fs = R * 0.52;
      ov.font = LOGO_FONT(fs);
      setSpacing(ov, -fs * 0.03);
      ov.shadowColor = "rgba(0,0,0,0.35)";
      ov.shadowBlur = fs * 0.12;
      ov.shadowOffsetY = fs * 0.04;
      ov.fillStyle = "#FFFFFF";
      ov.fillText("Neyro", 0, -fs * 0.06);
      ov.fillStyle = "#00E85D";
      ov.fillText("tok", 0, fs * 0.82);
      setSpacing(ov, 0);
      ov.restore();
    }
  }
  if (out > 1e-3) {
    const tx = x0 + R * 2 + gap;
    const fromX = cx - R * 0.3;
    const lines = [
      { str: "NeyroTok", f: BRAND_FONT(u), base: y0 + lay.h * 0.56, sp: -0.02 * u, d: 0 },
      { str: lay.nick, f: NICK_FONT(u * 0.5), base: y0 + lay.h * 0.93, sp: 0, d: 0.12 }
    ];
    for (const ln of lines) {
      const k = clamp((out - ln.d) / (1 - ln.d), 0, 1);
      if (k <= 0) continue;
      mk.save();
      mk.beginPath();
      mk.rect(cx, 0, W, H);
      mk.clip();
      mk.translate(lerp(fromX, tx, k), ln.base);
      mk.scale(lerp(0.6, 1, k), lerp(0.75, 1, eOut(k)));
      mk.font = ln.f;
      setSpacing(mk, ln.sp);
      mk.fillStyle = "#FF0000";
      mk.fillText(ln.str, 0, 0);
      setSpacing(mk, 0);
      mk.restore();
    }
  }
  const src = mk.getImageData(0, 0, W, H).data;
  const fr = new Float32Array(N);
  const fg = new Float32Array(N);
  const hh = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    fr[i] = src[i * 4] / 255;
    fg[i] = src[i * 4 + 1] / 255;
    hh[i] = fr[i] + fg[i];
  }
  const tmp = new Float32Array(N);
  const scale = u / 100;
  gaussBlur(fr, W, H, scale * (2.5 + liquid * 9), tmp);
  gaussBlur(fg, W, H, scale * (2.5 + liquid * 9), tmp);
  gaussBlur(hh, W, H, scale * 9, tmp);
  const Hs = (x, y) => {
    const xi = clamp(Math.round(x), 0, W - 1);
    const yi = clamp(Math.round(y), 0, H - 1);
    return hh[yi * W + xi];
  };
  const ovA = ov.getImageData(0, 0, W, H).data.filter((_v, j) => j % 4 === 3);
  const light = [-0.6 + 0.35 * Math.sin(t * 0.9), 0.7 + 0.2 * Math.cos(t * 0.7)];
  const ll = Math.hypot(light[0], light[1], 0.75);
  const L = [light[0] / ll, light[1] / ll, 0.75 / ll];
  const bev = 9 * scale;
  const shadowDy = 0.11 * 60 * scale;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const fa = fr[i] + fg[i];
      const a = smooth(0.4, 0.6, fa);
      const sh = clamp(Hs(x, y - shadowDy), 0, 1);
      const K1 = (1 - a) * (1 - 0.46 * sh * (1 - a));
      maps[i * 4 + 2] = Math.round(K1 * 255);
      maps[i * 4 + 3] = Math.round(clamp(Math.max((1 - K1) * 12, a, ovA[i] / 255 * 4), 0, 1) * 255);
      if (a <= 2e-3) continue;
      const hx = Hs(x + 2, y) - Hs(x - 2, y);
      const hyUp = Hs(x, y - 2) - Hs(x, y + 2);
      let nx = -hx * bev;
      let ny = -hyUp * bev;
      let nz = 1;
      const nl = Math.hypot(nx, ny, nz);
      nx /= nl;
      ny /= nl;
      nz /= nl;
      const h = clamp(hh[i], 0, 1);
      const edge = 1 - smooth(0.35, 0.95, h);
      const S = scale * (34 + 50 * edge);
      maps[i * 4] = Math.round(128 - nx * S);
      maps[i * 4 + 1] = Math.round(128 + ny * S);
      const logo = fg[i] / Math.max(fa, 1e-4);
      const tint = [lerp(1, 0.62, logo), 1, lerp(1, 0.78, logo)];
      const add = [lerp(0.11, 0.02, logo), lerp(0.11, 0.1, logo), lerp(0.11, 0.05, logo)];
      const diff = nx * L[0] + ny * L[1] + nz * L[2];
      const rz = -L[2] + 2 * diff * nz;
      const spec = Math.pow(Math.max(rz, 0), 48) * smooth(0.02, 0.4, edge);
      const fres = Math.pow(1 - nz, 1.6);
      const D = 1 - 0.22 * clamp(-diff * 1.5, 0, 1) * edge;
      const rim = smooth(0.4, 0.48, fa) * (1 - smooth(0.48, 0.62, fa));
      for (let ch = 0; ch < 3; ch++) {
        const T = lerp(1, tint[ch], 0.55) * 1.04;
        k2[i * 4 + ch] = Math.round(a * D * T * 255);
        a3[i * 4 + ch] = Math.round(a * (D * (add[ch] + spec * 0.85 + fres * 0.42) + rim * 0.35) * 255);
      }
    }
  }
  const over = ov.getImageData(0, 0, W, H).data;
  return { maps, k2, a3, over: new Uint8ClampedArray(over), empty: false };
};
var glassFrameCount = () => Math.round(GLASS_CYCLE * GLASS_FPS);
var glassFilter = (o) => {
  const C = `mod(floor(t/${GLASS_CYCLE}),6)`;
  const X = o.xExpr.split("C").join(C);
  const Y = o.yExpr.split("C").join(C);
  const { maps, k2, a3, over } = o.inputs;
  return [
    "[0:v]split=2[base][src0]",
    `[src0]crop=w=${o.boxW}:h=${o.boxH}:x='${X}':y='${Y}',format=gbrp,split=2[bg1][bg2]`,
    `[${maps}:v]format=gbrap,extractplanes=r+g+b+a[xm0][ym0][k10][am]`,
    "[xm0]format=gbrp[xm]",
    "[ym0]format=gbrp[ym]",
    "[k10]format=gbrp[k1]",
    "[bg1][xm][ym]displace=edge=smear[refr]",
    "[bg2][k1]blend=all_mode=multiply:shortest=1[keep]",
    `[${k2}:v]format=gbrp[k2]`,
    "[refr][k2]blend=all_mode=multiply:shortest=1[bent]",
    "[keep][bent]blend=all_mode=addition:shortest=1[s1]",
    `[${a3}:v]format=gbrp[a3]`,
    "[s1][a3]blend=all_mode=addition:shortest=1[s2]",
    `[s2][${over}:v]overlay=format=gbrp:shortest=1,format=gbrap[mark0]`,
    "[mark0][am]alphamerge=shortest=1[mark]",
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
    xExpr: `if(eq(mod(C,2),0),if(eq(C,2),${right(geo.sideRightBottom)},${right(geo.sideRightTop)}),${left})`,
    yExpr: `if(eq(C,0)+eq(C,3),${top},if(eq(C,1)+eq(C,4),${mid},${bottom}))`
  };
};
export {
  GLASS_CYCLE,
  GLASS_FPS,
  glassFileFrame,
  glassFileLayout,
  glassFilter,
  glassFrameCount,
  glassPlan
};
