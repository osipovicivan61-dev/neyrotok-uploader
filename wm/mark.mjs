// The NeyroTok watermark for Discord bot videos, put on in the archive run (4 CPUs here, the bot's server has 0.15).
// A copy of neyrotok/discord-bot/watermark.js (ffmpeg from ffmpeg-static); keep the two the same.
// Usage: node mark.mjs <in.mp4> <out.mp4> <nick> <9:16|16:9> [maxBytes] [classic|you]
// The NeyroTok watermark on bot videos: "NeyroTok" and "@nick" with the same motion as on the site
// (src/utils/watermarkAnim.ts, generated here as watermarkAnim.js): the mark grows in with a smear, the nick slides
// out, then it whooshes away and comes back at the next place: top right, middle left, bottom right, top left,
// middle right, bottom left, 4.2 s each. The frames of one cycle are drawn by the site's own drawing code
// (the same as the browser download, src/utils/videoWatermark.ts) and laid over the video with ffmpeg.
import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { WM_STOPS, cycleOf, drawMarkStyled, layoutFor, markFrameKey, markLines, measureMark, roomFor } from './watermarkAnim.js';
import { GLASS_FPS, glassFileFrame, glassFilter, glassFrameCount, glassPlan } from './glassFile.js';

const FONT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fonts');
const FONTS = [
  ['Outfit-ExtraBold.ttf', 'Outfit'],
  ['JetBrainsMono-Bold.ttf', 'JetBrains Mono'],
];
let fontsReady = 0;
for (const [file, family] of FONTS) {
  const p = path.join(FONT_DIR, file);
  if (fs.existsSync(p) && GlobalFonts.registerFromPath(p, family)) fontsReady++;
}
// GitHub's runners no longer have ffmpeg: the static build from npm (ffmpeg-static)
const FFMPEG = process.env.FFMPEG_PATH || (await import('ffmpeg-static').then((m) => m.default).catch(() => null)) || 'ffmpeg';

const MARK_FPS = 30;

/** Size, length and bitrate of a video, from ffmpeg's own report (ffmpeg-static has no ffprobe) */
const probe = (file) =>
  new Promise((resolve) => {
    execFile(FFMPEG, ['-hide_banner', '-i', file], { maxBuffer: 4 * 1024 * 1024 }, (_err, _out, err) => {
      const text = String(err || '');
      const size = /Video:.*?\b(\d{2,5})x(\d{2,5})\b/.exec(text);
      const dur = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(text);
      const rate = /bitrate:\s*(\d+)\s*kb\/s/.exec(text);
      const audio = /Audio:[^\n]*?(\d+)\s*kb\/s/.exec(text);
      let width = size ? Number(size[1]) : 0;
      let height = size ? Number(size[2]) : 0;
      if (/rotate\s*:\s*-?(90|270)|rotation of -?(90|270)/i.test(text)) [width, height] = [height, width];
      resolve({
        width,
        height,
        duration: dur ? Number(dur[1]) * 3600 + Number(dur[2]) * 60 + Number(dur[3]) : 0,
        kbps: rate ? Number(rate[1]) : 0,
        audioKbps: audio ? Number(audio[1]) : /Audio:/.test(text) ? 160 : 0,
      });
    });
  });

/** One cycle of the moving mark as PNG files (30 a second), drawn by the site's code; equal frames drawn once */
const writeMarkFrames = (lay, right, dir, prefix, style = 'classic') => {
  const ROOM = roomFor(style);
  const w = Math.ceil(lay.width * (1 + ROOM.left + ROOM.right));
  const h = Math.ceil(lay.height * (1 + ROOM.y * 2));
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');
  const ox = lay.width * ROOM.left;
  const oy = lay.height * ROOM.y;
  const cache = new Map();
  const count = Math.round(cycleOf(style) * MARK_FPS);
  for (let i = 0; i < count; i++) {
    const tc = i / MARK_FPS;
    const key = markFrameKey(lay, tc, style);
    let png = cache.get(key);
    if (!png) {
      ctx.clearRect(0, 0, w, h);
      drawMarkStyled(ctx, lay, ox, oy, right, tc, null, style);
      png = canvas.toBuffer('image/png');
      cache.set(key, png);
    }
    fs.writeFileSync(path.join(dir, `${prefix}_${String(i).padStart(4, '0')}.png`), png);
  }
};

/**
 * Puts the mark on a video. input: the mp4 as a Buffer; user: the nick without "@"; onProgress(0..1).
 * Returns the new mp4 as a Buffer.
 */
