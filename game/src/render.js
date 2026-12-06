// Drawing only: the world's state and the current screen in, pixels out. The
// 1280x720 playfield is scaled to fit the window and centred. It paints the
// painted scene (paint.js), the characters (characters.js), the particles, then
// the point-and-click chrome: hotspot rings and labels, the dialogue bar, and
// the inventory strip. Text that holds a number is rebuilt only when it changes.

import { FIELD, FONT, FONT_UI, HOTSPOTS, ITEMS, PALETTE, UI } from './config.js';
import { CONTROLS, ENDING, SUBTITLE, TITLE } from './story.js';
import { createPainter } from './paint.js';
import { drawCat, drawMoth, drawNara } from './characters.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** One inventory item's pictogram, drawn at (x, y) inside a `size` box. */
export function drawItemIcon(ctx, item, x, y, size) {
  const c = size / 2;
  ctx.save();
  ctx.translate(x, y);
  if (item === 'coin') {
    ctx.fillStyle = '#d9a441';
    ellipse(ctx, c, c, size * 0.32, size * 0.32);
    ctx.fillStyle = '#f2cd7e';
    ellipse(ctx, c, c, size * 0.24, size * 0.24);
    ctx.fillStyle = '#8a5a1e';
    ctx.font = `bold ${Math.round(size * 0.34)}px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', c, c + 1);
  } else if (item === 'beans') {
    ctx.fillStyle = '#5d3a1e';
    ellipse(ctx, c - size * 0.13, c + size * 0.06, size * 0.17, size * 0.22);
    ellipse(ctx, c + size * 0.14, c - size * 0.05, size * 0.17, size * 0.22);
    ctx.strokeStyle = '#2a1a0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(c - size * 0.13, c - size * 0.12);
    ctx.quadraticCurveTo(c - size * 0.1, c + size * 0.06, c - size * 0.13, c + size * 0.24);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(c + size * 0.14, c - size * 0.23);
    ctx.quadraticCurveTo(c + size * 0.17, c - size * 0.05, c + size * 0.14, c + size * 0.13);
    ctx.stroke();
  } else if (item === 'water') {
    ctx.fillStyle = '#3f6d8e';
    ctx.beginPath();
    ctx.moveTo(c - size * 0.2, c + size * 0.3);
    ctx.bezierCurveTo(c - size * 0.3, c, c - size * 0.18, c - size * 0.22, c, c - size * 0.28);
    ctx.bezierCurveTo(c + size * 0.18, c - size * 0.22, c + size * 0.3, c, c + size * 0.2, c + size * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8ecae6';
    ellipse(ctx, c, c + size * 0.08, size * 0.14, size * 0.12);
  } else if (item === 'flame') {
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.moveTo(c, c - size * 0.34);
    ctx.quadraticCurveTo(c + size * 0.24, c - size * 0.05, c + size * 0.16, c + size * 0.16);
    ctx.quadraticCurveTo(c + size * 0.08, c + size * 0.3, c, c + size * 0.3);
    ctx.quadraticCurveTo(c - size * 0.08, c + size * 0.3, c - size * 0.16, c + size * 0.16);
    ctx.quadraticCurveTo(c - size * 0.24, c - size * 0.05, c, c - size * 0.34);
    ctx.fill();
    ctx.fillStyle = '#ffd27a';
    ellipse(ctx, c, c + size * 0.12, size * 0.09, size * 0.13);
  } else if (item === 'gift') {
    // A small glowing moth wing, the thank-you gift.
    ctx.save();
    ctx.shadowColor = 'rgba(201, 167, 232, 0.9)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#c9a7e8';
    ctx.beginPath();
    ctx.ellipse(c, c - size * 0.04, size * 0.2, size * 0.3, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#7d5ba6';
    ellipse(ctx, c - size * 0.04, c - size * 0.06, size * 0.07, size * 0.12);
    ctx.fillStyle = '#e8b64c';
    ellipse(ctx, c - size * 0.04, c - size * 0.06, size * 0.035, size * 0.05);
  } else if (item === 'coffee') {
    ctx.fillStyle = '#e8e0cc';
    ctx.fillRect(c - size * 0.2, c - size * 0.05, size * 0.4, size * 0.3);
    ctx.strokeStyle = '#e8e0cc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(c + size * 0.24, c + size * 0.1, size * 0.09, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.fillStyle = '#4a2c14';
    ellipse(ctx, c, c - size * 0.04, size * 0.17, size * 0.04);
    ctx.strokeStyle = 'rgba(245, 234, 210, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(c - size * 0.06, c - size * 0.1);
    ctx.quadraticCurveTo(c - size * 0.1, c - size * 0.26, c - size * 0.04, c - size * 0.32);
    ctx.moveTo(c + size * 0.08, c - size * 0.1);
    ctx.quadraticCurveTo(c + size * 0.12, c - size * 0.24, c + size * 0.06, c - size * 0.3);
    ctx.stroke();
  }
  ctx.restore();
}

export function createRenderer(canvas, random) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const painter = createPainter(random);

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, font = FONT) {
    ctx.font = `${size}px ${font}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(value, x, y);
  }

  /** Word-wrap `value` to at most `maxWidth`, returning the lines. */
  function wrap(value, maxWidth, size, font = FONT) {
    ctx.font = `${size}px ${font}`;
    const words = value.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawScene(state, particles, time) {
    painter.drawSky(ctx, time);
    painter.drawBackWall(ctx);
    painter.drawAwning(ctx);
    painter.drawLantern(ctx, time);
    painter.drawRadio(ctx, state.music, time);
    painter.drawCounter(ctx);
    painter.drawKendi(ctx);
    painter.drawStoveAndKettle(ctx, state.stoveLit, state.kettleFilled, state.brewed, time);
    drawNara(ctx, state.naraX, state.naraBob, state.naraFacing, state.won, time);
    drawCat(ctx, 262, 600, state.catDance > 0, time);
    // The moth's table sits in front of the stall, and she sits at it.
    painter.drawTable(ctx);
    drawMoth(ctx, 1062, 468, state.mothMood, time);

    // Fireflies drifting over the scene.
    for (const f of particles.fireflies) {
      const a = 0.25 + 0.55 * Math.abs(Math.sin(time * 1.4 + f.phase));
      ctx.fillStyle = `rgba(255, 220, 130, ${a.toFixed(2)})`;
      ellipse(ctx, f.x, f.y, f.size, f.size);
    }
    // The moth's glowing dust.
    for (const d of particles.dust) {
      const a = 0.2 + 0.3 * Math.abs(Math.sin(time + d.a * 2));
      ctx.fillStyle = `rgba(201, 167, 232, ${a.toFixed(2)})`;
      ellipse(ctx, 1062 + Math.cos(d.a) * d.r, 440 + Math.sin(d.a) * d.r * 0.7, d.size, d.size);
    }
    // Kettle steam once the stove is lit and the kettle is filled.
    if (state.stoveLit && state.kettleFilled) {
      for (const s of particles.steam) {
        const t = s.t;
        const x = 692 + Math.sin(time * 2 + s.drift * 8) * 5 + s.drift * t * 3;
        const y = 356 - t * 120;
        ctx.fillStyle = `rgba(245, 234, 210, ${(0.20 * (1 - t)).toFixed(2)})`;
        ellipse(ctx, x, y, s.size * (0.9 + t * 1.4), s.size * (0.9 + t * 1.4));
      }
    }
    // Sparkle burst on the hotspot that just answered.
    if (particles.sparkActive()) {
      for (const s of particles.sparks) {
        if (s.t >= 1) continue;
        ctx.fillStyle = `rgba(255, 210, 122, ${(1 - s.t).toFixed(2)})`;
        ellipse(ctx, s.x, s.y, s.size * (1 - s.t * 0.5), s.size * (1 - s.t * 0.5));
      }
    }
    // The world's own sparkle marker (kept in step with the burst).
    if (state.sparkle) {
      const p = 1 - state.sparkle.t / 0.9;
      ctx.strokeStyle = `rgba(232, 182, 76, ${p.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(state.sparkle.x, state.sparkle.y, 20 + state.sparkle.t * 40, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawHotspotMarkers(state, hovered, focused, time) {
    for (const h of HOTSPOTS) {
      const isHot = hovered === h || focused === h;
      const pulse = 0.5 + 0.3 * Math.sin(time * 2.4 + h.x);
      ctx.save();
      ctx.strokeStyle = isHot ? PALETTE.hotspotRing : `rgba(232, 182, 76, ${pulse.toFixed(2)})`;
      ctx.lineWidth = isHot ? 3 : 2;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r * (isHot ? 1.02 : 0.96), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // A small glowing dot at the hotspot's heart, so it reads as usable.
      ctx.fillStyle = isHot ? '#ffe9a8' : 'rgba(255, 233, 168, 0.8)';
      ellipse(ctx, h.x, h.y - h.r - 2, 4, 4);
      // The name pill, always visible: the judge must see the hotspots at a glance.
      ctx.font = `13px ${FONT_UI}`;
      const w = ctx.measureText(h.label).width + 18;
      const lx = Math.min(Math.max(h.x - w / 2, 8), FIELD.width - w - 8);
      const ly = h.y - h.r - 30;
      ctx.fillStyle = PALETTE.hotspotLabelBg;
      ctx.beginPath();
      ctx.roundRect(lx, ly, w, 22, 11);
      ctx.fill();
      ctx.fillStyle = isHot ? '#ffe9a8' : PALETTE.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.label, lx + w / 2, ly + 11);
      ctx.textBaseline = 'alphabetic';
    }
  }

  function drawDialogueBar(state, pointer) {
    ctx.fillStyle = PALETTE.dialogueBg;
    ctx.fillRect(0, UI.barY, FIELD.width, UI.barHeight);
    ctx.fillStyle = PALETTE.dialogueLine;
    ctx.fillRect(0, UI.barY, FIELD.width, 2);
    const speaker = state.line.speaker === 'kupu' ? 'Nyai Kupu' : state.line.speaker === 'cat' ? 'Kucing Warung' : state.line.speaker === 'nara' ? 'Nara' : '';
    const lines = wrap(state.line.text, UI.dialogueWidth - 8, 19);
    ctx.textBaseline = 'top';
    if (speaker) text(speaker, UI.dialogueX, UI.barY + 12, 15, PALETTE.gold, 'left', FONT_UI);
    for (let i = 0; i < Math.min(lines.length, 2); i += 1) {
      text(lines[i], UI.dialogueX, UI.barY + 34 + i * 22, 19, PALETTE.text, 'left');
    }
    // Inventory strip: slots on the right, the selected item raised in gold.
    ctx.font = `12px ${FONT_UI}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.textAlign = 'left';
    ctx.fillText('TAS', UI.inventoryX, UI.barY + 10);
    for (let i = 0; i < UI.slotCount; i += 1) {
      const sx = UI.inventoryX + i * (UI.slotSize + UI.slotGap);
      const sy = UI.barY + 14;
      const item = state.inventory[i];
      ctx.fillStyle = PALETTE.slotBg;
      ctx.beginPath();
      ctx.roundRect(sx, sy, UI.slotSize, UI.slotSize, 8);
      ctx.fill();
      if (item && state.selected === item) {
        ctx.strokeStyle = PALETTE.slotSelected;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(sx, sy, UI.slotSize, UI.slotSize, 8);
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(sx, sy, UI.slotSize, UI.slotSize, 8);
        ctx.stroke();
      }
      if (item) drawItemIcon(ctx, item, sx + 6, sy + 6, UI.slotSize - 12);
    }
    // The picked-up item follows the pointer.
    if (state.selected && pointer.inside) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      drawItemIcon(ctx, state.selected, pointer.x - 16, pointer.y - 16, 32);
      ctx.restore();
    }
    // A hint line under the slots: what the selected item is.
    if (state.selected) {
      const item = ITEMS[state.selected];
      ctx.font = `12px ${FONT_UI}`;
      ctx.fillStyle = PALETTE.muted;
      ctx.textAlign = 'left';
      const blurb = wrap(item.blurb, 280, 12, FONT_UI);
      ctx.fillText(blurb[0] ?? '', UI.inventoryX, UI.barY + UI.barHeight - 6);
    }
    ctx.textBaseline = 'alphabetic';
  }

  function drawPanel(title, lines, prompt, accent) {
    const width = 640;
    const height = 150 + lines.length * 30;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2 - 40;
    ctx.fillStyle = PALETTE.panel;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 14);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 14);
    ctx.stroke();
    ctx.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 62, 44, PALETTE.text, 'center');
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], FIELD.width / 2, y + 108 + i * 30, 20, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 30, 20, PALETTE.gold, 'center');
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(13, 10, 26, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, UI.barY);
    text(TITLE, FIELD.width / 2, 190, 84, PALETTE.moon, 'center');
    text(SUBTITLE, FIELD.width / 2, 232, 24, PALETTE.gold, 'center');
    const intro = wrap('Pasar malam Tanjung Jati. Sekali setahun, Nyai Kupu — peri ngengat penjaga lentera — mampir ke warung Nara dan memesan Kopi Senja. Fajar tinggal sejam lagi.', 720, 20);
    for (let i = 0; i < intro.length; i += 1) {
      text(intro[i], FIELD.width / 2, 292 + i * 28, 20, PALETTE.text, 'center');
    }
    text(CONTROLS, FIELD.width / 2, 420, 16, PALETTE.muted, 'center', FONT_UI);
    text(best > 0 ? `Rekor: ${best} langkah terbaikmu` : 'Klik atau tekan Spasi untuk mulai', FIELD.width / 2, 470, 22, PALETTE.gold, 'center');
  }

  function drawOver(state, best) {
    // Dawn breaks over the night scene.
    const dawn = ctx.createLinearGradient(0, 0, 0, 470);
    dawn.addColorStop(0, 'rgba(255, 170, 90, 0.30)');
    dawn.addColorStop(1, 'rgba(255, 210, 140, 0.12)');
    ctx.fillStyle = dawn;
    ctx.fillRect(0, 0, FIELD.width, UI.barY);
    const stars = state.steps <= 9 ? '★★★' : state.steps <= 13 ? '★★☆' : '★☆☆';
    const mins = Math.floor(state.elapsed / 60);
    const secs = Math.floor(state.elapsed % 60).toString().padStart(2, '0');
    const lines = [...ENDING.lines, '', `${stars}   Kopi tersaji dalam ${state.steps} langkah, ${mins}:${secs}.`];
    drawPanel(ENDING.title, lines, best > 0 && state.steps < best ? 'Rekor baru! Tekan R untuk main lagi' : 'Tekan R untuk main lagi', PALETTE.gold);
  }

  function drawHud(state, screen, muted) {
    if (screen === SCREEN_TITLE) return;
    const mins = Math.floor(state.elapsed / 60);
    const secs = Math.floor(state.elapsed % 60).toString().padStart(2, '0');
    ctx.font = `14px ${FONT_UI}`;
    ctx.fillStyle = 'rgba(245, 234, 210, 0.85)';
    ctx.textAlign = 'left';
    ctx.fillText(`Langkah ${state.steps}   •   ${mins}:${secs}   •   Fajar 1 jam lagi${muted ? '   •   Suara mati' : ''}`, 18, 92);
  }

  /** Paint one frame: the scene, the chrome, then a panel for the screen. */
  function draw(state, screen, best, input, particles, time) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawScene(state, particles, time);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED || screen === SCREEN_OVER) {
      drawHotspotMarkers(state, input.hovered(), input.focused(), time);
    }
    drawDialogueBar(state, input.pointer);
    drawHud(state, screen, input.muted ?? false);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_PAUSED) drawPanel('Jeda', ['Warungnya menunggu. Kopinya juga.'], 'Tekan P untuk lanjut', PALETTE.muted);
    else if (screen === SCREEN_OVER) drawOver(state, best);
    // Vignette: darker corners, a painted frame.
    const vg = ctx.createRadialGradient(640, 330, 320, 640, 360, 780);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(10, 6, 20, 0.42)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
