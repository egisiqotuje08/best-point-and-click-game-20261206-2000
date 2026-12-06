// scene.js — painted scenes: layered dusk sky, the lighthouse focal point, silhouetted characters.
export function drawScene(ctx, s, t) {
  if (s.scene === 'lamp') return drawLampRoom(ctx, s, t);
  if (s.scene === 'end') return drawEnding(ctx, s, t);
  drawHarbor(ctx, s, t);
}

function sky(ctx, top, mid, bot) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 560);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 70; i++) { const x = (i * 173) % 1280, y = (i * 97) % 260; ctx.fillRect(x, y, 2, 2); }
  ctx.fillStyle = '#f7ead0'; ctx.beginPath(); ctx.arc(620, 78, 28, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(247,234,208,0.18)'; ctx.beginPath(); ctx.arc(620, 78, 46, 0, 7); ctx.fill();
}

function sea(ctx, t, lit) {
  const g = ctx.createLinearGradient(0, 400, 0, 560);
  g.addColorStop(0, '#16405e'); g.addColorStop(1, '#0a2438');
  ctx.fillStyle = g; ctx.fillRect(0, 400, 1280, 160);
  ctx.strokeStyle = 'rgba(190,225,255,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = 420 + i * 16, off = Math.sin(t * 0.7 + i) * 14;
    ctx.beginPath(); ctx.moveTo(40 + off, y); ctx.lineTo(300 + off, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(700 - off, y + 6); ctx.lineTo(980 - off, y + 6); ctx.stroke();
  }
  if (lit) { ctx.fillStyle = 'rgba(255,220,140,0.22)'; ctx.beginPath(); ctx.moveTo(620, 400); ctx.lineTo(760, 400); ctx.lineTo(900, 560); ctx.lineTo(480, 560); ctx.closePath(); ctx.fill(); }
}

function lighthouse(ctx, lit, t) {
  // Tower: the clear focal point of the harbor scene.
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath(); ctx.moveTo(980, 470); ctx.lineTo(1000, 170); ctx.lineTo(1080, 170); ctx.lineTo(1100, 470); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b3402e';
  ctx.beginPath(); ctx.moveTo(992, 300); ctx.lineTo(1088, 300); ctx.lineTo(1093, 370); ctx.lineTo(987, 370); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(998, 205); ctx.lineTo(1082, 205); ctx.lineTo(1085, 250); ctx.lineTo(995, 250); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#22344a'; ctx.fillRect(985, 140, 110, 34); // gallery
  ctx.fillStyle = lit ? '#ffe9a8' : '#5a6b7d'; ctx.fillRect(1008, 100, 64, 42); // lamp glass
  ctx.fillStyle = '#22344a'; ctx.beginPath(); ctx.moveTo(1000, 100); ctx.lineTo(1040, 62); ctx.lineTo(1080, 100); ctx.closePath(); ctx.fill();
  if (lit) {
    const a = Math.PI - 0.3 + Math.sin(t * 0.5) * 0.16; // sweep down across the sea, toward the ship
    const g = ctx.createLinearGradient(1040, 120, 1040 + Math.cos(a) * 760, 120 + Math.sin(a) * 760);
    g.addColorStop(0, 'rgba(255,233,168,0.6)'); g.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(1040, 120);
    ctx.lineTo(1040 + Math.cos(a - 0.1) * 820, 120 + Math.sin(a - 0.1) * 820);
    ctx.lineTo(1040 + Math.cos(a + 0.1) * 820, 120 + Math.sin(a + 0.1) * 820); ctx.closePath(); ctx.fill();
  }
  // Door at the base.
  ctx.fillStyle = '#4a3220'; ctx.fillRect(1018, 400, 46, 70);
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2; ctx.strokeRect(1018, 400, 46, 70);
  ctx.fillStyle = '#ffc456'; ctx.beginPath(); ctx.arc(1056, 436, 4, 0, 7); ctx.fill();
}