export async function watermarkVideo(input, user, aspectHint = '9:16', onProgress = () => {}, opts = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nt_wm_'));
  const inPath = path.join(dir, 'in.mp4');
  const outPath = path.join(dir, 'out.mp4');
  try {
    fs.writeFileSync(inPath, input);
    const p = await probe(inPath);
    const W = p.width || (aspectHint === '16:9' ? 1280 : 720);
    const H = p.height || (aspectHint === '16:9' ? 720 : 1280);
    const duration = p.duration > 0.5 ? p.duration : 8;
    const landscape = W > H;
    // the same numbers as videoWatermark.ts (browser download) and VideoWatermark.tsx (the feed)
    const geo = landscape
      ? { refWidth: 366, boxH: 36, top: 12, bottom: 12, sideLeft: 14, sideRightTop: 14, sideRightBottom: 14 }
      : { refWidth: 390, boxH: 44, top: 14, bottom: 100, sideLeft: 16, sideRightTop: 16, sideRightBottom: 64 };
    const k = Math.max(0.5, W / geo.refWidth);
    const nick = String(user || 'neyrotok').replace(/^@+/, '').replace(/[^a-zA-Z0-9_.\-]/g, '').slice(0, 40) || 'neyrotok';
    const lines = markLines(nick, landscape ? 'contained' : 'fullscreen', '', k);
    // NeyroTok You (opts.style "you"): the glass cookie logo and glass letters, 7.5 s per place
    const style = opts.style === 'you' ? 'you' : 'classic';
    const ROOM = roomFor(style);
    const lay = layoutFor(measureMark(createCanvas(8, 8).getContext('2d'), lines, k), style);
    let markInputs;
    let glassFilterText = '';
    if (style === 'you') {
      // the liquid glass, as in the feed (src/utils/glassFile.ts, generated here as glassFile.js)
      const mkc = (w, h) => createCanvas(w, h);
      const plan = glassPlan(mkc, nick, W, H);
      const glay = plan.lay;
      const outC = createCanvas(glay.boxW, glay.boxH);
      const octx = outC.getContext('2d');
      const png = (d) => {
        const img = octx.createImageData(glay.boxW, glay.boxH);
        img.data.set(d);
        octx.clearRect(0, 0, glay.boxW, glay.boxH);
        octx.putImageData(img, 0, 0);
        return outC.toBuffer('image/png');
      };
      const parts = ['m', 'k', 'a', 'o'];
      let emptyPngs = null;
      const n = glassFrameCount();
      for (let i = 0; i < n; i++) {
        const fr = glassFileFrame(mkc, glay, i / GLASS_FPS);
        const files = fr.empty && emptyPngs ? emptyPngs : [png(fr.maps), png(fr.k2), png(fr.a3), png(fr.over)];
        if (fr.empty && !emptyPngs) emptyPngs = files;
        for (let j = 0; j < 4; j++) fs.writeFileSync(path.join(dir, `g${parts[j]}_${String(i).padStart(4, '0')}.png`), files[j]);
      }
      markInputs = parts.flatMap((part) => ['-loop', '1', '-framerate', String(GLASS_FPS), '-i', path.join(dir, `g${part}_%04d.png`)]);
      glassFilterText = glassFilter({ boxW: glay.boxW, boxH: glay.boxH, xExpr: plan.xExpr, yExpr: plan.yExpr, inputs: { maps: 1, k2: 2, a3: 3, over: 4 } });
    } else {
      writeMarkFrames(lay, true, dir, 'r', style);
      writeMarkFrames(lay, false, dir, 'l', style);
      markInputs = [
        '-loop', '1', '-framerate', String(MARK_FPS), '-i', path.join(dir, 'r_%04d.png'),
        '-loop', '1', '-framerate', String(MARK_FPS), '-i', path.join(dir, 'l_%04d.png'),
      ];
    }

    // the places, as in the feed: 0 top right, 1 middle left, 2 bottom right, 3 top left, 4 middle right, 5 bottom left
    const px = (v) => Math.round(v * k);
    const inset = 3 * k;
    const xRight = (side) => Math.round(W - px(side) - inset - lay.width - lay.width * ROOM.left);
    const xLeft = Math.round(px(geo.sideLeft) + inset - lay.width * ROOM.left);
    const yTop = Math.round(px(geo.top) - lay.height * ROOM.y);
    const boxH = geo.boxH * k;
    const yBottom = Math.round(H - px(geo.bottom) - boxH - lay.height * ROOM.y);
    const yMid = Math.round(H / 2 - lay.height / 2 - lay.height * ROOM.y);
    const C = `mod(floor(t/${cycleOf(style)}),${WM_STOPS})`;
    const filter = glassFilterText || [
      '[1:v]format=rgba[mr]',
      '[2:v]format=rgba[ml]',
      `[0:v][mr]overlay=x='if(eq(${C},2),${xRight(geo.sideRightBottom)},${xRight(geo.sideRightTop)})':y='if(eq(${C},0),${yTop},if(eq(${C},2),${yBottom},${yMid}))':eval=frame:shortest=1:enable='eq(mod(${C},2),0)'[o1]`,
      `[o1][ml]overlay=x=${xLeft}:y='if(eq(${C},1),${yMid},if(eq(${C},3),${yTop},${yBottom}))':eval=frame:shortest=1:enable='eq(mod(${C},2),1)',format=yuv420p[vout]`,
    ].join(';');
    // about the source's own bitrate, so the file stays as light as the original; with opts.maxBytes (the
    // Discord server's file limit) the bitrate is also capped so the whole file fits and comes as a file, not a link.
    // A video whose length is not in its header (viva-gen's, 29 November 2026) was counted as 8 s: the cap missed and
    // the copy came out 11 MB. Now a copy over the limit is made again with the bitrate it really needs.
    const maxBytes = Number(opts.maxBytes) || 0;
    const fitFor = (secs) => Math.max(300, Math.floor((maxBytes * 8 * 0.93) / 1000 / secs) - (p.audioKbps || 0));
    let kbps = p.kbps > 300 ? Math.round(p.kbps * 1.15) : 0;
    if (maxBytes > 0 && p.duration > 0.5 && (!kbps || kbps > fitFor(duration))) kbps = fitFor(duration);
    const encode = (rate) => {
      const args = [
        '-y', '-hide_banner', '-loglevel', 'error', '-progress', 'pipe:1', '-nostats',
        '-i', inPath,
        ...markInputs,
        '-filter_complex', filter,
        '-map', '[vout]', '-map', '0:a?',
        // the length comes from the video itself (the overlays end with it); a guessed length cut videos short
        ...(p.duration > 0.5 ? ['-t', duration.toFixed(3)] : []),
        '-c:v', 'libx264', '-preset', 'superfast', '-crf', '21',
        ...(rate ? ['-maxrate', `${rate}k`, '-bufsize', `${maxBytes ? rate : rate * 2}k`] : []),
        '-c:a', 'copy', '-movflags', '+faststart',
        outPath,
      ];
      return new Promise((resolve, reject) => {
        const ff = spawn(FFMPEG, args, { stdio: ['ignore', 'pipe', 'pipe'] });
        let errText = '';
        const timer = setTimeout(() => ff.kill('SIGKILL'), 8 * 60 * 1000);
        ff.stdout.on('data', (d) => {
          const m = /out_time_(?:us|ms)=(\d+)/.exec(String(d));
          if (m) onProgress(Math.max(0, Math.min(1, Number(m[1]) / 1e6 / duration)));
        });
        ff.stderr.on('data', (d) => {
          errText = (errText + String(d)).slice(-800);
        });
        ff.on('error', reject);
        ff.on('close', (code) => {
          clearTimeout(timer);
          if (code === 0) resolve();
          else reject(new Error(`ffmpeg ${code}: ${errText.trim().slice(-300)}`));
        });
      });
    };
    await encode(kbps);
    for (let tries = 0; maxBytes > 0 && tries < 2 && fs.statSync(outPath).size > maxBytes; tries++) {
      // the real length, from the copy itself
      const made = await probe(outPath);
      const secs = made.duration > 0.5 ? made.duration : duration;
      const size = fs.statSync(outPath).size;
      const next = Math.max(300, Math.floor(Math.min(fitFor(secs), (made.kbps || kbps || fitFor(secs)) * (maxBytes * 0.9) / size)));
      await encode(next);
    }
    const out = fs.readFileSync(outPath);
    if (out.length < 1000) throw new Error('empty result');
    return out;
  } finally {
    fs.rm(dir, { recursive: true, force: true }, () => undefined);
  }
}

const [, , inFile, outFile, nickArg, aspectArg, maxArg, styleArg] = process.argv;
if (inFile && outFile) {
  const started = Date.now();
  const out = await watermarkVideo(fs.readFileSync(inFile), nickArg || 'neyrotok', aspectArg === '16:9' ? '16:9' : '9:16', () => {}, {
    maxBytes: Number(maxArg) || 0,
    style: styleArg === 'you' ? 'you' : 'classic',
  });
  fs.writeFileSync(outFile, out);
  console.log(`watermark: ${Math.round(out.length / 1024)} KB in ${((Date.now() - started) / 1000).toFixed(1)} s`);
}
