// scene.js — painted scenes: layered dusk sky, a dense harbor foreground, the lighthouse focal point, big silhouetted characters.
// Visual revision (7 Dec 2026): scene density, warm accents, larger characters, layered light — mechanics untouched.

export function drawScene(ctx, s, t) {
  if (s.scene === 'lamp') return drawLampRoom(ctx, s, t);
  if (s.scene === 'end') return drawEnding(ctx, s, t);
  drawHarbor(ctx, s, t);
}

// mulberry32 — tiny deterministic PRNG so painted detail is stable frame to frame.
function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}

function cloud(ctx, x, y, w, tone, rim) {
  ctx.fillStyle = tone;
  for (const [dx, dy, r] of [[0, 0, 0.32], [0.3, -0.14, 0.42], [0.62, -0.06, 0.36], [0.9, 0.04, 0.26]]) {
    ctx.beginPath(); ctx.ellipse(x + dx * w, y + dy * w * 0.3, r * w, r * w * 0.34, 0, 0, 7); ctx.fill();
  }
  if (rim) { // warm dusk rim along the cloud belly
    ctx.strokeStyle = rim; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x + w * 0.45, y + w * 0.06, w * 0.42, w * 0.12, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
}

function gullSilhouette(ctx, x, y, s, flap) {
  ctx.strokeStyle = 'rgba(10,22,38,0.85)'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
  const f = Math.sin(flap) * 5 * s;
  ctx.beginPath();
  ctx.moveTo(x - 14 * s, y - f); ctx.quadraticCurveTo(x - 5 * s, y + 3 * s, x, y);
  ctx.quadraticCurveTo(x + 5 * s, y + 3 * s, x + 14 * s, y - f); ctx.stroke();
}

function sky(ctx, top, mid, bot, t, night) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, top); g.addColorStop(0.5, mid); g.addColorStop(0.82, bot); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 560);
  // Horizon glow band so the sea line never reads empty.
  const hg = ctx.createLinearGradient(0, 330, 0, 410);
  hg.addColorStop(0, 'rgba(255,157,61,0)'); hg.addColorStop(1, night ? 'rgba(120,160,220,0.18)' : 'rgba(255,157,61,0.30)');
  ctx.fillStyle = hg; ctx.fillRect(0, 330, 1280, 80);
  // Stars: varied sizes, a few bright with sparkle crosses.
  const r = rng(42);
  for (let i = 0; i < 150; i++) {
    const x = r() * 1280, y = r() * 300, s = r();
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.8 + i * 1.7));
    ctx.fillStyle = `rgba(255,250,230,${(0.25 + s * 0.65) * tw})`;
    ctx.fillRect(x, y, s > 0.85 ? 3 : 2, s > 0.85 ? 3 : 2);
    if (s > 0.93) { ctx.fillRect(x - 4, y + 1, 11, 1); ctx.fillRect(x + 1, y - 4, 1, 11); }
  }
  // Layered clouds fill the upper sky.
  cloud(ctx, 60, 120, 300, 'rgba(24,44,74,0.85)', night ? null : 'rgba(255,160,80,0.35)');
  cloud(ctx, 300, 60, 240, 'rgba(20,38,66,0.8)', null);
  cloud(ctx, 760, 96, 320, 'rgba(24,44,74,0.85)', night ? null : 'rgba(255,160,80,0.3)');
  cloud(ctx, 1020, 180, 260, 'rgba(28,50,80,0.8)', night ? null : 'rgba(255,150,70,0.28)');
  cloud(ctx, 430, 210, 220, 'rgba(30,54,86,0.55)', null);
  cloud(ctx, 40, 260, 200, 'rgba(30,54,86,0.5)', null);
  cloud(ctx, 500, 150, 250, 'rgba(26,48,80,0.5)', null);
  cloud(ctx, 860, 300, 230, 'rgba(30,54,86,0.45)', null);
  // Moon with halo rings and craters.
  ctx.fillStyle = 'rgba(247,234,208,0.10)'; ctx.beginPath(); ctx.arc(620, 82, 64, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(247,234,208,0.16)'; ctx.beginPath(); ctx.arc(620, 82, 46, 0, 7); ctx.fill();
  ctx.fillStyle = '#f7ead0'; ctx.beginPath(); ctx.arc(620, 82, 29, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(210,190,150,0.55)';
  for (const [dx, dy, rr] of [[-9, -6, 6], [8, 4, 4.5], [-3, 11, 3.5], [12, -11, 3]]) { ctx.beginPath(); ctx.arc(620 + dx, 82 + dy, rr, 0, 7); ctx.fill(); }
  // A small flock crossing the dusk.
  for (let i = 0; i < 6; i++) gullSilhouette(ctx, 180 + i * 46 + Math.sin(t * 0.4 + i) * 6, 150 + (i % 3) * 22 - i * 4, 0.8 + (i % 2) * 0.25, t * 2.4 + i * 1.3);
  gullSilhouette(ctx, 880, 240, 1.0, t * 2.1);
  gullSilhouette(ctx, 940, 262, 0.7, t * 2.6 + 2);
}

function sea(ctx, t, lit) {
  const g = ctx.createLinearGradient(0, 400, 0, 560);
  g.addColorStop(0, '#1a4a6e'); g.addColorStop(0.4, '#123a5c'); g.addColorStop(1, '#0a2438');
  ctx.fillStyle = g; ctx.fillRect(0, 400, 1280, 160);
  // Distant headland on the left horizon.
  ctx.fillStyle = 'rgba(12,28,48,0.9)';
  ctx.beginPath(); ctx.moveTo(0, 400); ctx.lineTo(90, 372); ctx.lineTo(210, 388); ctx.lineTo(300, 400); ctx.closePath(); ctx.fill();
  // Moon glitter column.
  const r = rng(7);
  for (let i = 0; i < 46; i++) {
    const y = 408 + r() * 140, w = 12 + r() * 46, x = 620 + (r() - 0.5) * (60 + (y - 400) * 0.9);
    ctx.strokeStyle = `rgba(247,234,208,${0.12 + r() * 0.3})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke();
  }
  // Wave strokes with foam caps.
  for (let i = 0; i < 12; i++) {
    const y = 416 + i * 12, off = Math.sin(t * 0.7 + i * 1.3) * 16;
    ctx.strokeStyle = 'rgba(190,225,255,0.30)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(30 + off + (i % 3) * 60, y); ctx.lineTo(280 + off + (i % 3) * 60, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(700 - off, y + 5); ctx.lineTo(1010 - off, y + 5); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.moveTo(120 + off, y); ctx.lineTo(150 + off, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(820 - off, y + 5); ctx.lineTo(856 - off, y + 5); ctx.stroke();
  }
  // Warm lantern reflections shimmering on the water (kept in the visible band above the dock).
  for (const lx of [210, 850]) {
    for (let i = 0; i < 8; i++) {
      const y = 418 + i * 7, w = 14 + i * 5, off = Math.sin(t * 1.6 + i * 2 + lx) * 5;
      ctx.strokeStyle = `rgba(255,180,80,${0.32 - i * 0.03})`; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(lx + off - w / 2, y); ctx.lineTo(lx + off + w / 2, y); ctx.stroke();
    }
  }
  // Channel buoys with blinking lights.
  for (const [bx, ph] of [[420, 0], [1130, 2.2]]) {
    ctx.fillStyle = '#7a2e22'; ctx.beginPath(); ctx.moveTo(bx - 12, 446); ctx.lineTo(bx + 12, 446); ctx.lineTo(bx + 6, 430); ctx.lineTo(bx - 6, 430); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#22344a'; ctx.fillRect(bx - 2, 416, 4, 14);
    const on = Math.sin(t * 2 + ph) > 0.2;
    ctx.fillStyle = on ? '#ffd76a' : '#8a6b42'; ctx.beginPath(); ctx.arc(bx, 413, 4, 0, 7); ctx.fill();
    if (on) { ctx.fillStyle = 'rgba(255,215,106,0.25)'; ctx.beginPath(); ctx.arc(bx, 413, 13, 0, 7); ctx.fill(); }
  }
  if (lit) {
    const lg = ctx.createLinearGradient(0, 400, 0, 560);
    lg.addColorStop(0, 'rgba(255,220,140,0.30)'); lg.addColorStop(1, 'rgba(255,220,140,0.05)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(610, 400); ctx.lineTo(770, 400); ctx.lineTo(920, 560); ctx.lineTo(460, 560); ctx.closePath(); ctx.fill();
  }
}

// distantShip — a far silhouette with rigging and lit portholes on the horizon.
function distantShip(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#0a1c30';
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.lineTo(52, 14); ctx.lineTo(-52, 14); ctx.closePath(); ctx.fill();
  ctx.fillRect(-52, -10, 34, 10); ctx.fillRect(6, -14, 26, 14);
  ctx.fillRect(-4, -52, 4, 52); ctx.fillRect(38, -40, 3, 40);
  ctx.strokeStyle = 'rgba(10,28,48,0.9)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-2, -52); ctx.lineTo(-68, -2); ctx.moveTo(-2, -52); ctx.lineTo(68, -2);
  ctx.moveTo(39, -40); ctx.lineTo(-2, -20); ctx.moveTo(39, -40); ctx.lineTo(68, -2); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  for (const px of [-44, -32, -20, 12, 22]) ctx.fillRect(px, -7, 5, 4);
  ctx.beginPath(); ctx.arc(-2, -56, 3, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,233,168,0.35)'; ctx.beginPath(); ctx.arc(-2, -56, 8, 0, 7); ctx.fill();
  ctx.restore();
  // reflection dashes
  ctx.strokeStyle = 'rgba(255,233,168,0.3)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { const yy = y + 22 + i * 8; ctx.beginPath(); ctx.moveTo(x - 30 + Math.sin(t + i) * 5, yy); ctx.lineTo(x + 30 + Math.sin(t + i) * 5, yy); ctx.stroke(); }
}

function beam(ctx, t) {
  // Volumetric beam: nested cones, ray streaks, drifting sparkles.
  const a = Math.PI - 0.28 + Math.sin(t * 0.5) * 0.14;
  for (const [spread, alpha] of [[0.16, 0.10], [0.11, 0.16], [0.065, 0.22]]) {
    const g = ctx.createLinearGradient(1040, 120, 1040 + Math.cos(a) * 800, 120 + Math.sin(a) * 800);
    g.addColorStop(0, `rgba(255,233,168,${alpha + 0.25})`); g.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(1040, 120);
    ctx.lineTo(1040 + Math.cos(a - spread) * 860, 120 + Math.sin(a - spread) * 860);
    ctx.lineTo(1040 + Math.cos(a + spread) * 860, 120 + Math.sin(a + spread) * 860); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,243,196,0.35)'; ctx.lineWidth = 2;
  for (const d of [-0.05, 0, 0.05]) {
    ctx.beginPath(); ctx.moveTo(1040, 120);
    ctx.lineTo(1040 + Math.cos(a + d) * 700, 120 + Math.sin(a + d) * 700); ctx.stroke();
  }
  const r = rng(99);
  for (let i = 0; i < 40; i++) {
    const d = 60 + r() * 640, off = (r() - 0.5) * 0.16;
    const x = 1040 + Math.cos(a + off) * d, y = 120 + Math.sin(a + off) * d;
    const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i * 2.1));
    ctx.fillStyle = `rgba(255,243,196,${0.5 * tw})`;
    ctx.fillRect(x, y, 3, 3);
  }
  const bg = ctx.createRadialGradient(1040, 120, 4, 1040, 120, 52);
  bg.addColorStop(0, 'rgba(255,243,196,0.5)'); bg.addColorStop(1, 'rgba(255,243,196,0)');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(1040, 120, 52, 0, 7); ctx.fill();
}

function lighthouse(ctx, lit, t) {
  // Rocky base with foam.
  ctx.fillStyle = '#2a415c';
  ctx.beginPath(); ctx.moveTo(870, 472); ctx.lineTo(950, 416); ctx.lineTo(1130, 416); ctx.lineTo(1190, 472); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#38536f';
  ctx.beginPath(); ctx.moveTo(950, 416); ctx.lineTo(1030, 416); ctx.lineTo(1000, 448); ctx.lineTo(920, 452); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5;
  for (const [x, y, w] of [[890, 466, 60], [1120, 462, 70], [980, 474, 46]]) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 6 + Math.sin(t * 1.4 + x) * 2, x + w, y); ctx.stroke();
  }
  // Tower body with a shaded left flank and stone courses.
  const tg = ctx.createLinearGradient(980, 0, 1100, 0);
  tg.addColorStop(0, '#cbbfa4'); tg.addColorStop(0.35, '#f0e7d2'); tg.addColorStop(1, '#e2d6ba');
  ctx.fillStyle = tg;
  ctx.beginPath(); ctx.moveTo(980, 470); ctx.lineTo(1000, 170); ctx.lineTo(1080, 170); ctx.lineTo(1100, 470); ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.moveTo(980, 470); ctx.lineTo(1000, 170); ctx.lineTo(1080, 170); ctx.lineTo(1100, 470); ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#b3402e';
  ctx.fillRect(980, 300, 120, 72); ctx.fillRect(980, 203, 120, 48);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(980, 300, 120, 8); ctx.fillRect(980, 203, 120, 6);
  ctx.strokeStyle = 'rgba(90,70,50,0.22)'; ctx.lineWidth = 1.5;
  for (let y = 186; y < 470; y += 22) { ctx.beginPath(); ctx.moveTo(982, y); ctx.lineTo(1098, y); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(20,32,46,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(980, 470); ctx.lineTo(1000, 170); ctx.lineTo(1080, 170); ctx.lineTo(1100, 470); ctx.stroke();
  // Small warm windows up the tower.
  for (const wy of [262, 398]) {
    ctx.fillStyle = '#ffc456'; ctx.fillRect(1030, wy, 20, 26);
    ctx.fillStyle = 'rgba(255,196,86,0.22)'; ctx.beginPath(); ctx.arc(1040, wy + 13, 22, 0, 7); ctx.fill();
    ctx.strokeStyle = '#22344a'; ctx.lineWidth = 2.5; ctx.strokeRect(1030, wy, 20, 26);
    ctx.beginPath(); ctx.moveTo(1040, wy); ctx.lineTo(1040, wy + 26); ctx.moveTo(1030, wy + 13); ctx.lineTo(1050, wy + 13); ctx.stroke();
  }
  // Gallery with railing, lamp glass with mullions, roof and finial.
  ctx.fillStyle = '#22344a'; ctx.fillRect(982, 140, 116, 14);
  ctx.strokeStyle = '#22344a'; ctx.lineWidth = 2.5;
  for (let x = 988; x <= 1092; x += 13) { ctx.beginPath(); ctx.moveTo(x, 140); ctx.lineTo(x, 126); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(984, 126); ctx.lineTo(1096, 126); ctx.stroke();
  ctx.fillStyle = lit ? '#ffe9a8' : '#5a6b7d'; ctx.fillRect(1008, 98, 64, 44);
  if (lit) { ctx.fillStyle = '#fff6d8'; ctx.fillRect(1024, 106, 32, 28); }
  ctx.strokeStyle = '#22344a'; ctx.lineWidth = 3; ctx.strokeRect(1008, 98, 64, 44);
  ctx.beginPath(); ctx.moveTo(1029, 98); ctx.lineTo(1029, 142); ctx.moveTo(1051, 98); ctx.lineTo(1051, 142); ctx.stroke();
  ctx.fillStyle = '#22344a';
  ctx.beginPath(); ctx.moveTo(998, 98); ctx.lineTo(1040, 58); ctx.lineTo(1082, 98); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(1040, 52, 5, 0, 7); ctx.fill();
  if (lit) beam(ctx, t);
  // Door with planks, step stones and grass tufts.
  ctx.fillStyle = '#4a3220'; ctx.fillRect(1016, 398, 48, 72);
  ctx.strokeStyle = '#2e1f12'; ctx.lineWidth = 2;
  for (const dx of [1028, 1040, 1052]) { ctx.beginPath(); ctx.moveTo(dx, 400); ctx.lineTo(dx, 468); ctx.stroke(); }
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2.5; ctx.strokeRect(1016, 398, 48, 72);
  ctx.fillStyle = '#ffc456'; ctx.beginPath(); ctx.arc(1056, 436, 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a97a5';
  ctx.beginPath(); ctx.ellipse(1040, 478, 34, 7, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1006, 488, 22, 6, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#3f6b4f'; ctx.lineWidth = 2.5;
  for (const gx of [978, 1106, 962]) for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(gx, 470); ctx.quadraticCurveTo(gx + i * 6, 458, gx + i * 10, 450); ctx.stroke(); }
}

function shadow(ctx, x, y, rx) {
  ctx.fillStyle = 'rgba(4,10,20,0.4)'; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.18, 0, 0, 7); ctx.fill();
}

export function drawCat(ctx, x, y, dir, phase, walking) {
  shadow(ctx, x, y + 4, 52);
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * 1.45, 1.45);
  const bob = walking ? Math.abs(Math.sin(phase)) * 4 : Math.sin(phase * 0.4) * 1.5;
  ctx.translate(0, -bob);
  // Tail with a pale tip.
  ctx.strokeStyle = '#e07b2a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  const tail = Math.sin(phase * 0.9) * 7;
  ctx.beginPath(); ctx.moveTo(-24, -28); ctx.quadraticCurveTo(-46, -42, -41, -66 + tail); ctx.stroke();
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-42, -58 + tail); ctx.quadraticCurveTo(-41, -63 + tail, -41, -66 + tail); ctx.stroke();
  // Legs with paws.
  const leg = walking ? Math.sin(phase) * 9 : 0;
  ctx.fillStyle = '#d96f1e';
  ctx.fillRect(-21 + leg * 0.4, -13, 8, 15); ctx.fillRect(12 - leg * 0.4, -13, 8, 15);
  ctx.fillRect(-21 - leg * 0.4, -13, 8, 15); ctx.fillRect(12 + leg * 0.4, -13, 8, 15);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(-21 + leg * 0.4, -3, 8, 4); ctx.fillRect(12 - leg * 0.4, -3, 8, 4);
  // Body with tabby stripes and a cream chest.
  ctx.fillStyle = '#f08c2e'; ctx.beginPath(); ctx.ellipse(0, -24, 31, 18, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c85f14'; ctx.lineWidth = 3.5;
  for (const sx of [-14, -4, 6]) { ctx.beginPath(); ctx.moveTo(sx, -40); ctx.quadraticCurveTo(sx + 3, -30, sx, -20); ctx.stroke(); }
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.ellipse(20, -20, 10, 9, 0.3, 0, 7); ctx.fill();
  // Head: ears with pink inners, muzzle, nose, whiskers, bright eye.
  ctx.fillStyle = '#f08c2e'; ctx.beginPath(); ctx.arc(29, -39, 16, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(18, -49); ctx.lineTo(21, -64); ctx.lineTo(29, -51); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(31, -51); ctx.lineTo(39, -64); ctx.lineTo(42, -48); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2a7a7';
  ctx.beginPath(); ctx.moveTo(21, -52); ctx.lineTo(23, -59); ctx.lineTo(27, -52); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(34, -52); ctx.lineTo(38, -59); ctx.lineTo(39, -51); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.ellipse(36, -33, 8, 5.5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#c85f6a'; ctx.beginPath(); ctx.moveTo(41, -36); ctx.lineTo(45, -34); ctx.lineTo(41, -32); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#14202e'; ctx.beginPath(); ctx.arc(34, -41, 3, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(35, -42, 1.1, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,246,220,0.85)'; ctx.lineWidth = 1.4;
  for (const wy of [-34, -31]) { ctx.beginPath(); ctx.moveTo(40, wy); ctx.lineTo(54, wy - 2); ctx.stroke(); }
  // Collar and bell.
  ctx.fillStyle = '#b3402e'; ctx.fillRect(15, -29, 16, 6);
  ctx.fillStyle = '#ffc456'; ctx.beginPath(); ctx.arc(25, -21, 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a6b42'; ctx.fillRect(23.5, -20, 3, 1.6);
  ctx.restore();
}

export function drawBram(ctx, x, y, t) {
  shadow(ctx, x, y + 38, 58);
  ctx.save(); ctx.translate(x, y); ctx.scale(1.42, 1.42);
  const sway = Math.sin(t * 1.2) * 3;
  // Boots and legs.
  ctx.fillStyle = '#1b2a3f'; ctx.fillRect(-16, -2, 13, 28); ctx.fillRect(4, -2, 13, 28);
  ctx.fillStyle = '#2e1f12'; ctx.fillRect(-18, 24, 17, 6); ctx.fillRect(3, 24, 17, 6);
  // Coat with buttons, trim and pockets.
  ctx.fillStyle = '#31445e'; ctx.fillRect(-19, -62, 38, 64);
  ctx.fillStyle = '#3d5474'; ctx.fillRect(-19, -62, 10, 64);
  ctx.fillStyle = '#ffc456'; ctx.fillRect(-19, -36, 38, 4);
  for (const by of [-52, -44]) { ctx.beginPath(); ctx.arc(3, by, 2.2, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#22344a'; ctx.fillRect(-15, -24, 10, 9); ctx.fillRect(6, -24, 10, 9);
  // Mustard scarf.
  ctx.fillStyle = '#d9a441'; ctx.fillRect(-12, -66, 24, 8);
  ctx.fillRect(6, -60, 7, 16);
  ctx.fillStyle = '#b3402e'; ctx.fillRect(6, -48, 7, 3);
  // Arms; the right one holds the lantern forward.
  ctx.fillStyle = '#31445e';
  ctx.fillRect(-28, -58 + sway, 10, 38); ctx.fillRect(18, -58 - sway, 10, 38);
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(-23, -18 + sway, 4.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(23, -18 - sway, 4.5, 0, 7); ctx.fill();
  // Face: beard, nose, brows, kind eyes.
  ctx.fillStyle = '#e8b98a'; ctx.beginPath(); ctx.arc(0, -74, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8e0cc'; ctx.beginPath(); ctx.arc(0, -65, 12, 0.05 * Math.PI, 0.95 * Math.PI); ctx.fill();
  ctx.fillRect(-12, -70, 24, 5);
  ctx.fillStyle = '#d99a6a'; ctx.beginPath(); ctx.arc(0, -71, 3, 0, 7); ctx.fill();
  ctx.fillStyle = '#14202e'; ctx.beginPath(); ctx.arc(-5.5, -76, 2.1, 0, 7); ctx.arc(5.5, -76, 2.1, 0, 7); ctx.fill();
  ctx.strokeStyle = '#e8e0cc'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-9, -81); ctx.lineTo(-2, -82); ctx.moveTo(2, -82); ctx.lineTo(9, -81); ctx.stroke();
  ctx.fillStyle = 'rgba(217,122,90,0.5)'; ctx.beginPath(); ctx.arc(-10, -70, 3.4, 0, 7); ctx.arc(10, -70, 3.4, 0, 7); ctx.fill();
  // Keeper's cap with a brass badge.
  ctx.fillStyle = '#b3402e'; ctx.beginPath(); ctx.arc(0, -82, 16, Math.PI, 0); ctx.fill(); ctx.fillRect(-19, -84, 38, 6);
  ctx.fillStyle = '#8e2f20'; ctx.fillRect(-19, -79, 38, 3);
  ctx.fillStyle = '#ffc456'; ctx.beginPath(); ctx.arc(0, -89, 3.4, 0, 7); ctx.fill();
  // Lantern: warm glow, glass, handle.
  const lx = 26, ly = -12 - sway;
  const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34);
  lg.addColorStop(0, 'rgba(255,214,120,0.55)'); lg.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, 34, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(lx, ly - 12, 5, Math.PI, 0); ctx.stroke();
  ctx.strokeRect(lx - 7, ly - 11, 14, 19);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(lx - 5, ly - 9, 10, 15);
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.ellipse(lx, ly - 1, 3, 5, 0, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawGull(ctx, x, y, t, fed) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1.3, 1.3);
  const hop = fed ? Math.abs(Math.sin(t * 3)) * 4 : 0; ctx.translate(0, -hop);
  ctx.fillStyle = '#ff8f3d'; ctx.fillRect(-4, -4, 3, 5); ctx.fillRect(4, -4, 3, 5); // feet
  ctx.fillStyle = '#eef2f5'; ctx.beginPath(); ctx.ellipse(0, -13, 21, 12, -0.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#d7e1e9'; ctx.beginPath(); ctx.ellipse(-4, -14, 13, 7, -0.35, 0, 7); ctx.fill(); // folded wing
  ctx.strokeStyle = '#b9c8d4'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-14, -17); ctx.quadraticCurveTo(-4, -12, 4, -15); ctx.stroke();
  ctx.fillStyle = '#eef2f5'; ctx.beginPath(); ctx.moveTo(-19, -16); ctx.lineTo(-30, -11); ctx.lineTo(-19, -8); ctx.closePath(); ctx.fill(); // tail
  ctx.beginPath(); ctx.arc(17, -21, 8.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff8f3d'; ctx.beginPath(); ctx.moveTo(24, -21); ctx.lineTo(38, -17.5); ctx.lineTo(24, -15); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c85f14'; ctx.beginPath(); ctx.arc(33, -17.5, 1.6, 0, 7); ctx.fill();
  ctx.fillStyle = '#14202e'; ctx.beginPath(); ctx.arc(19, -22, 2.1, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(19.8, -22.8, 0.8, 0, 7); ctx.fill();
  ctx.restore();
}

function lanternPost(ctx, x, y, t) {
  ctx.fillStyle = '#3d2c1c'; ctx.fillRect(x - 4, y - 86, 8, 86);
  ctx.fillRect(x - 16, y - 92, 32, 6);
  const flick = 0.85 + Math.sin(t * 7 + x) * 0.08;
  const g = ctx.createRadialGradient(x, y - 74, 3, x, y - 74, 58);
  g.addColorStop(0, `rgba(255,205,105,${0.5 * flick})`); g.addColorStop(1, 'rgba(255,205,105,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 74, 58, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,205,105,0.14)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 52, 9, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2.5; ctx.strokeRect(x - 9, y - 86, 18, 24);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x - 7, y - 84, 14, 20);
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.ellipse(x, y - 74, 3.5, 6, 0, 0, 7); ctx.fill();
}

function crate(ctx, x, y, w, h) {
  ctx.fillStyle = '#7a5a38'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#8a6b42'; ctx.fillRect(x, y, w, 6);
  ctx.strokeStyle = '#4a3620'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h); ctx.stroke();
}

function barrel(ctx, x, y) {
  ctx.fillStyle = '#6e5138'; ctx.beginPath(); ctx.ellipse(x, y - 22, 20, 24, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#7d5f40'; ctx.beginPath(); ctx.ellipse(x, y - 45, 17, 6, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#3d2c1c'; ctx.lineWidth = 3;
  for (const dy of [-36, -22, -9]) { ctx.beginPath(); ctx.ellipse(x, y + dy, 20, 5, 0, 0, Math.PI); ctx.stroke(); }
}

function cottage(ctx, t) {
  // The keeper's cottage: warm windows against the dusk, chimney smoke.
  const x = 36, y = 336;
  ctx.fillStyle = 'rgba(255,205,105,0.10)'; ctx.beginPath(); ctx.ellipse(x + 90, y + 150, 130, 16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e6d9bd'; ctx.fillRect(x, y + 40, 190, 108);
  ctx.fillStyle = '#d8c8a6'; ctx.fillRect(x, y + 40, 190, 12);
  ctx.strokeStyle = 'rgba(120,95,60,0.35)'; ctx.lineWidth = 1.5;
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x, y + 40 + i * 18); ctx.lineTo(x + 190, y + 40 + i * 18); ctx.stroke(); }
  // Roof with shingles and a smoking chimney.
  ctx.fillStyle = '#8e3b2c';
  ctx.beginPath(); ctx.moveTo(x - 14, y + 44); ctx.lineTo(x + 95, y - 14); ctx.lineTo(x + 204, y + 44); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,25,18,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 12 + i * 8, y + 34 - i * 12); ctx.lineTo(x + 178 - i * 8, y + 34 - i * 12); ctx.stroke(); }
  ctx.fillStyle = '#9a8a74'; ctx.fillRect(x + 140, y - 26, 22, 34);
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.14 + i * 0.25) % 1;
    ctx.fillStyle = `rgba(230,235,240,${0.4 * (1 - p)})`;
    ctx.beginPath(); ctx.arc(x + 151 + p * 26, y - 34 - p * 44, 6 + p * 12, 0, 7); ctx.fill();
  }
  // Glowing window with curtains, door with a hanging lantern.
  ctx.fillStyle = '#ffc456'; ctx.fillRect(x + 24, y + 66, 46, 40);
  ctx.fillStyle = 'rgba(255,196,86,0.25)'; ctx.beginPath(); ctx.arc(x + 47, y + 86, 40, 0, 7); ctx.fill();
  ctx.fillStyle = '#b3402e'; ctx.fillRect(x + 24, y + 66, 10, 40); ctx.fillRect(x + 60, y + 66, 10, 40);
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 3; ctx.strokeRect(x + 24, y + 66, 46, 40);
  ctx.beginPath(); ctx.moveTo(x + 47, y + 66); ctx.lineTo(x + 47, y + 106); ctx.stroke();
  ctx.fillStyle = '#4a3220'; ctx.fillRect(x + 120, y + 62, 40, 86);
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2; ctx.strokeRect(x + 120, y + 62, 40, 86);
  ctx.fillStyle = '#ffc456'; ctx.beginPath(); ctx.arc(x + 152, y + 106, 3.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x + 128, y + 70, 24, 16);
  ctx.strokeStyle = '#4a3220'; ctx.strokeRect(x + 128, y + 70, 24, 16);
  // Flower box under the window.
  ctx.fillStyle = '#5a4030'; ctx.fillRect(x + 20, y + 108, 54, 10);
  for (const [fx, fc] of [[28, '#e06a8a'], [44, '#ffc456'], [60, '#e06a8a']]) { ctx.fillStyle = fc; ctx.beginPath(); ctx.arc(x + fx, y + 106, 4, 0, 7); ctx.fill(); }
}

function dock(ctx, t) {
  // Full-width boardwalk: planks, grain, nails, posts into the water.
  ctx.fillStyle = '#4a3626'; ctx.fillRect(0, 478, 1280, 82);
  const r = rng(31);
  for (let x = 0; x < 1280; x += 64) {
    ctx.fillStyle = (x / 64) % 2 ? '#5a4030' : '#634731';
    ctx.fillRect(x + 2, 480, 60, 78);
    ctx.strokeStyle = 'rgba(30,20,12,0.5)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) { const gy = 490 + r() * 60; ctx.beginPath(); ctx.moveTo(x + 8, gy); ctx.lineTo(x + 56, gy + (r() - 0.5) * 6); ctx.stroke(); }
    ctx.fillStyle = '#2e2013';
    ctx.beginPath(); ctx.arc(x + 10, 488, 2.4, 0, 7); ctx.arc(x + 54, 488, 2.4, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#3d2c1c'; ctx.fillRect(0, 478, 1280, 7);
  ctx.fillStyle = 'rgba(255,205,105,0.10)'; ctx.fillRect(0, 478, 1280, 4);
  for (const px of [70, 330, 590, 850, 1110]) {
    ctx.fillStyle = '#3d2c1c'; ctx.fillRect(px, 500, 14, 60);
    ctx.strokeStyle = 'rgba(190,225,255,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(px + 7, 548, 20, 4, 0, 0, Math.PI); ctx.stroke();
  }
}

function drawHarbor(ctx, s, t) {
  sky(ctx, '#10233f', '#2a4a6b', '#c96f3b', t, false);
  sea(ctx, t, false);
  distantShip(ctx, 560, 394, 0.85, t);
  cottage(ctx, t);
  dock(ctx, t);
  lighthouse(ctx, false, t);
  // Props: crates, barrels, rope coils, draped fishing net, lantern posts.
  crate(ctx, 258, 440, 56, 44); crate(ctx, 268, 402, 46, 40);
  ctx.fillStyle = '#cfd8dc'; // fish tails poking from the top crate
  for (const fx of [282, 296]) { ctx.beginPath(); ctx.moveTo(fx, 402); ctx.lineTo(fx + 5, 388); ctx.lineTo(fx + 11, 402); ctx.closePath(); ctx.fill(); }
  barrel(ctx, 356, 486); barrel(ctx, 724, 488);
  shadow(ctx, 552, 518, 22);
  ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 4;
  for (const rr of [16, 11, 6]) { ctx.beginPath(); ctx.ellipse(552, 512, rr, rr * 0.45, 0, 0, 7); ctx.stroke(); }
  ctx.strokeStyle = '#a98f63'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(552, 512, 13.5, 6, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(770, 522, 13, 6, 0, 0, 7); ctx.stroke();
  // Fishing net sagging between two posts, with cork floats along the top rope.
  ctx.fillStyle = '#3d2c1c'; ctx.fillRect(742, 424, 8, 66); ctx.fillRect(846, 424, 8, 66);
  ctx.strokeStyle = 'rgba(215,230,240,0.8)'; ctx.lineWidth = 1.8;
  for (let i = 0; i <= 6; i++) {
    const x = 746 + i * 17.5, sag = Math.sin((i / 6) * Math.PI) * 16;
    ctx.beginPath(); ctx.moveTo(x, 428); ctx.lineTo(x, 472 + sag * 0.4); ctx.stroke();
  }
  for (let j = 0; j <= 3; j++) {
    ctx.beginPath(); ctx.moveTo(746, 432 + j * 13);
    ctx.quadraticCurveTo(798, 448 + j * 13, 850, 432 + j * 13); ctx.stroke();
  }
  ctx.fillStyle = '#e0a458';
  for (let i = 0; i <= 6; i++) { const x = 746 + i * 17.5, sag = Math.sin((i / 6) * Math.PI) * 16; ctx.beginPath(); ctx.arc(x, 430 + sag * 0.55, 3.4, 0, 7); ctx.fill(); }
  lanternPost(ctx, 330, 490, t);
  lanternPost(ctx, 866, 492, t);
  // Fish bucket on the dock.
  ctx.fillStyle = '#5f7484'; ctx.beginPath(); ctx.moveTo(148, 492); ctx.lineTo(156, 460); ctx.lineTo(200, 460); ctx.lineTo(208, 492); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#42586a'; ctx.fillRect(152, 453, 52, 10);
  ctx.strokeStyle = '#8fa5b5'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(178, 456, 22, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.fillStyle = '#cfd8dc'; ctx.beginPath(); ctx.ellipse(174, 448, 19, 7.5, -0.3, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(189, 445); ctx.lineTo(205, 431); ctx.lineTo(206, 450); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#aebfc9'; ctx.beginPath(); ctx.ellipse(166, 452, 12, 5, 0.25, 0, 7); ctx.fill();
  ctx.fillStyle = '#14202e'; ctx.beginPath(); ctx.arc(163, 446, 2.6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7d94a6'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(178, 443); ctx.quadraticCurveTo(182, 448, 178, 453); ctx.stroke();
  if (!s.memory.tookOil) {
    ctx.fillStyle = '#c0392b'; ctx.fillRect(890, 450, 34, 30);
    ctx.beginPath(); ctx.moveTo(890, 450); ctx.lineTo(908, 434); ctx.lineTo(916, 434); ctx.lineTo(924, 450); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8e2f20'; ctx.fillRect(890, 472, 34, 8);
    ctx.fillStyle = '#f4ecd8'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText('OIL', 907, 470);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(894, 454, 5, 22);
  }
  // Gull post with crossbar and a hanging rope.
  ctx.fillStyle = '#4a3626'; ctx.fillRect(466, 402, 14, 88);
  ctx.fillRect(448, 410, 50, 7);
  ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(492, 414); ctx.quadraticCurveTo(498, 436, 490, 452); ctx.stroke();
  shadow(ctx, 474, 490, 26);
  drawGull(ctx, 474, 402, t, s.memory.fedGull);
  if (s.memory.fedGull && !s.memory.gotKey) {
    const gl = 0.6 + Math.sin(t * 4) * 0.4;
    ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(502, 494, 8, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(509, 494); ctx.lineTo(529, 494); ctx.moveTo(522, 494); ctx.lineTo(522, 502); ctx.stroke();
    ctx.fillStyle = `rgba(255,233,168,${gl})`;
    ctx.fillRect(496, 480, 3, 12); ctx.fillRect(491, 484, 12, 3);
  }
  drawBram(ctx, 660, 500, t);
  drawCat(ctx, s.catX, 512, s.catDir, s.walkPhase, s.walking);
  // Foreground silhouettes for depth.
  ctx.fillStyle = 'rgba(6,14,26,0.85)';
  ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(0, 528); ctx.lineTo(70, 540); ctx.lineTo(120, 560); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1280, 560); ctx.lineTo(1280, 524); ctx.lineTo(1206, 538); ctx.lineTo(1158, 560); ctx.closePath(); ctx.fill();
  title(ctx, 'THE LAST LIGHTHOUSE CAT');
}

function drawLampRoom(ctx, s, t) {
  // Warm paneled walls with a soft glow around the lens.
  const wg = ctx.createLinearGradient(0, 0, 0, 560);
  wg.addColorStop(0, '#232c44'); wg.addColorStop(1, '#1a2436');
  ctx.fillStyle = wg; ctx.fillRect(0, 0, 1280, 560);
  ctx.strokeStyle = 'rgba(244,236,216,0.06)'; ctx.lineWidth = 2;
  for (let x = 0; x <= 1280; x += 86) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 470); ctx.stroke(); }
  ctx.fillStyle = '#2c3752'; ctx.fillRect(0, 452, 1280, 20); // wainscot rail
  const lit = s.memory.litLamp;
  const glow = ctx.createRadialGradient(660, 260, 30, 660, 260, 430);
  glow.addColorStop(0, lit ? 'rgba(255,200,100,0.34)' : 'rgba(255,190,100,0.13)');
  glow.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, 1280, 560);
  // Floor boards and a patterned rug under the lens.
  ctx.fillStyle = '#24334c'; ctx.fillRect(0, 470, 1280, 90);
  ctx.strokeStyle = 'rgba(244,236,216,0.14)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(i * 160, 470); ctx.lineTo(i * 160 - 46, 560); ctx.stroke(); }
  ctx.fillStyle = '#7a3040'; ctx.beginPath(); ctx.ellipse(660, 520, 240, 30, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(660, 520, 222, 24, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(660, 520, 150, 15, 0, 0, 7); ctx.stroke();
  // Window: night sea, moon, the approaching ship, curtains.
  ctx.fillStyle = '#0e2a44'; ctx.fillRect(90, 70, 300, 220);
  const r = rng(5);
  ctx.fillStyle = 'rgba(255,250,230,0.8)';
  for (let i = 0; i < 26; i++) ctx.fillRect(98 + r() * 284, 78 + r() * 110, 2, 2);
  ctx.fillStyle = '#f7ead0'; ctx.beginPath(); ctx.arc(140, 110, 14, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(247,234,208,0.2)'; ctx.beginPath(); ctx.arc(140, 110, 24, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(190,225,255,0.4)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { const y = 252 + i * 10, off = Math.sin(t * 0.9 + i) * 8; ctx.beginPath(); ctx.moveTo(104 + off, y); ctx.lineTo(376 + off, y); ctx.stroke(); }
  distantShip(ctx, 292, 238, 0.62, t);
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 9; ctx.strokeRect(90, 70, 300, 220);
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(240, 70); ctx.lineTo(240, 290); ctx.moveTo(90, 180); ctx.lineTo(390, 180); ctx.stroke();
  ctx.fillStyle = '#7a3040';
  ctx.beginPath(); ctx.moveTo(90, 70); ctx.lineTo(126, 70); ctx.quadraticCurveTo(112, 180, 124, 290); ctx.lineTo(90, 290); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(390, 70); ctx.lineTo(354, 70); ctx.quadraticCurveTo(368, 180, 356, 290); ctx.lineTo(390, 290); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6b42'; ctx.fillRect(84, 60, 312, 8);
  // Shelves with jars, books and a spare lamp.
  for (const sy of [150, 212]) {
    ctx.fillStyle = '#5a4030'; ctx.fillRect(424, sy, 118, 8);
    ctx.fillRect(432, sy + 8, 6, 12); ctx.fillRect(528, sy + 8, 6, 12);
  }
  const jarCols = ['#7fb3d5', '#d9a441', '#8fbc8f', '#c96f8a'];
  jarCols.forEach((c, i) => {
    ctx.fillStyle = c; ctx.fillRect(432 + i * 26, 124, 18, 26);
    ctx.fillStyle = '#4a3620'; ctx.fillRect(434 + i * 26, 119, 14, 6);
  });
  const bookCols = ['#b3402e', '#31445e', '#3f6b4f', '#d9a441', '#7a3040'];
  bookCols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(430 + i * 15, 178, 12, 34); });
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2.5; ctx.strokeRect(518, 182, 16, 24);
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(526, 194, 4, 0, 7); ctx.fill();
  // Pinned sea chart with coastline, compass rose and pins.
  ctx.fillStyle = '#e9dcbc'; ctx.fillRect(798, 82, 132, 108);
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 3; ctx.strokeRect(798, 82, 132, 108);
  ctx.strokeStyle = '#5a7a9a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(806, 160); ctx.quadraticCurveTo(840, 120, 866, 138); ctx.quadraticCurveTo(892, 156, 922, 118); ctx.stroke();
  ctx.strokeStyle = '#b3402e'; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(812, 176); ctx.quadraticCurveTo(860, 150, 912, 96); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#b3402e'; ctx.beginPath(); ctx.arc(912, 96, 4, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(828, 106, 10, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(828, 94); ctx.lineTo(828, 118); ctx.moveTo(816, 106); ctx.lineTo(840, 106); ctx.stroke();
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(804, 88, 3.5, 0, 7); ctx.arc(924, 88, 3.5, 0, 7); ctx.fill();
  // Framed painting of the lighthouse, for the right-hand wall.
  ctx.fillStyle = '#5a4030'; ctx.fillRect(962, 104, 84, 64);
  ctx.fillStyle = '#14304e'; ctx.fillRect(968, 110, 72, 52);
  ctx.fillStyle = '#f7ead0'; ctx.beginPath(); ctx.arc(1026, 122, 6, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8e0cc'; ctx.beginPath(); ctx.moveTo(992, 158); ctx.lineTo(997, 126); ctx.lineTo(1011, 126); ctx.lineTo(1016, 158); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b3402e'; ctx.fillRect(995, 138, 18, 8);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(999, 118, 10, 8);
  ctx.strokeStyle = 'rgba(255,233,168,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(1004, 122); ctx.lineTo(976, 134); ctx.stroke();
  ctx.strokeStyle = 'rgba(190,225,255,0.5)';
  ctx.beginPath(); ctx.moveTo(972, 156); ctx.lineTo(1036, 156); ctx.stroke();
  // Wall clock.
  ctx.fillStyle = '#e9dcbc'; ctx.beginPath(); ctx.arc(1146, 116, 30, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = '#22344a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1146, 116); ctx.lineTo(1146, 96); ctx.moveTo(1146, 116); ctx.lineTo(1160, 124); ctx.stroke();
  // Hanging lantern from the ceiling beam.
  ctx.fillStyle = '#3d2c1c'; ctx.fillRect(0, 0, 1280, 14);
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(478, 14); ctx.lineTo(478, 44); ctx.stroke();
  const lg = ctx.createRadialGradient(478, 58, 3, 478, 58, 52);
  lg.addColorStop(0, 'rgba(255,205,105,0.45)'); lg.addColorStop(1, 'rgba(255,205,105,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(478, 58, 52, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2.5; ctx.strokeRect(468, 46, 20, 26);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(471, 49, 14, 20);
  // The great lens: layered prisms, reflections, flame when lit.
  ctx.fillStyle = '#31445e'; ctx.fillRect(556, 420, 208, 56);
  ctx.fillStyle = '#3d5474'; ctx.fillRect(556, 420, 208, 10);
  ctx.fillStyle = '#8a6b42';
  for (const gx of [588, 732]) { ctx.beginPath(); ctx.arc(gx, 448, 13, 0, 7); ctx.fill(); ctx.fillStyle = '#31445e'; ctx.beginPath(); ctx.arc(gx, 448, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#8a6b42'; }
  ctx.fillRect(598, 384, 124, 38);
  ctx.fillStyle = '#a8845a'; ctx.fillRect(598, 384, 124, 8);
  const g = ctx.createRadialGradient(640, 240, 16, 660, 260, 150);
  g.addColorStop(0, lit ? '#fff6d8' : (s.memory.cleanedLens ? '#cfe4f4' : '#93a5b4'));
  g.addColorStop(0.55, lit ? '#ffd76a' : (s.memory.cleanedLens ? '#8fb4d4' : '#5d7488'));
  g.addColorStop(1, lit ? '#ff9d3d' : '#33475e');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(660, 258, 106, 136, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,32,46,0.5)'; ctx.lineWidth = 4;
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.ellipse(660, 258, 106 - Math.abs(i) * 16, 136, 0, 0, 7); ctx.stroke(); }
  for (const hy of [-84, -42, 0, 42, 84]) { ctx.beginPath(); ctx.ellipse(660, 258 + hy, 100, 14, 0, 0, Math.PI); ctx.stroke(); }
  // Bright reflection arcs.
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(660, 258, 84, 112, 0, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(660, 258, 58, 84, 0, Math.PI * 1.15, Math.PI * 1.4); ctx.stroke();
  if (!s.memory.cleanedLens) {
    ctx.fillStyle = 'rgba(220,230,238,0.34)'; ctx.beginPath(); ctx.ellipse(626, 226, 62, 84, 0.4, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(220,230,238,0.2)'; ctx.beginPath(); ctx.ellipse(700, 300, 44, 60, -0.3, 0, 7); ctx.fill();
  }
  if (lit) {
    const fl = 1 + Math.sin(t * 9) * 0.12;
    ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.ellipse(660, 262, 15 * fl, 30 * fl, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(660, 272, 8, 16 * fl, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,233,168,0.22)'; ctx.beginPath(); ctx.arc(660, 258, 196, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#f4ecd8'; ctx.font = '17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(lit ? 'the lamp burns' : (s.memory.filledLamp ? 'oil in — lens ' + (s.memory.cleanedLens ? 'clean' : 'still fogged') : 'the lamp is dry'), 660, 492);
  // Telescope with brass rings and a star chart on the floor.
  ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(982, 322); ctx.lineTo(948, 428); ctx.moveTo(982, 322); ctx.lineTo(1016, 428); ctx.moveTo(982, 322); ctx.lineTo(982, 428); ctx.stroke();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(940, 338); ctx.lineTo(1058, 252); ctx.stroke();
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(1018, 282); ctx.lineTo(1030, 273); ctx.stroke();
  ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(928, 348); ctx.lineTo(946, 334); ctx.stroke();
  ctx.fillStyle = '#cfc0a0'; ctx.save(); ctx.translate(956, 488); ctx.rotate(-0.08); ctx.fillRect(-27, -9, 54, 18); ctx.restore();
  // Drawer cabinet with two drawers, a mug and a rolled chart on top.
  ctx.fillStyle = '#5a4030'; ctx.fillRect(1080, 376, 142, 94);
  ctx.fillStyle = '#6e5138'; ctx.fillRect(1080, 376, 142, 10);
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2;
  ctx.strokeRect(1094, 396, 114, 30); ctx.strokeRect(1094, 432, 114, 30);
  ctx.fillStyle = '#ffc456';
  ctx.beginPath(); ctx.arc(1151, 411, 5, 0, 7); ctx.arc(1151, 447, 5, 0, 7); ctx.fill();
  ctx.fillStyle = '#b3402e'; ctx.fillRect(1100, 356, 20, 20);
  ctx.strokeStyle = '#b3402e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(1124, 366, 6, -1.2, 1.2); ctx.stroke();
  ctx.fillStyle = '#e9dcbc'; ctx.save(); ctx.translate(1178, 366); ctx.rotate(0.2); ctx.fillRect(-26, -6, 52, 12); ctx.restore();
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(1162, 356); ctx.lineTo(1166, 378); ctx.stroke();
  // Stairs down with a railing and warm light below.
  ctx.fillStyle = '#31445e'; ctx.fillRect(28, 376, 94, 94);
  ctx.fillStyle = 'rgba(255,190,100,0.16)'; ctx.fillRect(28, 440, 94, 30);
  ctx.fillStyle = '#24334c'; for (let i = 0; i < 4; i++) ctx.fillRect(36, 392 + i * 18, 78, 9);
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(34, 420); ctx.lineTo(116, 386); ctx.stroke();
  ctx.fillStyle = '#f4ecd8'; ctx.font = '14px system-ui'; ctx.fillText('▼ down', 75, 500);
  drawCat(ctx, s.catX, 512, s.catDir, s.walkPhase, s.walking);
  title(ctx, 'THE LAMP ROOM');
}

function drawEnding(ctx, s, t) {
  sky(ctx, '#081426', '#14304e', '#2a4a6b', t, true);
  // A shooting star, clear of the title and objective text.
  ctx.strokeStyle = 'rgba(255,250,230,0.7)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(168, 152); ctx.lineTo(226, 180); ctx.stroke();
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(226, 180, 3, 0, 7); ctx.fill();
  sea(ctx, t, true);
  dock(ctx, t);
  cottage(ctx, t);
  lanternPost(ctx, 330, 490, t);
  lanternPost(ctx, 866, 492, t);
  lighthouse(ctx, true, t);
  // The ship, safe past the rocks: lit portholes, rigging, foam wake.
  ctx.save(); ctx.translate(392, 446);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-118, 16); ctx.quadraticCurveTo(-60, 6 + Math.sin(t * 1.6) * 3, -6, 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-140, 26); ctx.quadraticCurveTo(-60, 16, 30, 24); ctx.stroke();
  ctx.fillStyle = '#0d2036';
  ctx.beginPath(); ctx.moveTo(-116, -16); ctx.lineTo(116, -16); ctx.lineTo(88, 12); ctx.lineTo(-88, 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#16283f'; ctx.fillRect(-70, -34, 62, 18); ctx.fillRect(6, -42, 44, 26);
  ctx.fillStyle = '#ffe9a8';
  for (const px of [-58, -42, -26, 14, 28]) ctx.fillRect(px, -28, 8, 7);
  for (const px of [-80, -52, -24, 4, 32, 60]) { ctx.beginPath(); ctx.arc(px, -4, 4, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#0d2036'; ctx.fillRect(-4, -96, 5, 56); ctx.fillRect(58, -76, 4, 36);
  ctx.strokeStyle = 'rgba(13,32,54,0.95)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-2, -96); ctx.lineTo(-112, -18); ctx.moveTo(-2, -96); ctx.lineTo(112, -18);
  ctx.moveTo(60, -76); ctx.lineTo(-2, -50); ctx.moveTo(60, -76); ctx.lineTo(112, -18); ctx.stroke();
  ctx.fillStyle = '#b3402e'; ctx.beginPath(); ctx.moveTo(1, -96); ctx.lineTo(20, -91); ctx.lineTo(1, -86); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(-2, -100, 4, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,233,168,0.3)'; ctx.beginPath(); ctx.arc(-2, -100, 12, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(18, -56, 18, 12);
  ctx.restore();
  // Dock props in front of the ship, for foreground depth.
  crate(ctx, 258, 440, 56, 44); crate(ctx, 268, 402, 46, 40);
  barrel(ctx, 736, 488);
  shadow(ctx, 552, 518, 22);
  ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 4;
  for (const rr of [16, 11, 6]) { ctx.beginPath(); ctx.ellipse(552, 512, rr, rr * 0.45, 0, 0, 7); ctx.stroke(); }
  // Gulls circling in the beam light.
  gullSilhouette(ctx, 560 + Math.sin(t * 0.5) * 30, 210, 1.1, t * 2.2);
  gullSilhouette(ctx, 640 + Math.cos(t * 0.4) * 26, 250, 0.8, t * 2.7 + 1);
  drawBram(ctx, 660, 500, t);
  drawCat(ctx, s.catX, 512, s.catDir, s.walkPhase, s.walking);
  ctx.fillStyle = 'rgba(6,14,26,0.85)';
  ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(0, 528); ctx.lineTo(70, 540); ctx.lineTo(120, 560); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1280, 560); ctx.lineTo(1280, 524); ctx.lineTo(1206, 538); ctx.lineTo(1158, 560); ctx.closePath(); ctx.fill();
  title(ctx, 'THE LIGHT KEEPS');
}

function title(ctx, text) {
  ctx.fillStyle = 'rgba(8,18,34,0.55)'; ctx.fillRect(24, 18, 470, 44);
  ctx.fillStyle = '#f4ecd8'; ctx.font = 'bold 25px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(text, 40, 49);
}
