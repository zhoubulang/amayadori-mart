// Shared palette + fonts. CSS strings for Canvas2D and Three materials.
export const PAL = {
  ink: '#171526',
  inkSoft: '#242238',
  inkBlue: '#101425',
  night0: '#05070f',
  night1: '#0a1020',
  night2: '#13203a',
  night3: '#1d2f4d',
  teal: '#2aa7a0',
  tealBright: '#52d8cd',
  tealDeep: '#166a6b',
  tealDark: '#0e454c',
  cream: '#fff4dc',
  creamWarm: '#ffe9c4',
  creamDeep: '#e7d3ae',
  coral: '#ff8a63',
  coralDeep: '#e8664a',
  pink: '#ff7fa4',
  amber: '#ffc46b',
  amberDeep: '#f09a3e',
  yellow: '#ffd76a',
  warm: '#ffe0ab',
  warmLight: '#fff2d2',
  moon: '#bcd6ff',
  blue: '#3f7fe0',
  blueDeep: '#244a9e',
  red: '#e85a55',
  redDeep: '#b53a41',
  green: '#56c98e',
  leaf: '#4d8a6a',
  leafDeep: '#2d5e50',
  asphalt: '#1d2335',
  sidewalk: '#4a566e',
  sidewalkLight: '#5d6a84',
  concrete: '#6d768a',
  concreteDark: '#444c60',
  metal: '#8e98ad',
  metalDark: '#3a4154',
  white: '#f4f1e8',
  whiteCool: '#e6edf8',
  wood: '#7c5c44',
  woodDark: '#4e3a2e',
  brass: '#c9a25c',
  glass: '#a9d4e8',
  rain: '#c4dcff',
  catCream: '#f2dfc2',
  catOrange: '#e59a5a',
  catInk: '#3a3140',
  carCream: '#f0e3bd',
  carTeal: '#2e8f8c',
};

export const FONT = {
  ja: "'Yu Gothic', 'Yu Gothic UI', 'Meiryo', 'MS Gothic', sans-serif",
  en: "'Segoe UI', 'Trebuchet MS', Arial, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "Consolas, 'Courier New', monospace",
};

export function css(hex, alpha = 1) {
  if (alpha >= 1) return hex;
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return 'rgba(' + ((n >> 16) & 255) + ', ' + ((n >> 8) & 255) + ', ' + (n & 255) + ', ' + alpha + ')';
}
