// The characters, drawn to read by silhouette: Nara in her red kerchief and
// green apron behind the counter; Nyai Kupu, the great moth spirit, with wide
// eye-spotted wings at her table; and the warung cat, curled on its sack.

import { PALETTE } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function wing(ctx, cx, cy, rx, ry, rot, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Nara, the vendor: head and shoulders above the counter, walking with a bob. */
export function drawNara(ctx, x, bob, facing, serving, time) {
  const bobY = Math.sin(bob) * 2.5;
  const y = 470 + bobY; // shoulders meet the counter top; the counter hides the rest
  // Body: cream shirt, green apron — only the part above the counter shows.
  ctx.fillStyle = PALETTE.naraShirt;
  ctx.beginPath();
  ctx.moveTo(x - 42, y + 24);
  ctx.lineTo(x - 38, y - 18);
  ctx.quadraticCurveTo(x, y - 34, x + 38, y - 18);
  ctx.lineTo(x + 42, y + 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.naraApron;
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 8);
  ctx.lineTo(x + 30, y - 8);
  ctx.lineTo(x + 34, y + 24);
  ctx.lineTo(x - 34, y + 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.clothTrim;
  ctx.fillRect(x - 30, y - 8, 60, 4);
  // Arms: at rest on the counter, or raised with the cup when serving.
  ctx.strokeStyle = PALETTE.naraSkin;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  if (serving) {
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 6);
    ctx.quadraticCurveTo(x + 62, y - 22, x + 78, y - 46);
    ctx.stroke();
    // The cup in her raised hand.
    ctx.fillStyle = '#e8e0cc';
    ctx.fillRect(x + 68, y - 62, 20, 16);
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 234, 210, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 74, y - 62);
    ctx.quadraticCurveTo(x + 70, y - 76, x + 76, y - 84);
    ctx.moveTo(x + 82, y - 62);
    ctx.quadraticCurveTo(x + 86, y - 74, x + 82, y - 82);
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.moveTo(x - 34, y + 2);
    ctx.quadraticCurveTo(x - 52, y + 10, x - 44, y + 18);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 34, y + 2);
    ctx.quadraticCurveTo(x + 52, y + 10, x + 44, y + 18);
    ctx.stroke();
  }
  // Head and red kerchief.
  ctx.fillStyle = PALETTE.naraSkin;
  ellipse(ctx, x, y - 52, 26, 28);
  ctx.fillStyle = PALETTE.naraScarf;
  ctx.beginPath();
  ctx.arc(x, y - 56, 29, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(x + 30, y - 78, x + 8, y - 84);
  ctx.quadraticCurveTo(x - 6, y - 90, x - 26, y - 74);
  ctx.closePath();
  ctx.fill();
  // Kerchief knot and tail, fluttering the way she faces.
  ellipse(ctx, x - 28, y - 62, 7, 6);
  ctx.beginPath();
  ctx.moveTo(x - 28, y - 60);
  ctx.quadraticCurveTo(x - 44 - facing * 4, y - 44, x - 38, y - 30);
  ctx.quadraticCurveTo(x - 30, y - 42, x - 24, y - 52);
  ctx.closePath();
  ctx.fill();
  // Face: eyes, brows, smile.
  ctx.fillStyle = '#241610';
  ellipse(ctx, x - 10, y - 54, 2.6, 3.4);
  ellipse(ctx, x + 10, y - 54, 2.6, 3.4);
  ctx.strokeStyle = '#241610';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 62);
  ctx.quadraticCurveTo(x - 10, y - 64, x - 6, y - 62);
  ctx.moveTo(x + 6, y - 62);
  ctx.quadraticCurveTo(x + 10, y - 64, x + 14, y - 62);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 42);
  ctx.quadraticCurveTo(x, y - 38, x + 6, y - 42);
  ctx.stroke();
  // A warm cheek blush.
  ctx.fillStyle = 'rgba(200, 90, 70, 0.35)';
  ellipse(ctx, x - 18, y - 44, 5, 3.5);
  ellipse(ctx, x + 18, y - 44, 5, 3.5);
  void time;
}

