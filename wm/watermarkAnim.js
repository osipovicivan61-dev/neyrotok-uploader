// Generated from src/utils/watermarkAnim.ts with watermarkYou.ts and m3Shapes.ts (npx esbuild src/utils/watermarkAnim.ts --bundle --format=esm --platform=node --outfile=discord-bot/watermarkAnim.js). Do not edit by hand: change the .ts files and generate again.
// src/utils/m3Shapes.ts
var polyR = (n, a) => {
  const seg = 2 * Math.PI / n;
  const x = ((a + Math.PI / 2) % seg + seg) % seg - seg / 2;
  return Math.cos(Math.PI / n) / Math.cos(x);
};
var lerp = (a, b, k) => a + (b - a) * k;
var RADIUS = {
  circle: () => 1,
  cookie9: (a) => 1 + 0.07 * Math.cos(9 * a),
  cookie12: (a) => 1 + 0.05 * Math.cos(12 * a),
  cookie6: (a) => 1 + 0.08 * Math.cos(6 * a),
  squircle: (a) => Math.pow(Math.pow(Math.abs(Math.cos(a)), 4.2) + Math.pow(Math.abs(Math.sin(a)), 4.2), -1 / 4.2),
  clover: (a) => 0.6 + 0.4 * Math.pow(Math.abs(Math.cos(2 * a)), 0.55),
  flower: (a) => 0.76 + 0.24 * Math.pow(Math.abs(Math.cos(4 * a)), 0.75),
  sunny: (a) => 1 + 0.085 * Math.cos(8 * a),
  gem: (a) => lerp(polyR(4, a + Math.PI / 4), 0.78, 0.38),
  tri: (a) => lerp(polyR(3, a), 0.62, 0.42),
  penta: (a) => lerp(polyR(5, a), 0.86, 0.4)
};
var SHAPE_STEPS = 180;
var cache = /* @__PURE__ */ new Map();
var shapeRadii = (s) => {
  let r = cache.get(s);
  if (r) return r;
  const f = RADIUS[s] || RADIUS.circle;
  r = new Float64Array(SHAPE_STEPS);
  let mx = 0;
  for (let i = 0; i < SHAPE_STEPS; i++) {
    r[i] = f(i / SHAPE_STEPS * Math.PI * 2 - Math.PI / 2);
    mx = Math.max(mx, r[i]);
  }
  for (let i = 0; i < SHAPE_STEPS; i++) r[i] /= mx;
  cache.set(s, r);
  return r;
};
var shapePoints = (cx, cy, r, d) => {
  const A = shapeRadii(d.from);
  const B = shapeRadii(d.to || d.from);
  const k = d.k || 0;
  const rot = d.rot || 0;
  const clay = d.clay || 0;
  const t = d.t || 0;
  const out = [];
  for (let i = 0; i < SHAPE_STEPS; i++) {
    const ang = i / SHAPE_STEPS * Math.PI * 2 - Math.PI / 2;
    const dent = clay ? 1 + clay * (0.035 * Math.sin(3 * ang + t * 1.7) + 0.02 * Math.sin(5 * ang - t * 2.3)) : 1;
    const rr = r * lerp(A[i], B[i], k) * dent;
    out.push([cx + Math.cos(ang + rot) * rr, cy + Math.sin(ang + rot) * rr]);
  }
  return out;
};
var traceShape = (ctx, cx, cy, r, d) => {
  const pts = shapePoints(cx, cy, r, d);
  ctx.beginPath();
  pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
};

// src/utils/watermarkYou.ts
var YOU_CYCLE = 7.5;
var NEON = "#00E85D";
var POP_AT = 0.1;
var POP_LEN = 0.6;
var OUT_AT = 0.4;
var OUT_LEN = 0.95;
var BACK_AT = YOU_CYCLE - 1.2;
var BACK_LEN = 0.75;
var SHRINK_AT = YOU_CYCLE - 0.55;
var SHRINK_LEN = 0.42;
var MORPHS = [
  { at: 2.1, len: 1.4, from: "cookie9", to: "flower" },
  { at: 4.3, len: 1.4, from: "flower", to: "sunny" }
];
var SHINE_AT = 1.35;
var SHINE_LEN = 1.1;
var clamp01 = (v) => Math.max(0, Math.min(1, v));
var prog = (t, a, len) => clamp01((t - a) / len);
var eOut = (p) => 1 - Math.pow(1 - p, 3);
var eIn = (p) => p * p * p;
var eIO = (p) => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
var eBack = (p) => {
  const c1 = 1.5;
  const c3 = c1 + 1;
  return p <= 0 ? 0 : 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};
