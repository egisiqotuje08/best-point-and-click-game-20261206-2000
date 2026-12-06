// inventory.js — the inventory strip: drawn item icons, click to select, click a hotspot to use.
import { roundRect } from './dialogue.js';

export const ITEMS = {
  lantern: { name: 'Brass Lantern', verb: 'Use Lantern' },
  rag: { name: 'Polishing Rag', verb: 'Use Rag' },
  fish: { name: 'Silver Fish', verb: 'Give Fish' },
  oil: { name: 'Oil Can', verb: 'Use Oil Can' },
  key: { name: 'Brass Key', verb: 'Use Brass Key' },
  matches: { name: 'Matches', verb: 'Use Matches' },
};

export class Inventory {
  constructor() { this.items = ['lantern', 'rag']; this.selected = null; }
  has(id) { return this.items.includes(id); }
  add(id) { if (!this.has(id)) this.items.push(id); }
  remove(id) { this.items = this.items.filter(i => i !== id); if (this.selected === id) this.selected = null; }
  // slotAt returns the item id under a point, or null.
  slotAt(x, y) {
    if (y < 662 || y > 712) return null;
    const i = Math.floor((x - 150) / 76);
    return i >= 0 && i < this.items.length ? this.items[i] : null;
  }
  draw(ctx) {
    ctx.fillStyle = 'rgba(8,18,34,0.9)'; ctx.fillRect(0, 652, 1280, 68);
    ctx.fillStyle = '#ffc456'; ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('INVENTORY', 24, 692);
    this.items.forEach((id, i) => {
      const x = 150 + i * 76, y = 662;
      ctx.fillStyle = this.selected === id ? '#5a3d12' : '#16283f';
      roundRect(ctx, x, y, 64, 48, 8); ctx.fill();
      ctx.strokeStyle = this.selected === id ? '#ffc456' : 'rgba(244,236,216,0.35)'; ctx.lineWidth = 2; ctx.stroke();
      drawItemIcon(ctx, id, x + 32, y + 24);
    });
    if (this.selected) {
      ctx.fillStyle = '#f4ecd8'; ctx.font = '17px system-ui, sans-serif';
      ctx.fillText(ITEMS[this.selected].name + ' — click a hotspot to use it', 150 + this.items.length * 76 + 14, 692);
    }
  }
}

// drawItemIcon paints one inventory icon with canvas shapes (no image files).
export function drawItemIcon(ctx, id, cx, cy) {
  ctx.save(); ctx.translate(cx, cy);
  if (id === 'lantern') {
    ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 3;
    ctx.strokeRect(-9, -12, 18, 24); ctx.beginPath(); ctx.arc(0, -15, 5, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill();
  } else if (id === 'rag') {
    ctx.fillStyle = '#7fb3d5'; ctx.beginPath();
    ctx.moveTo(-13, 8); ctx.quadraticCurveTo(-6, -10, 2, -4); ctx.quadraticCurveTo(10, -12, 13, 6);
    ctx.quadraticCurveTo(4, 12, -13, 8); ctx.fill();
  } else if (id === 'fish') {
    ctx.fillStyle = '#cfd8dc'; ctx.beginPath(); ctx.ellipse(-2, 0, 13, 6, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(16, -7); ctx.lineTo(16, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.arc(-8, -1, 2, 0, 7); ctx.fill();
  } else if (id === 'oil') {
    ctx.fillStyle = '#c0392b'; ctx.fillRect(-10, -6, 20, 16);
    ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(2, -14); ctx.lineTo(6, -14); ctx.lineTo(10, -6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4ecd8'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText('OIL', 0, 6);
  } else if (id === 'key') {
    ctx.strokeStyle = '#ffc456'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-8, 0, 6, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(14, 0); ctx.moveTo(9, 0); ctx.lineTo(9, 6); ctx.moveTo(14, 0); ctx.lineTo(14, 7); ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(-13, -8, 26, 16);
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(2, -12); ctx.stroke();
    ctx.fillStyle = '#ff8f3d'; ctx.beginPath(); ctx.arc(3, -14, 4, 0, 7); ctx.fill();
  }
  ctx.restore();
}