/** Nyai Kupu, the moth spirit: wide wings, eye spots, long antennae, a glow. */
export function drawMoth(ctx, x, y, mood, time) {
  const flap = Math.sin(time * 0.9) * 0.06;
  const spread = mood === 2 ? 1.12 : 1;
  ctx.save();
  ctx.shadowColor = PALETTE.mothGlow;
  ctx.shadowBlur = 30;
  // Upper wings.
  wing(ctx, x - 52 * spread, y - 42, 52 * spread, 40, -0.5 - flap, PALETTE.mothWing);
  wing(ctx, x + 52 * spread, y - 42, 52 * spread, 40, 0.5 + flap, PALETTE.mothWing);
  // Lower wings.
  wing(ctx, x - 44 * spread, y + 22, 38 * spread, 28, -0.9 + flap, PALETTE.mothWingDark);
  wing(ctx, x + 44 * spread, y + 22, 38 * spread, 28, 0.9 - flap, PALETTE.mothWingDark);
  ctx.restore();
  // Eye spots on the upper wings.
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#2e1f4a';
    ellipse(ctx, x + s * 54 * spread, y - 46, 12, 14);
    ctx.fillStyle = '#e8b64c';
    ellipse(ctx, x + s * 54 * spread, y - 46, 7, 8);
    ctx.fillStyle = '#241610';
    ellipse(ctx, x + s * 54 * spread, y - 46, 3.5, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ellipse(ctx, x + s * 54 * spread - 3, y - 50, 4, 3);
  }
  // Wing scallops.
  ctx.strokeStyle = 'rgba(46, 31, 74, 0.55)';
  ctx.lineWidth = 2;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + s * 20, y - 62);
    ctx.quadraticCurveTo(x + s * 46, y - 78, x + s * 78, y - 60);
    ctx.stroke();
  }
  // Fuzzy body.
  ctx.fillStyle = PALETTE.mothBody;
  ellipse(ctx, x, y, 20, 44);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ellipse(ctx, x - 6, y - 12, 5, 16);
  // Head, big kind eyes, and a smile.
  ctx.fillStyle = PALETTE.mothBody;
  ellipse(ctx, x, y - 48, 18, 16);
  ctx.fillStyle = '#ffeec2';
  ellipse(ctx, x - 8, y - 50, 5, 6.5);
  ellipse(ctx, x + 8, y - 50, 5, 6.5);
  ctx.fillStyle = '#241610';
  ellipse(ctx, x - 8, y - 49, 2.4, 3.2);
  ellipse(ctx, x + 8, y - 49, 2.4, 3.2);
  ctx.strokeStyle = '#241610';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 38);
  ctx.quadraticCurveTo(x, y - 35, x + 4, y - 38);
  ctx.stroke();
  // Long antennae with glowing clubs, swaying gently.
  ctx.strokeStyle = '#6b4e8a';
  ctx.lineWidth = 2;
  const sway = Math.sin(time * 0.7) * 4;
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 60);
  ctx.quadraticCurveTo(x - 30, y - 92, x - 44 + sway, y - 104);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 10, y - 60);
  ctx.quadraticCurveTo(x + 30, y - 92, x + 44 - sway, y - 104);
  ctx.stroke();
  ctx.fillStyle = PALETTE.moon;
  ellipse(ctx, x - 44 + sway, y - 104, 4, 5);
  ellipse(ctx, x + 44 - sway, y - 104, 4, 5);
  // When delighted, her wings shimmer with gold dust.
  if (mood === 2) {
    ctx.fillStyle = 'rgba(232, 182, 76, 0.8)';
    for (let i = 0; i < 6; i += 1) {
      const a = time * 0.8 + (i * Math.PI) / 3;
      ellipse(ctx, x + Math.cos(a) * 70, y - 30 + Math.sin(a) * 50, 2.5, 2.5);
    }
  }
}

/** The warung cat: curled asleep on its sack, or dancing when the radio plays. */
export function drawCat(ctx, x, y, dancing, time) {
  if (dancing) {
    // Up on its hind legs, paws in the air, wobbling to the music.
    const wob = Math.sin(time * 6) * 0.12;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(wob);
    ctx.fillStyle = PALETTE.cat;
    ellipse(ctx, 0, -18, 16, 26);
    ellipse(ctx, -12, -38, 6, 10);
    ellipse(ctx, 12, -38, 6, 10);
    ctx.fillStyle = PALETTE.catLight;
    ellipse(ctx, -12, -38, 3, 5);
    ellipse(ctx, 12, -38, 3, 5);
    ctx.fillStyle = PALETTE.cat;
    ellipse(ctx, 0, -44, 15, 13);
    ctx.fillStyle = '#ffd27a';
    ellipse(ctx, -5, -46, 2.4, 3);
    ellipse(ctx, 5, -46, 2.4, 3);
    ctx.strokeStyle = PALETTE.cat;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -26);
    ctx.lineTo(-26, -44 - Math.sin(time * 6) * 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, -26);
    ctx.lineTo(26, -44 + Math.sin(time * 6) * 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, 6);
    ctx.quadraticCurveTo(30, 2, 26, -18);
    ctx.stroke();
    ctx.restore();
    return;
  }
  // Asleep, curled in a comma with its tail wrapped around.
  ctx.fillStyle = PALETTE.cat;
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 6);
  ctx.bezierCurveTo(x - 40, y - 16, x - 18, y - 26, x + 2, y - 20);
  ctx.bezierCurveTo(x + 24, y - 14, x + 34, y + 2, x + 28, y + 8);
  ctx.bezierCurveTo(x + 12, y + 14, x - 22, y + 14, x - 34, y + 6);
  ctx.closePath();
  ctx.fill();
  // Head resting on its paws.
  ellipse(ctx, x + 26, y - 8, 14, 11);
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 16);
  ctx.lineTo(x + 18, y - 28);
  ctx.lineTo(x + 26, y - 18);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 28, y - 18);
  ctx.lineTo(x + 34, y - 28);
  ctx.lineTo(x + 38, y - 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.catLight;
  ellipse(ctx, x + 20, y - 19, 3, 4);
  ellipse(ctx, x + 34, y - 19, 3, 4);
  // Closed eye and slow breathing.
  ctx.strokeStyle = '#1a1a22';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 10);
  ctx.quadraticCurveTo(x + 27, y - 8, x + 30, y - 10);
  ctx.stroke();
  // Tail tip flicks every few seconds.
  const flick = Math.max(0, Math.sin(time * 0.5)) ** 8;
  ctx.strokeStyle = PALETTE.cat;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 32, y + 4);
  ctx.quadraticCurveTo(x - 48, y + 2, x - 50, y - 8 - flick * 10);
  ctx.stroke();
}