export function drawCat(ctx, x, y, dir, phase, walking) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  const bob = walking ? Math.abs(Math.sin(phase)) * 4 : Math.sin(phase * 0.4) * 1.5;
  ctx.translate(0, -bob);
  ctx.strokeStyle = '#e07b2a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  const tail = Math.sin(phase * 0.9) * 7;
  ctx.beginPath(); ctx.moveTo(-24, -28); ctx.quadraticCurveTo(-44, -40, -40, -64 + tail); ctx.stroke(); // tail
  ctx.strokeStyle = '#d96f1e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-40, -64 + tail); ctx.lineTo(-37, -56 + tail); ctx.stroke();
  ctx.fillStyle = '#f08c2e'; ctx.beginPath(); ctx.ellipse(0, -24, 30, 17, 0, 0, 7); ctx.fill(); // body
  ctx.fillStyle = '#d96f1e';
  const leg = walking ? Math.sin(phase) * 9 : 0;
  ctx.fillRect(-20 + leg * 0.4, -12, 7, 14); ctx.fillRect(12 - leg * 0.4, -12, 7, 14);
  ctx.fillRect(-20 - leg * 0.4, -12, 7, 14); ctx.fillRect(12 + leg * 0.4, -12, 7, 14);
  ctx.fillStyle = '#f08c2e'; ctx.beginPath(); ctx.arc(28, -38, 15, 0, 7); ctx.fill(); // head
  ctx.beginPath(); ctx.moveTo(18, -48); ctx.lineTo(21, -62); ctx.lineTo(28, -50); ctx.closePath(); ctx.fill(); // ears
  ctx.beginPath(); ctx.moveTo(30, -50); ctx.lineTo(38, -62); ctx.lineTo(40, -47); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.ellipse(34, -32, 7, 5, 0, 0, 7); ctx.fill(); // muzzle
  ctx.fillStyle = '#14202e'; ctx.beginPath(); ctx.arc(33, -40, 2.6, 0, 7); ctx.fill(); // eye
  ctx.fillStyle = '#b3402e'; ctx.fillRect(16, -28, 14, 5); // collar
  ctx.fillStyle = '#ffc456'; ctx.beginPath(); ctx.arc(24, -21, 3.5, 0, 7); ctx.fill(); // bell
  ctx.restore();
}

