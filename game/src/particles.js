// Ambient particles, allocated once and reused: kettle steam, drifting
// fireflies, the moth's glowing dust, and the sparkle burst when a hotspot
// answers a click. Nothing here knows about screens or rules.

import { FIELD } from './config.js';

export function createParticles(random) {
  const steam = [];
  for (let i = 0; i < 26; i += 1) {
    steam.push({ x: 0, y: 0, t: random(), speed: 26 + random() * 22, drift: (random() - 0.5) * 14, size: 5 + random() * 9 });
  }
  const fireflies = [];
  for (let i = 0; i < 22; i += 1) {
    fireflies.push({
      x: random() * FIELD.width,
      y: 60 + random() * 380,
      phase: random() * Math.PI * 2,
      speed: 0.4 + random() * 0.9,
      size: 1.5 + random() * 2,
    });
  }
  const dust = [];
  for (let i = 0; i < 18; i += 1) {
    dust.push({ a: random() * Math.PI * 2, r: 20 + random() * 70, speed: 0.15 + random() * 0.4, size: 1 + random() * 2 });
  }
  const sparks = [];
  for (let i = 0; i < 14; i += 1) {
    sparks.push({ x: 0, y: 0, vx: 0, vy: 0, t: 1, size: 2 + random() * 3 });
  }
  let sparkActive = false;
  let time = 0;

  function step(dt, boiling, moth) {
    time += dt;
    for (const s of steam) {
      s.t += dt * 0.7;
      if (s.t > 1) s.t = 0;
    }
    for (const f of fireflies) {
      f.phase += dt * f.speed;
      f.x += Math.sin(f.phase * 0.7) * 12 * dt;
      f.y += Math.cos(f.phase * 0.5) * 8 * dt;
      if (f.x < 0) f.x = FIELD.width;
      if (f.x > FIELD.width) f.x = 0;
    }
    for (const d of dust) d.a += dt * d.speed;
    if (sparkActive) {
      let alive = false;
      for (const s of sparks) {
        if (s.t >= 1) continue;
        s.t += dt * 1.4;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 30 * dt;
        alive = true;
      }
      if (!alive) sparkActive = false;
    }
  }

  function burst(x, y) {
    for (const s of sparks) {
      const a = random() * Math.PI * 2;
      const v = 40 + random() * 90;
      s.x = x;
      s.y = y;
      s.vx = Math.cos(a) * v;
      s.vy = Math.sin(a) * v - 40;
      s.t = 0;
    }
    sparkActive = true;
  }

  return { steam, fireflies, dust, sparks, sparkActive: () => sparkActive, step, burst, time: () => time };
}
