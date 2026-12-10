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
  const fromX = cx - lay.R * 0.9;
  const line = (d) => {
    const k = clamp((out - d) / (1 - d), 0, 1);
    return { k, x: lerp(fromX, tx, eOut(k)), sx: lerp(0.6, 1, k), sy: lerp(0.8, 1, eOut(k)), alpha: clamp(k * 1.6, 0, 1) };
  };
  return {
    pop,
    out,
    cx,
    cy,
    y0,
    /** the letters show right of the logo's middle (they slide out from under it) */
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
var drawFrost = (c, lay, tc) => {
  const st = frostState(lay, tc);
  c.clearRect(0, 0, lay.boxW, lay.boxH);
  if (st.empty) return true;
  const { u } = lay;
  const logoPath = () => {
    c.beginPath();
    st.logo.forEach(([x, y], i) => i ? c.lineTo(st.cx + x, st.cy + y) : c.moveTo(st.cx + x, st.cy + y));
    c.closePath();
  };
  const textPass = (paint) => {
    for (const [ln, str, font, sp] of [
      [st.brand, "NeyroTok", BRAND_FONT(u), -0.02 * u],
      [st.nick, lay.nick, NICK_FONT(u * 0.5), 0]
    ]) {
      if (ln.k <= 0) continue;
      c.save();
      c.beginPath();
      c.rect(st.revealX, 0, lay.boxW, lay.boxH);
      c.clip();
      c.globalAlpha = ln.alpha;
      c.translate(ln.x, ln.base);
      c.scale(ln.sx, ln.sy);
      c.font = font;
      setSpacing(c, sp);
      paint(str, font, sp);
      setSpacing(c, 0);
      c.restore();
    }
  };
  const far = lay.boxW * 4;
  c.save();
  c.shadowColor = "rgba(0,0,0,0.30)";
  c.shadowBlur = u * 0.35;
  c.shadowOffsetX = far;
  c.shadowOffsetY = u * 0.07;
  c.fillStyle = "#000";
  c.translate(-far, 0);
  if (st.logo) {
    logoPath();
    c.fill();
  }
  textPass((str) => c.fillText(str, 0, 0));
  c.restore();
  c.save();
  c.globalCompositeOperation = "destination-out";
  if (st.logo) {
    logoPath();
    c.fill();
  }
  textPass((str) => c.fillText(str, 0, 0));
  c.restore();
  const body = c.createLinearGradient(0, st.y0, 0, st.y0 + lay.h);
  body.addColorStop(0, "rgba(255,255,255,0.52)");
  body.addColorStop(1, "rgba(255,255,255,0.22)");
  const rim = c.createLinearGradient(0, st.y0, 0, st.y0 + lay.h);
  rim.addColorStop(0, "rgba(255,255,255,0.92)");
  rim.addColorStop(1, "rgba(255,255,255,0.32)");
  if (st.logo) {
    const lg = c.createLinearGradient(0, st.cy - lay.R, 0, st.cy + lay.R);
    lg.addColorStop(0, "rgba(205,255,225,0.60)");
    lg.addColorStop(1, "rgba(0,232,93,0.32)");
    logoPath();
    c.fillStyle = lg;
    c.fill();
    c.lineWidth = Math.max(1, u * 0.05);
    c.strokeStyle = rim;
    c.stroke();
  }
  textPass((str) => {
    c.fillStyle = body;
    c.fillText(str, 0, 0);
    c.lineWidth = Math.max(0.8, u * 0.035);
    c.strokeStyle = rim;
    c.strokeText(str, 0, 0);
  });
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
    // where the glass is: its alpha made solid (the body is see-through, the blur under it is not)
    "[mk2]alphaextract,lut=y='min(255,val*4)'[ma]",
    "[0:v]split=2[base][src]",
    `[src]crop=w=${o.boxW}:h=${o.boxH}:x='${X}':y='${Y}',boxblur=${r}:2,format=rgba[bl]`,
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
    blur: Math.max(2, lay.u * 0.14),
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
