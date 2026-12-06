// The painted backdrop: night sky, moon, rooftops, string lights, the stall's
// awning and back wall, the counter, and every prop that is not a character —
// the water jar, the radio, the stove and kettle, the hanging lantern, the
// bean sacks. All of it is drawn with canvas shapes and gradients, no images.

import { FIELD, PALETTE } from './config.js';

export function createPainter(random) {
  // Stars and clouds are seeded once, so every visit paints the same sky.
  const stars = [];
  for (let i = 0; i < 110; i += 1) {
    stars.push({ x: random() * FIELD.width, y: random() * 330, r: 0.6 + random() * 1.6, tw: random() * Math.PI * 2 });
  }
  const clouds = [];
  for (let i = 0; i < 5; i += 1) {
    clouds.push({ x: random() * FIELD.width, y: 40 + random() * 160, s: 60 + random() * 90, v: 3 + random() * 5 });
  }
  const roofWindows = [];
  for (let i = 0; i < 26; i += 1) {
    roofWindows.push({ x: 30 + random() * 1220, y: 392 + random() * 26, lit: random() > 0.35 });
  }

  function ellipse(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSky(ctx, time) {
    const sky = ctx.createLinearGradient(0, 0, 0, 470);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(0.85, PALETTE.skyLow);
    sky.addColorStop(1, PALETTE.horizon);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, 470);

    for (const s of stars) {
      const a = 0.35 + 0.45 * Math.abs(Math.sin(time * 0.7 + s.tw));
      ctx.fillStyle = `rgba(255, 244, 214, ${a.toFixed(2)})`;
      ellipse(ctx, s.x, s.y, s.r, s.r);
    }
    for (const c of clouds) {
      const x = ((c.x + time * c.v) % (FIELD.width + 240)) - 120;
      ctx.fillStyle = 'rgba(120, 100, 170, 0.20)';
      ellipse(ctx, x, c.y, c.s, c.s * 0.32);
      ellipse(ctx, x + c.s * 0.5, c.y + 8, c.s * 0.7, c.s * 0.26);
    }

    // The big moon, low and warm, with a soft halo and two craters.
    ctx.save();
    ctx.shadowColor = PALETTE.moonGlow;
    ctx.shadowBlur = 60;
    ctx.fillStyle = PALETTE.moon;
    ellipse(ctx, 1060, 108, 48, 48);
    ctx.restore();
    ctx.fillStyle = 'rgba(214, 178, 120, 0.5)';
    ellipse(ctx, 1044, 96, 9, 9);
    ellipse(ctx, 1074, 122, 6, 6);
    ellipse(ctx, 1068, 88, 4, 4);

    // Distant rooftops with lit windows, and a string of festival lights.
    ctx.fillStyle = PALETTE.roof;
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.lineTo(0, 410);
    ctx.lineTo(90, 392); ctx.lineTo(170, 412); ctx.lineTo(260, 388); ctx.lineTo(340, 414);
    ctx.lineTo(430, 396); ctx.lineTo(520, 416); ctx.lineTo(610, 390); ctx.lineTo(700, 412);
    ctx.lineTo(790, 394); ctx.lineTo(880, 414); ctx.lineTo(970, 392); ctx.lineTo(1060, 412);
    ctx.lineTo(1150, 394); ctx.lineTo(1240, 412); ctx.lineTo(1280, 400); ctx.lineTo(1280, 470);
    ctx.closePath();
    ctx.fill();
    for (const w of roofWindows) {
      ctx.fillStyle = w.lit ? PALETTE.roofLight : 'rgba(0,0,0,0.35)';
      ctx.fillRect(w.x, w.y, 9, 12);
    }
    // Festival string lights sagging between the rooftops and the awning: the
    // bulbs sit on the same quadratic curve the wire is drawn on.
    ctx.strokeStyle = 'rgba(30, 20, 48, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 300);
    ctx.quadraticCurveTo(640, 372, 1220, 296);
    ctx.stroke();
    for (let i = 0; i <= 24; i += 1) {
      const t = i / 24;
      const x = (1 - t) * (1 - t) * 60 + 2 * (1 - t) * t * 640 + t * t * 1220;
      const y = (1 - t) * (1 - t) * 300 + 2 * (1 - t) * t * 372 + t * t * 296;
      const hue = ['#ffd27a', '#ff9a7a', '#a8e6a1', '#8ecae6'][i % 4];
      ctx.save();
      ctx.shadowColor = hue;
      ctx.shadowBlur = 10;
      ctx.fillStyle = hue;
      ellipse(ctx, x, y + 8, 4, 5);
      ctx.restore();
    }
  }

  function drawAwning(ctx) {
    // Striped canopy across the top of the stall.
    for (let i = 0; i < 16; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? PALETTE.awningRed : PALETTE.awningCream;
      ctx.fillRect(40 + i * 75, 0, 75, 58);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(40, 48, 1200, 10);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(36, 58, 1208, 8);
    // Scalloped edge.
    ctx.fillStyle = PALETTE.awningRed;
    for (let i = 0; i < 16; i += 1) {
      ctx.beginPath();
      ctx.arc(40 + i * 75 + 37.5, 66, 14, 0, Math.PI);
      ctx.fill();
    }
  }

  function drawBackWall(ctx) {
    ctx.fillStyle = '#3a2418';
    ctx.fillRect(0, 180, FIELD.width, 290);
    // Wooden planks.
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let y = 210; y < 470; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
    // A shelf with jars and the old radio, left of the counter.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(96, 402, 220, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(96, 414, 220, 6);
    // Glass jars: jam, spices, dried flowers.
    const jars = [
      { x: 268, c: '#c96f3f' }, { x: 296, c: '#7ba05b' }, { x: 322, c: '#d9a441' },
    ];
    for (const j of jars) {
      ctx.fillStyle = 'rgba(230, 220, 200, 0.25)';
      ctx.fillRect(j.x - 11, 356, 22, 46);
      ctx.fillStyle = j.c;
      ctx.fillRect(j.x - 9, 368, 18, 32);
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(j.x - 11, 352, 22, 7);
    }
  }

  function drawRadio(ctx, music, time) {
    const x = 168;
    const y = 392;
    // Antenna.
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 40, y - 52);
    ctx.lineTo(x + 78, y - 108);
    ctx.stroke();
    // Wooden case.
    ctx.fillStyle = '#5d3a1e';
    ctx.fillRect(x - 58, y - 52, 116, 54);
    ctx.fillStyle = '#7a4e28';
    ctx.fillRect(x - 54, y - 48, 108, 46);
    // Speaker grille.
    ctx.fillStyle = '#2a1a0e';
    ellipse(ctx, x - 28, y - 25, 20, 20);
    ctx.strokeStyle = 'rgba(232,182,76,0.5)';
    ctx.lineWidth = 1;
    for (let r = 5; r <= 18; r += 5) {
      ctx.beginPath();
      ctx.arc(x - 28, y - 25, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Tuning dial, glowing when the music plays.
    ctx.fillStyle = music ? '#ffe9a8' : '#d8c9a0';
    ctx.fillRect(x + 2, y - 44, 44, 16);
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(x + 22, y - 44, 3, 16);
    // Knobs.
    ctx.fillStyle = '#2a1a0e';
    ellipse(ctx, x + 12, y - 14, 6, 6);
    ellipse(ctx, x + 34, y - 14, 6, 6);
    if (music) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = '20px Georgia, serif';
      ctx.textAlign = 'center';
      const bob = Math.sin(time * 3) * 4;
      ctx.fillText('♪', x + 66, y - 62 + bob);
      ctx.fillText('♫', x + 84, y - 78 - bob);
    }
  }

  function drawKendi(ctx) {
    // Clay water jar on the counter, with a blue band and a wooden ladle.
    const x = 372;
    const y = 470;
    ctx.fillStyle = PALETTE.clay;
    ctx.beginPath();
    ctx.moveTo(x - 34, y);
    ctx.bezierCurveTo(x - 46, y - 34, x - 38, y - 58, x - 18, y - 66);
    ctx.lineTo(x + 18, y - 66);
    ctx.bezierCurveTo(x + 38, y - 58, x + 46, y - 34, x + 34, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.clayDark;
    ctx.fillRect(x - 20, y - 78, 40, 14);
    ctx.fillStyle = PALETTE.jarBlue;
    ctx.fillRect(x - 40, y - 34, 80, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x - 40, y - 34, 80, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ellipse(ctx, x - 26, y - 44, 6, 16);
    // Wooden ladle leaning on the jar.
    ctx.strokeStyle = '#8a5a2e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 30, y - 70);
    ctx.lineTo(x + 52, y - 108);
    ctx.stroke();
    ctx.fillStyle = '#8a5a2e';
    ellipse(ctx, x + 54, y - 110, 8, 6);
  }

  function drawStoveAndKettle(ctx, stoveLit, kettleFilled, brewed, time) {
    const x = 640;
    const y = 470;
    // Clay stove.
    ctx.fillStyle = PALETTE.clayDark;
    ctx.beginPath();
    ctx.moveTo(x - 52, y);
    ctx.lineTo(x - 44, y - 42);
    ctx.lineTo(x + 44, y - 42);
    ctx.lineTo(x + 52, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.clay;
    ctx.fillRect(x - 46, y - 46, 92, 8);
    // Fire mouth, glowing when lit.
    if (stoveLit) {
      ctx.save();
      ctx.shadowColor = PALETTE.fire;
      ctx.shadowBlur = 26;
      ctx.fillStyle = PALETTE.fire;
      ctx.beginPath();
      ctx.moveTo(x - 20, y - 6);
      ctx.quadraticCurveTo(x - 8, y - 34 - Math.sin(time * 9) * 4, x, y - 8);
      ctx.quadraticCurveTo(x + 8, y - 30 + Math.cos(time * 7) * 4, x + 20, y - 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = PALETTE.fireCore;
      ellipse(ctx, x, y - 10, 9, 7);
    } else {
      ctx.fillStyle = '#241610';
      ctx.beginPath();
      ctx.moveTo(x - 20, y - 6);
      ctx.lineTo(x - 14, y - 26);
      ctx.lineTo(x + 14, y - 26);
      ctx.lineTo(x + 20, y - 6);
      ctx.closePath();
      ctx.fill();
    }
    // Brass kettle on top.
    const ky = y - 42;
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(x - 36, ky);
    ctx.bezierCurveTo(x - 40, ky - 30, x - 26, ky - 52, x, ky - 54);
    ctx.bezierCurveTo(x + 26, ky - 52, x + 40, ky - 30, x + 36, ky);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassLight;
    ellipse(ctx, x - 14, ky - 30, 7, 14);
    // Spout and handle.
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x + 34, ky - 22);
    ctx.quadraticCurveTo(x + 56, ky - 34, x + 52, ky - 52);
    ctx.stroke();
    ctx.strokeStyle = '#3a2418';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 30, ky - 46);
    ctx.quadraticCurveTo(x - 52, ky - 66, x - 20, ky - 72);
    ctx.stroke();
    // Lid and knob.
    ctx.fillStyle = PALETTE.brassLight;
    ellipse(ctx, x, ky - 54, 16, 5);
    ctx.fillStyle = '#3a2418';
    ellipse(ctx, x, ky - 58, 5, 4);
    if (kettleFilled) {
      // A blue shimmer on the spout: there is water inside.
      ctx.fillStyle = 'rgba(140, 200, 230, 0.8)';
      ellipse(ctx, x + 52, ky - 52, 4, 3);
    }
    if (brewed) {
      // The brewed coffee: a dark swirl at the spout and a warm glow.
      ctx.save();
      ctx.shadowColor = '#8a5a2e';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#4a2c14';
      ellipse(ctx, x + 52, ky - 52, 6, 4);
      ctx.restore();
    }
  }

  function drawLantern(ctx, time) {
    const x = 985;
    const sway = Math.sin(time * 0.8) * 5;
    // String from the awning.
    ctx.strokeStyle = '#2a1a0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 66);
    ctx.lineTo(x + sway, 128);
    ctx.stroke();
    const lx = x + sway;
    // Warm glow.
    ctx.save();
    ctx.shadowColor = 'rgba(255, 190, 90, 0.8)';
    ctx.shadowBlur = 34;
    ctx.fillStyle = '#e8862e';
    ctx.beginPath();
    ctx.moveTo(lx - 24, 132);
    ctx.lineTo(lx + 24, 132);
    ctx.lineTo(lx + 18, 178);
    ctx.lineTo(lx - 18, 178);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.moveTo(lx - 17, 140);
    ctx.lineTo(lx + 17, 140);
    ctx.lineTo(lx + 13, 172);
    ctx.lineTo(lx - 13, 172);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2418';
    ctx.fillRect(lx - 26, 128, 52, 6);
    ctx.fillRect(lx - 20, 178, 40, 6);
    // A second, smaller lantern beside it.
    ctx.fillStyle = '#c96f3f';
    ctx.beginPath();
    ctx.moveTo(lx + 52, 150);
    ctx.lineTo(lx + 74, 150);
    ctx.lineTo(lx + 70, 182);
    ctx.lineTo(lx + 56, 182);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2cd7e';
    ctx.fillRect(lx + 58, 156, 12, 20);
  }

  function drawCounter(ctx) {
    // Counter top and front, with a batik cloth and bean sacks.
    const wood = ctx.createLinearGradient(0, 470, 0, 636);
    wood.addColorStop(0, PALETTE.woodLight);
    wood.addColorStop(0.12, PALETTE.wood);
    wood.addColorStop(1, PALETTE.woodDark);
    ctx.fillStyle = wood;
    ctx.fillRect(0, 470, FIELD.width, 166);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(0, 470, FIELD.width, 4);
    // Plank seams on the front.
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 2;
    for (let x = 160; x < FIELD.width; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x, 474);
      ctx.lineTo(x, 636);
      ctx.stroke();
    }
    // Batik cloth runner across the counter top.
    ctx.fillStyle = PALETTE.cloth;
    ctx.fillRect(300, 470, 460, 16);
    ctx.fillStyle = PALETTE.clothTrim;
    for (let x = 312; x < 760; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 478);
      ctx.lineTo(x + 8, 470);
      ctx.lineTo(x + 16, 478);
      ctx.closePath();
      ctx.fill();
    }
    // Cups and a small plate of kue at the counter's far right end.
    ctx.fillStyle = '#e8e0cc';
    ellipse(ctx, 1180, 462, 14, 5);
    ctx.fillRect(1168, 440, 24, 22);
    ctx.fillStyle = '#c96f3f';
    ellipse(ctx, 1222, 464, 16, 5);
    ctx.fillStyle = '#8a5a2e';
    ellipse(ctx, 1222, 461, 12, 3);
    // Sack of coffee beans, left of the counter front.
    ctx.fillStyle = '#9a7a4a';
    ctx.beginPath();
    ctx.moveTo(96, 636);
    ctx.bezierCurveTo(88, 590, 104, 566, 132, 562);
    ctx.bezierCurveTo(160, 566, 176, 590, 168, 636);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6b4e28';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(104, 600);
    ctx.quadraticCurveTo(132, 612, 160, 600);
    ctx.stroke();
    ctx.fillStyle = '#4a2c14';
    ellipse(ctx, 132, 566, 10, 5);
    // Scattered beans near the sack.
    ctx.fillStyle = '#3a2210';
    ellipse(ctx, 186, 622, 4, 3);
    ellipse(ctx, 200, 630, 4, 3);
    ellipse(ctx, 176, 632, 4, 3);
  }

  function drawTable(ctx) {
    // Nyai Kupu's small round table, right of the stall.
    ctx.fillStyle = '#2a1a0e';
    ctx.fillRect(1052, 560, 20, 76);
    ctx.fillStyle = PALETTE.wood;
    ellipse(ctx, 1062, 556, 74, 16);
    ctx.fillStyle = PALETTE.woodLight;
    ellipse(ctx, 1062, 552, 74, 14);
    // A teacup waiting on the table, clear of the moth's wing.
    ctx.fillStyle = '#e8e0cc';
    ctx.fillRect(1108, 532, 20, 14);
    ctx.strokeStyle = '#e8e0cc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(1130, 539, 6, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }

  return { drawSky, drawAwning, drawBackWall, drawRadio, drawKendi, drawStoveAndKettle, drawLantern, drawCounter, drawTable };
}