export function drawBram(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#22344a'; ctx.fillRect(-15, 0, 12, 26); ctx.fillRect(4, 0, 12, 26); // legs
  ctx.fillStyle = '#31445e'; ctx.fillRect(-18, -60, 36, 62); // coat
  ctx.fillStyle = '#ffc456'; ctx.fillRect(-18, -34, 36, 4); // coat trim
  const sway = Math.sin(t * 1.2) * 3;
  ctx.fillStyle = '#31445e';
  ctx.fillRect(-26, -56 + sway, 9, 36); ctx.fillRect(17, -56 - sway, 9, 36); // arms
  ctx.fillStyle = '#e8b98a'; ctx.beginPath(); ctx.arc(0, -72, 14, 0, 7); ctx.fill(); // face
  ctx.fillStyle = '#e8e0cc'; ctx.beginPath(); ctx.arc(0, -64, 11, 0.1 * Math.PI, 0.9 * Math.PI); ctx.fill(); // beard
  ctx.fillStyle = '#14202e'; ctx.beginPath(); ctx.arc(-5, -74, 2, 0, 7); ctx.arc(5, -74, 2, 0, 7); ctx.fill(); // eyes
  ctx.fillStyle = '#b3402e'; ctx.beginPath(); ctx.arc(0, -80, 15, Math.PI, 0); ctx.fill(); ctx.fillRect(-18, -82, 36, 5); // cap
  // Lantern in his right hand.
  const lx = 24, ly = -14 - sway;
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2.5; ctx.strokeRect(lx - 6, ly - 8, 12, 15);
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(lx, ly, 3.5, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,196,86,0.2)'; ctx.beginPath(); ctx.arc(lx, ly, 15, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawGull(ctx, x, y, t, fed) {
  ctx.save(); ctx.translate(x, y);
  const hop = fed ? Math.abs(Math.sin(t * 3)) * 4 : 0; ctx.translate(0, -hop);
  ctx.fillStyle = '#eef2f5'; ctx.beginPath(); ctx.ellipse(0, -12, 20, 11, -0.2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(17, -20, 8, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff8f3d'; ctx.beginPath(); ctx.moveTo(24, -20); ctx.lineTo(36, -17); ctx.lineTo(24, -15); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#14202e'; ctx.beginPath(); ctx.arc(19, -21, 2, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c8d2da'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-6, -16); ctx.quadraticCurveTo(-18, -26, -26, -14); ctx.stroke();
  ctx.restore();
}

function drawHarbor(ctx, s, t) {
  sky(ctx, '#10233f', '#2a4a6b', '#c96f3b');
  sea(ctx, t, false);
  ctx.fillStyle = '#1c2f45'; ctx.fillRect(0, 462, 1280, 98); // shore
  ctx.fillStyle = '#2a415c';
  ctx.beginPath(); ctx.moveTo(880, 470); ctx.lineTo(960, 420); ctx.lineTo(1120, 420); ctx.lineTo(1180, 470); ctx.closePath(); ctx.fill(); // rock
  lighthouse(ctx, false, t);
  // Dock planks + bucket + oil can props.
  ctx.fillStyle = '#5a4030'; ctx.fillRect(60, 486, 300, 14);
  ctx.fillStyle = '#6e5138'; for (let i = 0; i < 6; i++) ctx.fillRect(70 + i * 50, 486, 6, 14);
  ctx.fillStyle = '#5f7484'; ctx.beginPath(); ctx.moveTo(150, 486); ctx.lineTo(157, 458); ctx.lineTo(199, 458); ctx.lineTo(206, 486); ctx.closePath(); ctx.fill(); // bucket
  ctx.fillStyle = '#42586a'; ctx.fillRect(154, 452, 48, 9); // rim
  ctx.fillStyle = '#cfd8dc'; ctx.beginPath(); ctx.ellipse(174, 450, 13, 5, -0.3, 0, 7); ctx.fill(); // fish body
  ctx.beginPath(); ctx.moveTo(185, 448); ctx.lineTo(197, 438); ctx.lineTo(198, 452); ctx.closePath(); ctx.fill(); // fish tail
  ctx.fillStyle = '#14202e'; ctx.beginPath(); ctx.arc(166, 449, 2, 0, 7); ctx.fill();
  if (!s.memory.tookOil) {
    ctx.fillStyle = '#c0392b'; ctx.fillRect(892, 452, 30, 26);
    ctx.beginPath(); ctx.moveTo(892, 452); ctx.lineTo(908, 438); ctx.lineTo(914, 438); ctx.lineTo(922, 452); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4ecd8'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText('OIL', 907, 470);
  }
  // Gull post.
  ctx.fillStyle = '#5a4030'; ctx.fillRect(468, 400, 12, 80);
  drawGull(ctx, 474, 402, t, s.memory.fedGull);
  if (s.memory.fedGull && !s.memory.gotKey) { // dropped brass key glints by the post
    ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(500, 492, 7, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(506, 492); ctx.lineTo(524, 492); ctx.moveTo(518, 492); ctx.lineTo(518, 499); ctx.stroke();
  }
  drawBram(ctx, 660, 500, t);
  drawCat(ctx, s.catX, 512, s.catDir, s.walkPhase, s.walking);
  title(ctx, 'THE LAST LIGHTHOUSE CAT');
}

function drawLampRoom(ctx, s, t) {
  ctx.fillStyle = '#1a2436'; ctx.fillRect(0, 0, 1280, 560);
  ctx.fillStyle = '#24334c'; ctx.fillRect(0, 470, 1280, 90); // floor
  ctx.strokeStyle = 'rgba(244,236,216,0.12)'; ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(i * 170, 470); ctx.lineTo(i * 170 - 40, 560); ctx.stroke(); }
  // Window with the sea and the approaching ship.
  ctx.fillStyle = '#0e2a44'; ctx.fillRect(90, 70, 300, 220);
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 8; ctx.strokeRect(90, 70, 300, 220);
  ctx.fillStyle = '#f7ead0'; ctx.beginPath(); ctx.arc(140, 110, 14, 0, 7); ctx.fill();
  ctx.fillStyle = '#0a1c30'; ctx.beginPath(); ctx.moveTo(250, 240); ctx.lineTo(340, 240); ctx.lineTo(326, 258); ctx.lineTo(262, 258); ctx.closePath(); ctx.fill(); // ship hull
  ctx.fillRect(288, 214, 8, 26); ctx.fillStyle = '#ffe9a8'; ctx.fillRect(282, 206, 20, 8);
  ctx.strokeStyle = 'rgba(190,225,255,0.4)'; ctx.beginPath(); ctx.moveTo(110, 268); ctx.lineTo(370, 268); ctx.stroke();
  // The great lens: focal point.
  const lit = s.memory.litLamp;
  ctx.fillStyle = '#31445e'; ctx.fillRect(560, 420, 200, 54); // pedestal
  ctx.fillStyle = '#8a6b42'; ctx.fillRect(600, 386, 120, 36); // lamp base
  const g = ctx.createRadialGradient(660, 260, 20, 660, 260, 150);
  g.addColorStop(0, lit ? '#fff3c4' : (s.memory.cleanedLens ? '#bcd6ea' : '#7d8a96'));
  g.addColorStop(1, lit ? '#ff9d3d' : '#3d546e');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(660, 260, 105, 135, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,32,46,0.55)'; ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(660, 260, 105 - Math.abs(i) * 18, 135, 0, 0, 7); ctx.stroke(); }
  if (!s.memory.cleanedLens) { ctx.fillStyle = 'rgba(220,230,238,0.35)'; ctx.beginPath(); ctx.ellipse(630, 230, 60, 80, 0.4, 0, 7); ctx.fill(); } // salt fog
  if (lit) { ctx.fillStyle = 'rgba(255,233,168,0.3)'; ctx.beginPath(); ctx.arc(660, 260, 190, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#f4ecd8'; ctx.font = '16px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(lit ? 'the lamp burns' : (s.memory.filledLamp ? 'oil in — lens ' + (s.memory.cleanedLens ? 'clean' : 'still fogged') : 'the lamp is dry'), 660, 500);
  // Telescope + drawer.
  ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(982, 322); ctx.lineTo(948, 428); ctx.moveTo(982, 322); ctx.lineTo(1016, 428); ctx.moveTo(982, 322); ctx.lineTo(982, 428); ctx.stroke();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(940, 338); ctx.lineTo(1058, 252); ctx.stroke();
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(930, 346); ctx.lineTo(946, 334); ctx.stroke();
  ctx.fillStyle = '#5a4030'; ctx.fillRect(1080, 380, 140, 90);
  ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 2; ctx.strokeRect(1094, 398, 112, 34);
  ctx.fillStyle = '#ffc456'; ctx.beginPath(); ctx.arc(1150, 415, 5, 0, 7); ctx.fill();
  // Stairs back down.
  ctx.fillStyle = '#31445e'; ctx.fillRect(30, 380, 90, 90);
  ctx.fillStyle = '#24334c'; for (let i = 0; i < 4; i++) ctx.fillRect(38, 396 + i * 18, 74, 8);
  ctx.fillStyle = '#f4ecd8'; ctx.font = '14px system-ui'; ctx.fillText('▼ down', 75, 500);
  drawCat(ctx, s.catX, 512, s.catDir, s.walkPhase, s.walking);
  title(ctx, 'THE LAMP ROOM');
}

function drawEnding(ctx, s, t) {
  sky(ctx, '#081426', '#14304e', '#2a4a6b');
  sea(ctx, t, true);
  ctx.fillStyle = '#14263c'; ctx.fillRect(0, 462, 1280, 98);
  ctx.fillStyle = '#22344a'; ctx.beginPath(); ctx.moveTo(880, 470); ctx.lineTo(960, 420); ctx.lineTo(1120, 420); ctx.lineTo(1180, 470); ctx.closePath(); ctx.fill();
  lighthouse(ctx, true, t);
  // The ship, safe past the rocks.
  ctx.fillStyle = '#0a1c30'; ctx.beginPath(); ctx.moveTo(300, 430); ctx.lineTo(470, 430); ctx.lineTo(445, 456); ctx.lineTo(325, 456); ctx.closePath(); ctx.fill();
  ctx.fillRect(375, 392, 10, 38); ctx.fillStyle = '#ffe9a8'; ctx.fillRect(360, 380, 40, 12);
  ctx.fillStyle = 'rgba(255,233,168,0.5)'; ctx.beginPath(); ctx.arc(380, 386, 26, 0, 7); ctx.fill();
  drawBram(ctx, 660, 500, t);
  drawCat(ctx, s.catX, 512, s.catDir, s.walkPhase, s.walking);
  title(ctx, 'THE LIGHT KEEPS');
}

function title(ctx, text) {
  ctx.fillStyle = 'rgba(8,18,34,0.55)'; ctx.fillRect(24, 18, 470, 44);
  ctx.fillStyle = '#f4ecd8'; ctx.font = 'bold 25px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(text, 40, 49);
}