var youState = (tc) => {
  if (tc < POP_AT || tc >= SHRINK_AT + SHRINK_LEN) return null;
  const pop = eBack(prog(tc, POP_AT, POP_LEN)) * (1 - eIn(prog(tc, SHRINK_AT, SHRINK_LEN)));
  const out = eOut(prog(tc, OUT_AT, OUT_LEN)) * (1 - eIO(prog(tc, BACK_AT, BACK_LEN)));
  let from = MORPHS[0].from;
  let to = MORPHS[0].from;
  let k = 0;
  let clay = 0;
  for (const m of MORPHS) {
    if (tc >= m.at) {
      from = m.from;
      to = m.to;
      k = eIO(prog(tc, m.at, m.len));
      clay = Math.sin(Math.PI * k);
    }
  }
  const sp = (tc - SHINE_AT) / SHINE_LEN;
  return { pop, out, from, to, k, clay, shine: sp >= 0 && sp <= 1 ? sp : -1 };
};
var youFrameKey = (tc) => {
  const s = youState(tc);
  if (!s) return "none";
  const r = (v) => Math.round(v * 1e3);
  return `${r(s.pop)}|${r(s.out)}|${s.from}|${s.to}|${r(s.k)}|${s.clay > 1e-3 ? Math.round(tc * 30) : 0}|${s.shine < 0 ? -1 : r(s.shine)}`;
};
var youLayout = (base) => {
  if (base.logo) return base;
  const d = Math.round(base.height * 1.12);
  const gap = Math.round(d * 0.24);
  const height = Math.max(d, base.height);
  return {
    ...base,
    width: d + gap + base.width,
    height,
    logo: { d, gap, textX: d + gap, textY: Math.round((height - base.height) / 2) }
  };
};
var fontOf = (l) => `${l.weight} ${l.size}px ${l.family}`;
var setSpacing = (ctx, px) => {
  try {
    ctx.letterSpacing = `${px}px`;
  } catch {
  }
};
var geometry = (lay, x, y, tc) => {
  const st = youState(tc);
  const logo = lay.logo;
  if (!st || !logo) return null;
  const cx = x + logo.d / 2;
  const cy = y + lay.height / 2;
  const r = logo.d / 2 * st.pop;
  const lines = lay.lines.map((l, i) => {
    const delay = i * 0.14;
    const k = clamp01((st.out - delay) / (1 - delay));
    const final = x + logo.textX;
    return { l, x: final - (1 - eOut(k)) * (logo.textX * 0.85 + lay.widths[i] * 0.25), by: y + logo.textY + l.baseline, k };
  });
  return { st, cx, cy, r, lines, clipX: cx };
};
var shapeOf = (st, tc) => ({ from: st.from, to: st.to, k: st.k, clay: st.clay, t: tc, rot: 0 });
var withLine = (ctx, g, ln, lay, draw) => {
  if (ln.k <= 1e-3) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(g.clipX, ln.by - ln.l.size * 1.4, lay.width * 2, ln.l.size * 2.2);
  ctx.clip();
  const sx = 0.62 + 0.38 * eOut(ln.k);
  const sy = 0.78 + 0.22 * eOut(ln.k);
  const ay = ln.by - ln.l.size * 0.35;
  ctx.translate(ln.x, ay);
  ctx.scale(sx, sy);
  ctx.translate(-ln.x, -ay);
  ctx.font = fontOf(ln.l);
  setSpacing(ctx, ln.l.spacing);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  draw();
  setSpacing(ctx, 0);
  ctx.restore();
};
var drawWordmark = (ctx, g) => {
  if (g.r < 4 || g.st.pop < 0.45) return;
  const fs = g.r * 0.5;
  ctx.save();
  ctx.globalAlpha *= clamp01((g.st.pop - 0.45) * 3);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = `700 ${fs}px 'Outfit', 'Plus Jakarta Sans', sans-serif`;
  setSpacing(ctx, -fs * 0.03);
  ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
  ctx.shadowBlur = fs * 0.14;
  ctx.shadowOffsetY = fs * 0.04;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText("Neyro", g.cx, g.cy - fs * 0.06);
  ctx.fillStyle = NEON;
  ctx.fillText("tok", g.cx, g.cy + fs * 0.82);
  setSpacing(ctx, 0);
  ctx.restore();
};
var drawYouMark = (ctx, lay, x, y, tc) => {
  const g = geometry(lay, x, y, tc);
  if (!g) return;
  const u = lay.unit;
  const { cx, cy, r, st } = g;
  for (const ln of g.lines) {
    const size = ln.l.size;
    withLine(ctx, g, ln, lay, () => {
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
      ctx.shadowBlur = 4 * u;
      ctx.shadowOffsetY = 1.2 * u;
      ctx.fillStyle = "rgba(0, 0, 0, 0.30)";
      ctx.fillText(ln.l.text, ln.x, ln.by);
      ctx.restore();
      const body = ctx.createLinearGradient(0, ln.by - size, 0, ln.by + size * 0.2);
      body.addColorStop(0, "rgba(255, 255, 255, 0.86)");
      body.addColorStop(0.55, "rgba(232, 244, 237, 0.62)");
      body.addColorStop(1, "rgba(200, 226, 212, 0.48)");
      ctx.fillStyle = body;
      ctx.fillText(ln.l.text, ln.x, ln.by);
      const rim = ctx.createLinearGradient(0, ln.by - size, 0, ln.by);
      rim.addColorStop(0, "rgba(255, 255, 255, 0.98)");
      rim.addColorStop(1, "rgba(255, 255, 255, 0.32)");
      ctx.strokeStyle = rim;
      ctx.lineWidth = Math.max(0.6, size * 0.045);
      ctx.lineJoin = "round";
      ctx.strokeText(ln.l.text, ln.x, ln.by);
    });
  }
  if (r > 0.5) {
    const shape = shapeOf(st, tc);
    ctx.save();
    traceShape(ctx, cx, cy, r, shape);
    ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
    ctx.shadowBlur = 6 * u;
    ctx.shadowOffsetY = 1.6 * u;
    ctx.fillStyle = "rgba(6, 34, 18, 0.34)";
    ctx.fill();
    ctx.restore();
    ctx.save();
    traceShape(ctx, cx, cy, r, shape);
    ctx.clip();
    const body = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    body.addColorStop(0, "rgba(176, 255, 206, 0.55)");
    body.addColorStop(1, "rgba(18, 140, 76, 0.42)");
    ctx.fillStyle = body;
    ctx.fillRect(cx - r * 1.3, cy - r * 1.3, r * 2.6, r * 2.6);
    const hi = ctx.createRadialGradient(cx - r * 0.38, cy - r * 0.48, 0, cx - r * 0.38, cy - r * 0.48, r * 0.95);
    hi.addColorStop(0, "rgba(255, 255, 255, 0.55)");
    hi.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = hi;
    ctx.fillRect(cx - r * 1.3, cy - r * 1.3, r * 2.6, r * 2.6);
    const glow = ctx.createRadialGradient(cx + r * 0.35, cy + r * 0.55, 0, cx + r * 0.35, cy + r * 0.55, r * 0.8);
    glow.addColorStop(0, "rgba(150, 255, 196, 0.42)");
    glow.addColorStop(1, "rgba(150, 255, 196, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(cx - r * 1.3, cy - r * 1.3, r * 2.6, r * 2.6);
    ctx.restore();
    traceShape(ctx, cx, cy, r, shape);
    const rim = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    rim.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    rim.addColorStop(0.5, "rgba(255, 255, 255, 0.45)");
    rim.addColorStop(1, "rgba(255, 255, 255, 0.22)");
    ctx.strokeStyle = rim;
    ctx.lineWidth = Math.max(0.8, r * 0.05);
    ctx.stroke();
    drawWordmark(ctx, g);
  }
  if (st.shine >= 0) {
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    const w = lay.width;
    const sx = x - w * 0.3 + st.shine * w * 1.6;
    const band = ctx.createLinearGradient(sx - w * 0.12, y, sx + w * 0.12, y + lay.height);
    band.addColorStop(0, "rgba(255, 255, 255, 0)");
    band.addColorStop(0.5, `rgba(255, 255, 255, ${0.5 * Math.sin(Math.PI * st.shine)})`);
    band.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = band;
    ctx.fillRect(x - w * 0.2, y - lay.height * 0.3, w * 1.4, lay.height * 1.6);
    ctx.restore();
  }
};

// src/utils/watermarkAnim.ts
var WM_CYCLE = 4.2;
var WM_ALPHA = 0.88;
var ENTER = 0.12;
var LEAD_IN = 0.22;
var FOLLOW_AT = ENTER + 0.13;
var FOLLOW_IN = 0.28;
var LEAVE = WM_CYCLE - 0.66;
var LEAD_OUT = 0.2;
var FOLLOW_OUT_AT = LEAVE + 0.1;
var FOLLOW_OUT = 0.3;
var SHIMMER = 3.4;
var clamp012 = (v) => Math.max(0, Math.min(1, v));
var easeOutCubic = (p) => 1 - Math.pow(1 - p, 3);
var easeOutBack = (p) => {
  const c1 = 1.9;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};
var easeInCubic = (p) => p * p * p;
var WM_STOPS = 6;
var markCorner = (t) => Math.floor(t / WM_CYCLE) % WM_STOPS;
var cornerIsRight = (c) => c % 2 === 0;
var markLines = (user, size, studioLabel, scale) => {
  const handle = `@${user.replace(/^@+/, "")}`;
  const s = scale;
  if (studioLabel) {
    const z2 = size === "sm" ? { b: 12, l: 4.6, h: 7 } : size === "fullscreen" ? { b: 20, l: 7.2, h: 11 } : { b: 16, l: 6, h: 9.5 };
    const lb = z2.b * 0.95;
    const ll = lb + z2.b * 0.3 + z2.l;
    const lh = ll + z2.b * 0.08 + z2.h * 1.05;
    return [
      { text: "NeyroTok", family: "'Montserrat', 'Outfit', sans-serif", weight: 600, size: z2.b * s, spacing: 0.01 * z2.b * s, baseline: lb * s, fill: "studioBrand" },
      { text: studioLabel, family: "'Montserrat', sans-serif", weight: 500, size: z2.l * s, spacing: 0.5 * z2.l * s, baseline: ll * s, fill: "studioLabel" },
      { text: handle, family: "'Montserrat', sans-serif", weight: 400, size: z2.h * s, spacing: 0, baseline: lh * s, fill: "studioHandle" }
    ];
  }
  const z = size === "sm" ? { b: 11, h: 8.5, yb: 11, yh: 21 } : size === "fullscreen" ? { b: 18, h: 12, yb: 19, yh: 36 } : { b: 15, h: 10.5, yb: 16, yh: 29 };
  return [
    { text: "NeyroTok", family: "'Outfit', 'Plus Jakarta Sans', sans-serif", weight: 800, size: z.b * s, spacing: -0.02 * z.b * s, baseline: z.yb * s, fill: "brand" },
    { text: handle, family: "'JetBrains Mono', monospace", weight: 700, size: z.h * s, spacing: 0, baseline: z.yh * s, fill: "handle" }
  ];
};
var fontOf2 = (l) => `${l.weight} ${l.size}px ${l.family}`;
var setSpacing2 = (ctx, px) => {
  try {
    ctx.letterSpacing = `${px}px`;
  } catch {
  }
};
var measureMark = (ctx, lines, scale) => {
  const widths = lines.map((l) => {
    ctx.font = fontOf2(l);
    setSpacing2(ctx, l.spacing);
    const w = ctx.measureText(l.text).width;
    setSpacing2(ctx, 0);
    return Math.ceil(w + Math.abs(l.spacing));
  });
  const last = lines[lines.length - 1];
  return {
    lines,
    widths,
    width: Math.max(...widths),
    height: Math.ceil(last.baseline + last.size * 0.32),
    unit: scale
  };
};
var mix = (a, b, p) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * p)).join(",")})`;
};
var cycleColor = (values, phase) => {
  const x = phase * (values.length - 1);
  const i = Math.min(values.length - 2, Math.floor(x));
  return mix(values[i], values[i + 1], x - i);
};
var fillFor = (ctx, l, x0, y0, w, shimmer) => {
  const ph = shimmer === null ? 0 : shimmer % SHIMMER / SHIMMER;
  if (l.fill === "brand") {
    const g = ctx.createLinearGradient(x0, y0 - l.size, x0 + w, y0 + l.size);
    g.addColorStop(0, cycleColor(["#FFFFFF", "#9CA3AF", "#FFFFFF"], ph));
    g.addColorStop(0.5, cycleColor(["#D4D4D8", "#FFFFFF", "#D4D4D8"], ph));
    g.addColorStop(1, cycleColor(["#9CA3AF", "#FFFFFF", "#9CA3AF"], ph));
    return g;
  }
  if (l.fill === "handle") {
    const g = ctx.createLinearGradient(x0, 0, x0 + w, 0);
    g.addColorStop(0, cycleColor(["#FFFFFF", "#94A3B8", "#FFFFFF"], ph));
    g.addColorStop(0.5, cycleColor(["#CBD5E1", "#FFFFFF", "#CBD5E1"], ph));
    g.addColorStop(1, cycleColor(["#94A3B8", "#CBD5E1", "#94A3B8"], ph));
    return g;
  }
  if (l.fill === "studioBrand") {
    const g = ctx.createLinearGradient(0, y0 - l.size, 0, y0);
    g.addColorStop(0, "#F4F5F7");
    g.addColorStop(0.55, "#D2D5DB");
    g.addColorStop(1, "#A9AEB8");
    return g;
  }
  return l.fill === "studioLabel" ? "#7D88A3" : "#C3C8D2";
};
var markState = (tc, lineCount) => {
  if (tc < ENTER || tc >= FOLLOW_OUT_AT + FOLLOW_OUT) return null;
  const out = [];
  for (let i = 0; i < lineCount; i++) {
    const lead = i === 0;
    if (tc >= LEAVE) {
      if (lead) {
        const p = clamp012((tc - LEAVE) / LEAD_OUT);
        const e = easeInCubic(p);
        out.push({ from: 0, to: 1, scale: 1 - 0.7 * e, dx: -0.6 * e, alpha: p >= 1 ? 0 : 1 - e * e, smear: p < 1 ? 0.8 * Math.sin(Math.PI * Math.min(1, p * 1.1)) : 0 });
      } else {
        const start = FOLLOW_OUT_AT + (i - 1) * 0.03;
        const p = clamp012((tc - start) / FOLLOW_OUT);
        const e = easeInCubic(p);
        out.push({ from: e, to: 1, scale: 1, dx: -0.12 * e, alpha: p >= 1 ? 0 : 1, smear: p > 0 && p < 1 ? -0.5 * Math.sin(Math.PI * p) : 0 });
      }
      continue;
    }
    if (lead) {
      const p = clamp012((tc - ENTER) / LEAD_IN);
      const e = easeOutBack(p);
      out.push({ from: 0, to: 1, scale: 0.25 + 0.75 * e, dx: 0.18 * (1 - easeOutCubic(p)), alpha: clamp012(p * 4), smear: p < 1 ? 1.25 * (1 - easeOutCubic(p)) : 0 });
    } else {
      const start = FOLLOW_AT + (i - 1) * 0.04;
      const p = clamp012((tc - start) / FOLLOW_IN);
      const e = easeOutCubic(p);
      out.push({ from: 0, to: p > 0 ? e : 0, scale: 1, dx: 0.6 * (1 - e), alpha: p > 0 ? clamp012(p * 3) : 0, smear: p > 0 && p < 1 ? 0.6 * (1 - e) : 0 });
    }
  }
  return out;
};
var drawMarkAt = (ctx, lay, x, y, right, tc, shimmer) => {
  const st = markState(tc, lay.lines.length);
  if (!st) return;
  const u = lay.unit;
  const dir = right ? -1 : 1;
  const canBlur = "filter" in ctx;
  lay.lines.forEach((l, i) => {
    const s = st[i];
    if (!s || s.alpha <= 5e-3 || s.to - s.from <= 1e-3) return;
    const w = lay.widths[i];
    const lx = right ? x + lay.width - w : x;
    const by = y + l.baseline;
    const from = dir > 0 ? s.from : 1 - s.to;
    const to = dir > 0 ? s.to : 1 - s.from;
    const ax = right ? lx + w : lx;
    const ay = by - l.size * 0.35;
    const moving = Math.abs(s.smear) > 0.01;
    const copies = moving ? 18 : 1;
    for (let j = copies - 1; j >= 0; j--) {
      const trail = moving ? j / (copies - 1) * s.smear * w * dir : 0;
      ctx.save();
      ctx.globalAlpha = WM_ALPHA * s.alpha * (j === 0 ? 1 : 0.2 * Math.pow(1 - j / copies, 1.1) * (moving ? 1 : 0));
      if (j > 0 && canBlur) ctx.filter = `blur(${(1.2 * u).toFixed(2)}px)`;
      ctx.translate(ax + s.dx * w * dir + trail, ay);
      ctx.scale(s.scale, s.scale);
      ctx.translate(-ax, -ay);
      ctx.beginPath();
      ctx.rect(lx + w * from - 2 * u, y - l.size, w * (to - from) + 4 * u, lay.height + l.size * 2);
      ctx.clip();
      ctx.font = fontOf2(l);
      setSpacing2(ctx, l.spacing);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      if (j === 0) {
        ctx.shadowColor = "rgba(0, 0, 0, 0.82)";
        ctx.shadowBlur = 4 * u;
        ctx.shadowOffsetY = 1 * u;
      }
      ctx.fillStyle = fillFor(ctx, l, lx, by, w, shimmer);
      ctx.fillText(l.text, lx, by);
      ctx.restore();
    }
  });
};
var MARK_ROOM = { left: 0.75, right: 1.05, y: 0.35 };
var cycleOf = (style = "classic") => style === "you" ? YOU_CYCLE : WM_CYCLE;
var markCornerOf = (t, style = "classic") => Math.floor(t / cycleOf(style)) % WM_STOPS;
var layoutFor = (lay, style = "classic") => style === "you" ? youLayout(lay) : lay;
var drawMarkStyled = (ctx, lay, x, y, right, tc, shimmer, style = "classic") => style === "you" ? drawYouMark(ctx, lay, x, y, tc) : drawMarkAt(ctx, lay, x, y, right, tc, shimmer);
var markFrameKey = (lay, tc, style = "classic") => {
  if (style === "you") return youFrameKey(tc);
  const st = markState(tc, lay.lines.length);
  return st ? JSON.stringify(st, (_k, v) => typeof v === "number" ? Math.round(v * 1e3) : v) : "none";
};
var YOU_ROOM = { left: 0.06, right: 0.06, y: 0.3 };
var roomFor = (style = "classic") => style === "you" ? YOU_ROOM : MARK_ROOM;
export {
  MARK_ROOM,
  WM_ALPHA,
  WM_CYCLE,
  WM_STOPS,
  YOU_ROOM,
  cornerIsRight,
  cycleOf,
  drawMarkAt,
  drawMarkStyled,
  layoutFor,
  markCorner,
  markCornerOf,
  markFrameKey,
  markLines,
  markState,
  measureMark,
  roomFor
};
