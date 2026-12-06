// Every tuning number, colour and layout value in one place. The playfield is a
// fixed 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size. The scene is one night-market coffee stall:
// the sky and rooftops above, the counter across the middle, and the dialogue
// bar plus inventory strip along the bottom.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds. */
export const STEP = 1 / 60;

/** Bottom UI band: dialogue on the left, inventory slots on the right. */
export const UI = {
  barY: 636,
  barHeight: 84,
  dialogueX: 24,
  dialogueWidth: 820,
  inventoryX: 872,
  slotSize: 62,
  slotGap: 10,
  slotCount: 4,
};

/** Nara, the vendor, walks behind the counter between these x limits. */
export const NARA = { walkSpeed: 300, minX: 430, maxX: 790, baseY: 470 };

/** Hotspots: id, centre, radius, and the x Nara walks to when it is used. */
export const HOTSPOTS = [
  { id: 'kendi', x: 372, y: 452, r: 58, walkX: 460, label: 'Kendi Air' },
  { id: 'radio', x: 168, y: 392, r: 52, walkX: 440, label: 'Radio Tua' },
  { id: 'kucing', x: 262, y: 600, r: 56, walkX: 450, label: 'Kucing Warung' },
  { id: 'ketel', x: 640, y: 405, r: 58, walkX: 560, label: 'Ketel Kuningan' },
  { id: 'tungku', x: 640, y: 452, r: 52, walkX: 560, label: 'Tungku Tanah' },
  { id: 'lentera', x: 985, y: 168, r: 52, walkX: 780, label: 'Lentera Gantung' },
  { id: 'kupu', x: 1062, y: 468, r: 86, walkX: 790, label: 'Nyai Kupu' },
];

/** Inventory items, in the order their slots are drawn. */
export const ITEMS = {
  coin: { name: 'Koin Perak', blurb: 'Satu koin perak. Radio tua itu menelannya dengan senang hati.' },
  beans: { name: 'Biji Kopi', blurb: 'Biji kopi robusta dari lereng. Wanginya saja sudah membangunkan.' },
  water: { name: 'Air Kendi', blurb: 'Air jernih dari kendi tanah liat.' },
  flame: { name: 'Api Lentera', blurb: 'Sejumput api lentera di ujung sumbu.' },
  coffee: { name: 'Kopi Senja', blurb: 'Kopi senja: hitam, pekat, masih mengepul. Untuk Nyai Kupu.' },
  gift: { name: 'Sayap Kunang', blurb: 'Hadiah dari Nyai Kupu: sayap kunang yang berpendar pelan.' },
};

/** Start with exactly two objects in the inventory strip. */
export const START_INVENTORY = ['coin', 'beans'];

/** How many player actions earn three stars at the dawn ending. */
export const THREE_STAR_ACTIONS = 9;

export const PALETTE = {
  backdrop: '#0d0a1a',
  skyTop: '#141233',
  skyMid: '#2c2150',
  skyLow: '#5b2d4e',
  horizon: '#c96f3f',
  moon: '#ffeec2',
  moonGlow: 'rgba(255, 238, 194, 0.35)',
  roof: '#1a1430',
  roofLight: '#ffd27a',
  awningRed: '#b03a2e',
  awningCream: '#f3e3c2',
  woodDark: '#4a2f1d',
  wood: '#6b4423',
  woodLight: '#8a5a2e',
  cloth: '#7d2e3d',
  clothTrim: '#e8b64c',
  brass: '#d9a441',
  brassLight: '#f2cd7e',
  clay: '#a9603c',
  clayDark: '#7c452a',
  jarBlue: '#3f6d8e',
  text: '#f5ead2',
  muted: '#b9a98c',
  gold: '#e8b64c',
  dialogueBg: 'rgba(16, 10, 28, 0.88)',
  dialogueLine: '#e8b64c',
  slotBg: 'rgba(255, 255, 255, 0.07)',
  slotSelected: '#e8b64c',
  hotspotRing: 'rgba(232, 182, 76, 0.85)',
  hotspotLabelBg: 'rgba(16, 10, 28, 0.82)',
  mothWing: '#c9a7e8',
  mothWingDark: '#7d5ba6',
  mothBody: '#4a3560',
  mothGlow: 'rgba(201, 167, 232, 0.5)',
  naraSkin: '#e8b58a',
  naraScarf: '#c23b2e',
  naraApron: '#2e5d4b',
  naraShirt: '#f3e3c2',
  cat: '#3a3a44',
  catLight: '#5a5a68',
  steam: 'rgba(245, 234, 210, 0.35)',
  fire: '#ff9a3c',
  fireCore: '#ffd27a',
  panel: 'rgba(16, 10, 28, 0.92)',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best result is kept between visits (this browser only). */
export const BEST_KEY = 'kopi-senja.best-actions';
