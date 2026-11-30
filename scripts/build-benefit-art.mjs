#!/usr/bin/env node
/**
 * Builds the illustrations of the curved benefit carousel on software product
 * pages: one SVG per card, written to public/images/benefits/.
 *
 * The look follows the article-poster mascots (public/images/avatar/): soft
 * cream clay objects with friendly faces, white gloves and teal accents on a
 * clean background. Every scene is composed from the primitives below, so a new
 * card is one entry in `scenes`.
 *
 * File names: `<product slug>-<highlight number>.svg` for the product's own
 * highlights and `shared-<n>.svg` for the four benefits every product shares.
 *
 * Usage: node scripts/build-benefit-art.mjs
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "public/images/benefits");
const INK = "#1d2b29";
const BROW = "#0b6457";
const LINE = "#e2dccf";
const TEAL_DARK = "#0e8a77";
const TEAL_LIGHT = "#a6e6da";
const CLAY = `fill="url(#clay)" stroke="${LINE}" stroke-width="1.2"`;
const TEAL = `fill="url(#teal)"`;

const defs = `<defs>
<radialGradient id="clay" cx="32%" cy="24%" r="90%"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f6f3ec"/><stop offset="1" stop-color="#ddd7ca"/></radialGradient>
<radialGradient id="teal" cx="32%" cy="24%" r="90%"><stop offset="0" stop-color="#86ead8"/><stop offset=".5" stop-color="#26baa3"/><stop offset="1" stop-color="#0c8471"/></radialGradient>
<radialGradient id="mint" cx="32%" cy="24%" r="90%"><stop offset="0" stop-color="#f4fcfa"/><stop offset="1" stop-color="#c3eee4"/></radialGradient>
<radialGradient id="dark" cx="32%" cy="24%" r="90%"><stop offset="0" stop-color="#5b6967"/><stop offset="1" stop-color="#25302e"/></radialGradient>
<radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#dff6f0"/><stop offset="1" stop-color="#dff6f0" stop-opacity="0"/></radialGradient>
<filter id="soft" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0b3b33" flood-opacity=".15"/></filter>
<filter id="blur" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="5"/></filter>
<marker id="head" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="2.6" markerHeight="2.6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${TEAL_DARK}"/></marker>
</defs>`;

/* ---------- helpers ---------- */
const at = (x, y, s, body, rotate = 0) => `<g transform="translate(${x} ${y})${rotate ? ` rotate(${rotate})` : ""} scale(${s})">${body}</g>`;
const flip = (body) => `<g transform="scale(-1 1)">${body}</g>`;
const soft = (body) => `<g filter="url(#soft)">${body}</g>`;
const ground = (cx, rx, cy = 172) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="7" fill="#0b3b33" opacity=".14" filter="url(#blur)"/>`;
const stroke = (d, color = TEAL_DARK, width = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

/* ---------- face, hands, feet ---------- */
function face(mood = "smile") {
  const eye = (x) => mood === "wink" && x < 0
    ? stroke(`M${x - 5} 1 q5 -5 10 0`, INK, 2.4)
    : `<ellipse cx="${x}" cy="0" rx="5.6" ry="6.6" fill="#fff" stroke="#d8d1c3" stroke-width=".8"/><circle cx="${x + 1}" cy="1.2" r="3.7" fill="${INK}"/><circle cx="${x + 2.3}" cy="-.4" r="1.25" fill="#fff"/>`;
  const browLift = mood === "worried" ? [-3, 3] : mood === "curious" ? [-2, 0] : [0, 0];
  const brows = stroke(`M-15 ${-11 + browLift[0]} q5 -4 10 ${-1 - browLift[0] / 2}`, BROW, 2.6) + stroke(`M5 ${-12 + browLift[1] / 2} q5 -3 10 ${1 + browLift[1]}`, BROW, 2.6);
  const mouth = mood === "grin"
    ? `<path d="M-7 8 q7 10 14 0 z" fill="${INK}"/><ellipse cx="0" cy="12.2" rx="3.6" ry="1.8" fill="#2bb6a0"/>`
    : mood === "worried" ? stroke("M-5 13 q5 -4 10 0", INK, 2.4)
      : mood === "oh" ? `<ellipse cx="0" cy="11" rx="3.2" ry="3.8" fill="${INK}"/>`
        : stroke("M-6 9 q6 6 12 0", INK, 2.4);
  return eye(-10) + eye(10) + brows + mouth;
}
/** A white glove giving a thumbs-up; origin at the fist. */
const thumbsUp = soft(`<rect x="-9" y="10" width="17" height="8" rx="3.5" ${CLAY}/><rect x="-11" y="-6" width="22" height="19" rx="8" ${CLAY}/><rect x="-10" y="-21" width="9" height="19" rx="4.5" ${CLAY}/>${stroke("M-6 1 h11 M-6 6 h11", LINE, 1.4)}`);
/** A round mitten holding or waving. */
const mitten = soft(`<ellipse cx="0" cy="0" rx="9.5" ry="11" ${CLAY}/><ellipse cx="-8" cy="1" rx="4" ry="6" ${CLAY} transform="rotate(-25 -8 1)"/>`);
const feet = (dx = 14, y = 0) => soft(`<ellipse cx="${-dx}" cy="${y}" rx="10" ry="5.5" ${CLAY}/><ellipse cx="${dx}" cy="${y}" rx="10" ry="5.5" ${CLAY}/>`);
const arm = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + 6} ${x2} ${y2}" fill="none" stroke="#e9e5dc" stroke-width="6" stroke-linecap="round"/>`;

/* ---------- mascot bodies (centred on the origin) ---------- */
const doc = ({ w = 72, h = 92, mood = "smile", spine = false, lines = true } = {}) => soft(`<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="12" ${CLAY}/>${spine ? `<rect x="${-w / 2}" y="${-h / 2}" width="11" height="${h}" rx="6" ${TEAL}/>` : ""}`)
  + `<rect x="${-w / 2 + 14}" y="${-h / 2 + 12}" width="${w - 28}" height="8" rx="4" ${TEAL}/><rect x="${-w / 2 + 14}" y="${-h / 2 + 24}" width="${(w - 28) * 0.62}" height="6" rx="3" fill="${TEAL_LIGHT}"/>`
  + at(0, 6, 0.95, face(mood))
  + (lines ? `<rect x="${-w / 2 + 14}" y="${h / 2 - 18}" width="${w - 28}" height="5" rx="2.5" fill="#ebe6dc"/>` : "");
const board = ({ w = 92, h = 84, mood = "smile" } = {}) => soft(`<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="18" ${CLAY}/>`)
  + `<rect x="${-w / 2 + 8}" y="${-h / 2 + 8}" width="${w - 16}" height="${h - 16}" rx="12" fill="url(#mint)" opacity=".7"/>`
  + at(0, -h / 2 + 24, 0.85, face(mood))
  + `<rect x="-26" y="${h / 2 - 30}" width="12" height="16" rx="3" fill="${TEAL_LIGHT}"/><rect x="-7" y="${h / 2 - 38}" width="12" height="24" rx="3" ${TEAL}/><rect x="12" y="${h / 2 - 46}" width="12" height="32" rx="3" ${TEAL}/>`;
const screen = ({ w = 96, h = 70, mood = "smile", content = "" } = {}) => soft(`<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="14" ${CLAY}/>`)
  + `<rect x="${-w / 2 + 7}" y="${-h / 2 + 7}" width="${w - 14}" height="${h - 14}" rx="9" fill="url(#mint)"/>${at(0, -4, 0.85, face(mood))}${content}`;
const cylinder = ({ w = 70, h = 70, mood = "smile", band = true } = {}) => {
  const rx = w / 2, ry = w * 0.2;
  return soft(`<path d="M${-rx} ${-h / 2} v${h} a${rx} ${ry} 0 0 0 ${w} 0 v${-h} z" ${CLAY}/><ellipse cx="0" cy="${-h / 2}" rx="${rx}" ry="${ry}" fill="#fdfcf9" stroke="${LINE}" stroke-width="1.2"/>`)
    + (band ? `<path d="M${-rx} ${h / 2 - 16} a${rx} ${ry} 0 0 0 ${w} 0" fill="none" stroke="${TEAL_LIGHT}" stroke-width="5"/>` : "")
    + at(0, -h / 2 + 30, 0.9, face(mood));
};
const box = ({ w = 76, h = 62, mood = "smile", tape = true } = {}) => soft(`<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" ${CLAY}/>`)
  + (tape ? `<rect x="-8" y="${-h / 2}" width="16" height="${h * 0.42}" rx="2" ${TEAL}/>` : "")
  + stroke(`M${-w / 2 + 3} ${-h / 2 + 4} h${w - 6}`, LINE, 1.5) + at(0, h * 0.14, 0.85, face(mood));
const calendar = ({ w = 80, h = 78, mood = "smile", faceOn = true } = {}) => soft(`<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="13" ${CLAY}/><path d="M${-w / 2} ${-h / 2 + 13} a13 13 0 0 1 13 -13 h${w - 26} a13 13 0 0 1 13 13 v9 h${-w} z" ${TEAL}/>`)
  + `<rect x="-20" y="${-h / 2 - 7}" width="7" height="15" rx="3.5" fill="#fff" stroke="${LINE}"/><rect x="13" y="${-h / 2 - 7}" width="7" height="15" rx="3.5" fill="#fff" stroke="${LINE}"/>`
  + (faceOn ? at(0, 8, 0.85, face(mood)) : [0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${-27 + c * 15}" y="${-8 + r * 14}" width="9" height="8" rx="2.5" fill="${r === 1 && c === 2 ? TEAL_DARK : "#e3efec"}"/>`).join("")).join(""))
  + (faceOn ? `<rect x="-28" y="${h / 2 - 15}" width="9" height="7" rx="2.5" fill="#e3efec"/><rect x="-14" y="${h / 2 - 15}" width="9" height="7" rx="2.5" fill="#e3efec"/><rect x="18" y="${h / 2 - 15}" width="9" height="7" rx="2.5" fill="${TEAL_DARK}"/>` : "");
const clock = ({ r = 40, mood = "smile" } = {}) => soft(`<circle r="${r}" ${CLAY}/>`) + `<circle r="${r - 7}" fill="none" stroke="${TEAL_LIGHT}" stroke-width="4"/>`
  + [0, 90, 180, 270].map(a => `<rect x="-2" y="${-r + 10}" width="4" height="7" rx="2" fill="${TEAL_DARK}" transform="rotate(${a})"/>`).join("")
  + at(0, 4, 0.85, face(mood));
const alarmBells = (r = 40) => soft(`<path d="M${-r * 0.8} ${-r * 0.55} a14 14 0 0 1 20 -20 z" ${TEAL}/><path d="M${r * 0.8} ${-r * 0.55} a14 14 0 0 0 -20 -20 z" ${TEAL}/>`);
const wallet = ({ mood = "smile" } = {}) => soft(`<rect x="-42" y="-30" width="84" height="62" rx="14" ${TEAL}/><path d="M-42 -14 h84 v20 h-84 z" fill="#0c7a68" opacity=".25"/>`)
  + soft(`<rect x="8" y="-8" width="40" height="24" rx="10" ${CLAY}/>`) + `<circle cx="22" cy="4" r="4.5" fill="${TEAL_DARK}"/>` + at(-14, 2, 0.8, face(mood));
const shield = ({ mood = "smile" } = {}) => soft(`<path d="M0 -50 L40 -36 V-2 C40 26 22 42 0 52 C-22 42 -40 26 -40 -2 V-36 Z" ${CLAY}/>`)
  + `<path d="M0 -40 L30 -29 V-3 C30 19 17 32 0 40 C-17 32 -30 19 -30 -3 V-29 Z" fill="url(#mint)"/>` + at(0, -4, 0.9, face(mood));
const pie = ({ r = 42, mood = "smile" } = {}) => soft(`<circle r="${r}" ${CLAY}/>`) + `<path d="M0 0 L0 ${-r + 6} A${r - 6} ${r - 6} 0 0 1 ${(r - 6) * 0.95} ${(r - 6) * 0.31} Z" ${TEAL}/><path d="M0 0 L${(r - 6) * 0.95} ${(r - 6) * 0.31} A${r - 6} ${r - 6} 0 0 1 ${-(r - 6) * 0.2} ${(r - 6) * 0.98} Z" fill="${TEAL_LIGHT}"/>`
  + soft(`<circle cx="-14" cy="-6" r="20" fill="#fff"/>`) + at(-14, -8, 0.62, face(mood));
const bag = ({ mood = "smile" } = {}) => stroke("M-17 -30 v-8 a17 17 0 0 1 34 0 v8", TEAL_DARK, 5) + soft(`<path d="M-38 -30 h76 l6 70 a10 10 0 0 1 -10 11 h-68 a10 10 0 0 1 -10 -11 z" ${CLAY}/>`)
  + `<circle cx="-17" cy="-24" r="3" fill="${TEAL_DARK}"/><circle cx="17" cy="-24" r="3" fill="${TEAL_DARK}"/>` + at(0, 8, 0.95, face(mood));
const pot = ({ mood = "smile" } = {}) => stroke("M-14 -52 q-6 -10 0 -18 M0 -54 q-6 -10 0 -18 M14 -52 q-6 -10 0 -18", TEAL_LIGHT, 3.5)
  + soft(`<rect x="-52" y="-22" width="14" height="9" rx="4.5" ${CLAY}/><rect x="38" y="-22" width="14" height="9" rx="4.5" ${CLAY}/><path d="M-44 -26 h88 v38 a28 28 0 0 1 -28 28 h-32 a28 28 0 0 1 -28 -28 z" ${CLAY}/><path d="M-48 -30 a48 14 0 0 1 96 0 z" ${TEAL}/><rect x="-7" y="-46" width="14" height="10" rx="5" fill="${TEAL_DARK}"/>`)
  + at(0, 4, 0.9, face(mood));
const warehouse = ({ mood = "smile" } = {}) => soft(`<rect x="-50" y="-22" width="100" height="70" rx="10" ${CLAY}/><path d="M-60 -18 L0 -54 L60 -18 a6 6 0 0 1 -4 10 L0 -40 L-56 -8 a6 6 0 0 1 -4 -10 z" ${TEAL}/>`)
  + `<rect x="-22" y="16" width="44" height="32" rx="5" fill="url(#mint)" stroke="${LINE}"/>${stroke("M-22 25 h44 M-22 34 h44 M-22 43 h44", "#bfe3da", 2)}` + at(0, -2, 0.85, face(mood));
const pump = ({ mood = "smile" } = {}) => soft(`<rect x="-34" y="-50" width="60" height="100" rx="14" ${CLAY}/><rect x="-42" y="44" width="76" height="12" rx="6" ${CLAY}/>`)
  + `<rect x="-24" y="-40" width="40" height="22" rx="6" fill="url(#mint)" stroke="${LINE}"/><rect x="-18" y="-34" width="18" height="5" rx="2.5" fill="${TEAL_DARK}"/><rect x="-18" y="-26" width="28" height="4" rx="2" fill="${TEAL_LIGHT}"/>`
  + at(-4, 6, 0.85, face(mood)) + stroke("M26 -20 q22 0 22 26 v18", TEAL_DARK, 6) + soft(`<rect x="40" y="18" width="16" height="22" rx="5" ${TEAL}/>`);
const plane = ({ mood = "smile" } = {}) => soft(`<path d="M-8 -6 L-34 -46 h14 L18 -6 z" ${TEAL}/><path d="M-62 -10 L-74 -34 h10 L-46 -12 z" ${TEAL}/>`)
  + soft(`<path d="M-70 -14 C-70 -24 -60 -28 -40 -28 H42 C62 -28 76 -16 76 -4 C76 8 62 14 42 14 H-48 C-62 14 -70 4 -70 -14 Z" ${CLAY}/>`)
  + soft(`<path d="M-6 4 L-30 40 h14 L22 4 z" ${TEAL}/>`) + [-40, -26, -12].map(x => `<rect x="${x}" y="-17" width="9" height="9" rx="3" fill="${TEAL_LIGHT}"/>`).join("") + at(42, -8, 0.72, face(mood));
const truck = ({ mood = "smile", tank = false } = {}) => (tank
  ? soft(`<rect x="-74" y="-36" width="98" height="52" rx="26" ${CLAY}/>`) + `<rect x="-74" y="-14" width="98" height="9" fill="${TEAL_LIGHT}" opacity=".9"/>`
  : soft(`<rect x="-74" y="-46" width="96" height="66" rx="10" ${CLAY}/>`) + `<rect x="-62" y="-36" width="24" height="7" rx="3.5" fill="${TEAL_LIGHT}"/>`)
  + soft(`<path d="M26 -30 h22 a12 12 0 0 1 11 8 l11 26 v12 a6 6 0 0 1 -6 6 h-38 z" ${TEAL}/>`) + `<path d="M34 -22 h12 a6 6 0 0 1 5 4 l6 13 h-23 z" fill="#e8faf6"/>`
  + `<rect x="-78" y="18" width="150" height="9" rx="4.5" fill="#cfd6d3"/>`
  + [-50, -22, 46].map(x => `<circle cx="${x}" cy="28" r="12" fill="url(#dark)"/><circle cx="${x}" cy="28" r="4.5" fill="#d9dfdd"/>`).join("")
  + at(-26, tank ? -10 : -10, 0.85, face(mood));
const spool = ({ mood = "smile" } = {}) => soft(`<rect x="-36" y="-34" width="72" height="68" rx="10" ${TEAL}/>`) + stroke("M-30 -20 h60 M-30 -6 h60 M-30 8 h60 M-30 22 h60", "#0c7f6c", 1.6)
  + soft(`<rect x="-46" y="-46" width="92" height="14" rx="7" ${CLAY}/><rect x="-46" y="32" width="92" height="14" rx="7" ${CLAY}/>`) + soft(`<ellipse cx="0" cy="0" rx="25" ry="20" fill="#fff"/>`) + at(0, -1, 0.8, face(mood));
const tape = ({ mood = "smile" } = {}) => soft(`<path d="M10 14 h70 a6 6 0 0 1 6 6 v10 a6 6 0 0 1 -6 6 h-70 z" ${CLAY}/>`)
  + [20, 32, 44, 56, 68].map((x, i) => `<rect x="${x}" y="${i % 2 ? 22 : 19}" width="2.2" height="${i % 2 ? 7 : 10}" fill="${TEAL_DARK}"/>`).join("")
  + soft(`<circle r="40" ${TEAL}/>`) + soft(`<circle r="27" ${CLAY}/>`) + at(0, 0, 0.82, face(mood));
const folder = ({ mood = "smile" } = {}) => soft(`<path d="M-44 -38 h30 l8 9 h50 a8 8 0 0 1 8 8 v61 a8 8 0 0 1 -8 8 h-80 a8 8 0 0 1 -8 -8 v-70 a8 8 0 0 1 8 -8 z" ${TEAL}/>`)
  + soft(`<rect x="-36" y="-22" width="72" height="62" rx="9" ${CLAY}/>`) + at(0, 6, 0.85, face(mood));
const envelope = ({ mood = "smile" } = {}) => soft(`<rect x="-30" y="-50" width="60" height="36" rx="5" ${TEAL}/>`) + `<circle cx="0" cy="-34" r="8" fill="none" stroke="#e8faf6" stroke-width="2.4"/>`
  + soft(`<rect x="-46" y="-28" width="92" height="64" rx="11" ${CLAY}/>`) + stroke("M-44 -24 L0 4 L44 -24", LINE, 1.6) + at(0, 14, 0.82, face(mood));
const ledger = ({ mood = "wink" } = {}) => soft(`<rect x="-30" y="-48" width="70" height="94" rx="10" fill="#c9eee5"/>`) + doc({ w: 70, h: 94, mood, spine: true });

/* ---------- props (centred on the origin) ---------- */
const check = (r = 15) => soft(`<circle r="${r}" ${TEAL}/>`) + stroke(`M${-r * 0.42} 0 l${r * 0.3} ${r * 0.3} l${r * 0.55} ${-r * 0.55}`, "#fff", r * 0.26);
const coin = (r = 13) => soft(`<ellipse rx="${r}" ry="${r * 0.36}" cy="${r * 0.16}" fill="#0c7a68"/><ellipse rx="${r}" ry="${r * 0.36}" ${TEAL}/>`) + `<ellipse rx="${r * 0.6}" ry="${r * 0.2}" fill="none" stroke="#c9f3ea" stroke-width="1.3"/>`;
const coins = (n = 3, r = 13) => Array.from({ length: n }, (_, i) => at(0, -i * r * 0.42, 1, coin(r))).join("");
const bigCoin = (r = 18) => soft(`<circle r="${r}" fill="#0c7a68" cy="2"/><circle r="${r}" ${TEAL}/>`) + `<circle r="${r * 0.68}" fill="none" stroke="#c9f3ea" stroke-width="1.6"/>`;
const symbol = (s, size = 16, color = "#fff") => `<text x="0" y="${size * 0.36}" text-anchor="middle" font-family="'Segoe UI',Tahoma,Arial,sans-serif" font-weight="700" font-size="${size}" fill="${color}">${s}</text>`;
const note = (s) => soft(`<rect x="-30" y="-17" width="60" height="34" rx="6" ${TEAL}/>`) + `<rect x="-24" y="-11" width="48" height="22" rx="4" fill="none" stroke="#c9f3ea" stroke-width="1.4"/><circle r="9" fill="#e8faf6"/>` + symbol(s, 13, TEAL_DARK);
const arrow = (d, width = 6) => `<path d="${d}" fill="none" stroke="${TEAL_DARK}" stroke-width="${width}" stroke-linecap="round" marker-end="url(#head)"/>`;
const bell = () => soft(`<path d="M-17 10 C-17 -6 -13 -20 0 -20 C13 -20 17 -6 17 10 l5 6 h-44 z" ${CLAY}/>`) + `<circle cy="21" r="5" ${TEAL}/>` + stroke("M-27 -16 l-6 -5 M27 -16 l6 -5 M0 -27 v-6", TEAL_DARK, 3);
const magnifier = (r = 17) => soft(`<rect x="${r * 0.55}" y="${r * 0.55}" width="9" height="24" rx="4.5" ${CLAY} transform="rotate(-45 ${r * 0.55} ${r * 0.55})"/><circle r="${r}" fill="url(#mint)" stroke="${TEAL_DARK}" stroke-width="5"/>`);
const pin = () => soft(`<path d="M0 22 C-14 6 -17 -2 -17 -8 a17 17 0 0 1 34 0 c0 6 -3 14 -17 30 z" ${TEAL}/>`) + `<circle cy="-8" r="6.5" fill="#e8faf6"/>`;
const route = (d) => `<path d="${d}" fill="none" stroke="${TEAL_DARK}" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>`;
const cloud = (s = 1) => at(0, 0, s, soft(`<path d="M-24 10 a12 12 0 0 1 0 -22 a16 16 0 0 1 30 -6 a12 12 0 0 1 18 14 a9 9 0 0 1 -2 14 z" fill="#fff" stroke="${LINE}"/>`));
const sun = (r = 10) => `<circle r="${r}" ${TEAL}/>` + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect x="-1.6" y="${-r - 9}" width="3.2" height="6" rx="1.6" fill="${TEAL_DARK}" transform="rotate(${a})"/>`).join("");
const moon = (r = 12) => soft(`<path d="M${r * 0.4} ${-r} a${r} ${r} 0 1 0 ${r * 0.6} ${r * 1.7} a${r * 0.85} ${r * 0.85} 0 0 1 ${-r * 0.6} ${-r * 1.7} z" fill="${TEAL_DARK}"/>`);
const sparks = () => stroke("M0 -10 v-8 M10 -4 l7 -5 M-10 -4 l-7 -5", TEAL_DARK, 3);
const barcode = () => soft(`<rect x="-24" y="-15" width="48" height="30" rx="5" fill="#fff" stroke="${LINE}"/>`) + [-17, -13, -10, -5, -2, 2, 6, 9, 13, 16].map((x, i) => `<rect x="${x}" y="-9" width="${i % 3 ? 1.8 : 3}" height="18" fill="${INK}"/>`).join("");
const scanner = () => soft(`<path d="M-10 -26 h34 a8 8 0 0 1 8 8 v6 a8 8 0 0 1 -8 8 h-12 l-6 30 a6 6 0 0 1 -6 5 h-6 a6 6 0 0 1 -6 -7 l6 -28 a8 8 0 0 1 -6 -8 v-6 a8 8 0 0 1 2 -8 z" ${TEAL}/>`) + `<rect x="-6" y="-20" width="26" height="10" rx="4" fill="#e8faf6"/>`;
const receipt = (h = 50) => soft(`<path d="M-20 ${-h / 2} h40 v${h} l-6.6 -5 l-6.7 5 l-6.7 -5 l-6.7 5 l-6.7 -5 l-6.6 5 z" ${CLAY}/>`) + stroke(`M-12 ${-h / 2 + 10} h24 M-12 ${-h / 2 + 18} h16 M-12 ${-h / 2 + 26} h20`, TEAL_LIGHT, 3) + `<rect x="-12" y="${h / 2 - 16}" width="24" height="5" rx="2.5" fill="${TEAL_DARK}"/>`;
const leaf = (rot = 0) => `<g transform="rotate(${rot})">${soft(`<path d="M0 0 C-4 -18 6 -30 20 -32 C22 -18 14 -4 0 0 z" ${TEAL}/>`)}${stroke("M1 -2 C6 -12 12 -20 18 -28", "#c9f3ea", 1.5)}</g>`;
const veg = (fill = "url(#teal)") => soft(`<circle r="11" fill="${fill}"/>`) + `<path d="M-2 -10 q2 -7 7 -6" fill="none" stroke="${TEAL_DARK}" stroke-width="2.4" stroke-linecap="round"/>`;
const person = (s = 1, mood = "smile") => at(0, 0, s, soft(`<path d="M-17 34 v-10 a17 17 0 0 1 34 0 v10 z" ${TEAL}/><circle cy="-4" r="17" ${CLAY}/>`) + at(0, -4, 0.62, face(mood)));
const drop = (s = 1) => at(0, 0, s, soft(`<path d="M0 -22 C10 -8 16 0 16 8 a16 16 0 0 1 -32 0 c0 -8 6 -16 16 -30 z" ${TEAL}/>`) + `<ellipse cx="-6" cy="4" rx="3.5" ry="6" fill="#c9f3ea" opacity=".8"/>`);
const gauge = () => soft(`<path d="M-24 6 a24 24 0 0 1 48 0 z" ${CLAY}/>`) + `<path d="M-17 4 a17 17 0 0 1 34 0" fill="none" stroke="${TEAL_LIGHT}" stroke-width="5"/>` + stroke("M0 4 L11 -9", INK, 3) + `<circle cy="4" r="3.5" fill="${INK}"/>`;
const scissors = () => `<g transform="rotate(-20)">${soft(`<path d="M-4 -2 L34 -16 l2 5 L-1 6 z" ${CLAY}/><path d="M-4 2 L34 16 l2 -5 L-1 -6 z" ${CLAY}/>`)}<circle cx="-14" cy="-9" r="9" fill="none" stroke="${TEAL_DARK}" stroke-width="5"/><circle cx="-14" cy="9" r="9" fill="none" stroke="${TEAL_DARK}" stroke-width="5"/><circle cx="0" cy="0" r="2.6" fill="${INK}"/></g>`;
const needle = () => stroke("M-26 26 L22 -22", "#9aa6a3", 3) + `<ellipse cx="18" cy="-18" rx="2.2" ry="4.5" fill="none" stroke="#9aa6a3" stroke-width="1.6" transform="rotate(45 18 -18)"/>` + `<path d="M18 -18 C36 -30 34 6 10 10 S-10 30 -30 24" fill="none" stroke="${TEAL_DARK}" stroke-width="2"/>`;
const shirt = () => stroke("M0 -36 v-8 a6 6 0 1 1 6 6", "#9aa6a3", 2.4) + `<path d="M-30 -24 L0 -36 L30 -24" fill="none" stroke="#9aa6a3" stroke-width="2.4"/>`
  + soft(`<path d="M-26 -28 L-10 -34 Q0 -26 10 -34 L26 -28 L38 -10 L26 -4 L24 -12 V30 H-24 V-12 L-26 -4 L-38 -10 Z" ${CLAY}/>`) + `<path d="M-10 -34 Q0 -22 10 -34 L6 -24 Q0 -18 -6 -24 Z" ${TEAL}/>`;
const idCard = () => soft(`<rect x="-30" y="-20" width="60" height="40" rx="7" ${CLAY}/>`) + `<circle cx="-13" cy="-2" r="9" ${TEAL}/><rect x="-14" y="10" width="2" height="0" fill="none"/>` + stroke("M2 -8 h18 M2 0 h14 M2 8 h18", TEAL_LIGHT, 3.2);
const link = () => `<rect x="-30" y="-11" width="34" height="22" rx="11" fill="none" stroke="${TEAL_DARK}" stroke-width="6"/><rect x="-4" y="-11" width="34" height="22" rx="11" fill="none" stroke="${TEAL_LIGHT}" stroke-width="6"/>`;
const node = (fill = "url(#teal)") => soft(`<rect x="-9" y="-9" width="18" height="18" rx="5" fill="${fill}"/>`);
const plus = (r = 11) => soft(`<circle r="${r}" ${TEAL}/>`) + stroke(`M0 ${-r * 0.45} v${r * 0.9} M${-r * 0.45} 0 h${r * 0.9}`, "#fff", r * 0.24);
const fingerprint = () => soft(`<circle r="20" ${CLAY}/>`) + stroke("M-9 10 c-4 -12 2 -20 9 -20 s13 8 9 20 M-4 12 c-3 -10 0 -15 4 -15 s7 5 5 15 M0 -2 v12", TEAL_DARK, 2.2);
const ticket = () => soft(`<path d="M-30 -16 h60 v10 a6 6 0 0 0 0 12 v10 h-60 v-10 a6 6 0 0 0 0 -12 z" ${TEAL}/>`) + `<path d="M-8 2 l14 -8 l-2 -3 l-16 6 l-4 -3 l-3 2 l5 6 z" fill="#e8faf6"/>` + stroke("M12 -6 v12", "#c9f3ea", 2);
const stamp = () => soft(`<circle r="18" fill="none" stroke="${TEAL_DARK}" stroke-width="3.5"/>`) + `<circle r="12.5" fill="none" stroke="${TEAL_DARK}" stroke-width="1.5" stroke-dasharray="2 3"/>` + stroke("M-6 0 l4 4 l8 -8", TEAL_DARK, 3);
const crate = (s = 1) => at(0, 0, s, soft(`<rect x="-16" y="-14" width="32" height="28" rx="5" ${CLAY}/>`) + `<rect x="-4" y="-14" width="8" height="11" rx="1.5" ${TEAL}/>`);
const bottle = () => soft(`<path d="M-8 -30 h16 v8 l6 8 v40 a6 6 0 0 1 -6 6 h-16 a6 6 0 0 1 -6 -6 v-40 l6 -8 z" ${CLAY}/>`) + `<rect x="-14" y="-2" width="28" height="16" fill="${TEAL_LIGHT}"/><rect x="-9" y="-36" width="18" height="8" rx="3" ${TEAL}/>`;
const tankSmall = () => cylinder({ w: 44, h: 44, band: true, mood: "smile" });
const fork = () => stroke("M-6 -20 v14 a6 6 0 0 0 12 0 v-14 M0 -20 v14 M0 0 v22", "#9aa6a3", 2.6);

/* ---------- scenes ---------- */
const scene = (...parts) => parts.join("");
const scenes = {
  // Restaurant POS
  "restaurant-pos-1": scene(ground(118, 70), at(118, 92, 1, screen({ w: 104, h: 76, mood: "grin", content: `<rect x="-36" y="18" width="20" height="10" rx="3" ${TEAL}/><rect x="-12" y="18" width="20" height="10" rx="3" fill="${TEAL_LIGHT}"/><rect x="12" y="18" width="20" height="10" rx="3" fill="${TEAL_LIGHT}"/>` })), `<rect x="108" y="130" width="20" height="26" rx="4" ${CLAY}/>`, at(196, 100, 0.95, receipt(54), 8), at(60, 112, 0.9, flip(mitten)), at(162, 52, 0.9, sparks())),
  "restaurant-pos-2": scene(ground(150, 62), at(150, 108, 0.95, pot({ mood: "smile" })), ground(64, 30), at(66, 104, 0.95, receipt(56), -8), at(66, 72, 0.7, face("wink")), arrow("M88 70 Q110 46 128 60")),
  "restaurant-pos-3": scene(ground(130, 70), at(130, 108, 1.05, box({ w: 96, h: 66, mood: "smile", tape: false })), at(100, 64, 1, veg()), at(124, 60, 1, leaf(-10)), at(150, 66, 1, veg("url(#mint)")), at(160, 58, 0.9, leaf(30)), at(196, 124, 0.95, check(16)), at(60, 116, 0.9, thumbsUp)),
  "restaurant-pos-4": scene(ground(124, 70), at(124, 100, 1, board({ mood: "smile" })), at(196, 56, 1, moon(14)), at(54, 54, 1, sun(11)), at(190, 126, 0.9, thumbsUp)),
  // Supermarket
  "supermarket-management-system-1": scene(ground(110, 64), at(110, 108, 1, box({ w: 86, h: 64, mood: "grin", tape: false })), at(110, 134, 0.75, barcode()), at(186, 90, 1.05, scanner(), -12), stroke("M150 84 L128 120", "#ff6b6b", 2.2)),
  "supermarket-management-system-2": scene(ground(124, 78), at(96, 128, 1, crate(1.1)), at(150, 128, 1, crate(1.1)), at(124, 98, 1, box({ w: 74, h: 56, mood: "smile" })), arrow("M196 72 A26 26 0 1 0 202 112", 5), at(54, 104, 0.9, check(14))),
  "supermarket-management-system-3": scene(ground(116, 60), at(110, 100, 1.05, calendar({ mood: "worried" })), ground(186, 22), at(188, 126, 0.95, bottle()), at(196, 66, 0.85, bell())),
  "supermarket-management-system-4": scene(ground(118, 64), at(118, 102, 1, bag({ mood: "grin" })), at(186, 140, 1, coins(4, 14)), at(54, 132, 1, coins(2, 12)), arrow("M168 98 L196 64", 5)),
  // Warehouse
  "warehouse-management-system-1": scene(ground(124, 52), at(124, 98, 1, doc({ mood: "smile" })), arrow("M30 98 H66", 6), arrow("M184 98 H220", 6), at(196, 138, 0.9, crate(1.1)), at(52, 138, 0.9, crate(1.1))),
  "warehouse-management-system-2": scene(ground(124, 76), at(124, 112, 1, warehouse({ mood: "smile" })), at(196, 146, 1, crate(1)), at(52, 146, 1, crate(1)), at(196, 120, 1, crate(0.8))),
  "warehouse-management-system-3": scene(ground(66, 34), ground(184, 34), at(66, 118, 0.95, box({ w: 62, h: 52, mood: "smile" })), at(184, 118, 0.95, box({ w: 62, h: 52, mood: "wink" })), arrow("M98 84 Q124 62 150 84", 5), arrow("M150 148 Q124 166 98 148", 5)),
  "warehouse-management-system-4": scene(ground(116, 60), at(116, 112, 1.05, box({ w: 90, h: 66, mood: "worried" })), at(186, 64, 1, bell()), at(60, 70, 1, magnifier(15))),
  // Logistics
  "logistics-management-system-1": scene(ground(120, 50), at(120, 98, 1, doc({ mood: "grin" })), at(176, 132, 1.1, stamp()), at(64, 126, 0.9, thumbsUp)),
  "logistics-management-system-2": scene(ground(126, 92), at(126, 120, 1, truck({ mood: "grin" })), at(206, 54, 0.9, person(0.8))),
  "logistics-management-system-3": scene(ground(196, 30), route("M40 150 C70 90 120 150 160 96 S196 56 196 60"), at(196, 60, 1.2, pin()), ground(70, 34), at(70, 124, 0.95, box({ w: 62, h: 52, mood: "curious" })), at(130, 66, 1, magnifier(16))),
  "logistics-management-system-4": scene(ground(110, 58), at(110, 108, 1, wallet({ mood: "smile" })), at(186, 144, 1, coins(3, 14)), at(184, 74, 0.55, truck({ mood: "smile" }))),
  // Travel agency
  "travel-agency-system-1": scene(at(60, 52, 0.85, cloud()), at(206, 132, 0.8, cloud()), ground(126, 70, 176), at(126, 100, 1, plane({ mood: "grin" }))),
  "travel-agency-system-2": scene(ground(110, 54), at(110, 104, 1, folder({ mood: "smile" })), at(186, 130, 1, idCard(), -8), at(184, 62, 0.85, ticket(), 12)),
  "travel-agency-system-3": scene(ground(110, 50), at(110, 100, 1, doc({ w: 70, h: 92, mood: "smile", lines: false })), `<g transform="translate(110 140)">${[-20, 0, 20].map(x => `<rect x="${x - 7}" y="-8" width="14" height="10" rx="3" fill="${x ? TEAL_LIGHT : TEAL_DARK}"/>`).join("")}</g>`, at(186, 74, 1, ticket(), -10), at(188, 140, 1, coins(2, 13))),
  "travel-agency-system-4": scene(ground(104, 40), at(104, 100, 1.4, receipt(64)), at(104, 92, 0.75, face("smile")), at(184, 110, 0.7, calendar({ faceOn: false })), at(60, 140, 1, coins(3, 12))),
  // Attendance
  "attendance-system-1": scene(ground(110, 50), at(110, 104, 1, alarmBells(40)), at(110, 104, 1, clock({ mood: "grin" })), at(186, 128, 1, fingerprint()), at(184, 72, 0.9, check(13))),
  "attendance-system-2": scene(ground(110, 54), at(110, 104, 1, calendar({ mood: "smile" })), at(186, 70, 1, sun(12)), at(186, 132, 0.9, plus(14))),
  "attendance-system-3": scene(ground(112, 56), at(112, 108, 1, envelope({ mood: "grin" })), at(188, 140, 1, coins(4, 14)), at(56, 128, 0.9, thumbsUp)),
  "attendance-system-4": scene(ground(110, 64), at(110, 100, 1, board({ mood: "smile" })), at(188, 116, 0.9, person(0.85, "wink")), at(60, 128, 0.7, person(0.7))),
  // Fuel station
  "fuel-station-management-system-1": scene(ground(110, 54), at(110, 104, 1, pump({ mood: "grin" })), at(192, 128, 1, drop(1)), at(188, 70, 0.8, coins(2, 12))),
  "fuel-station-management-system-2": scene(ground(118, 70), at(118, 108, 1, cylinder({ w: 92, h: 70, mood: "smile" })), at(118, 158, 0.9, gauge()), at(198, 80, 0.9, drop(0.9))),
  "fuel-station-management-system-3": scene(ground(120, 54), at(120, 100, 1, ledger({ mood: "smile" })), at(190, 128, 0.85, person(0.8, "smile")), at(56, 120, 1, coins(2, 13))),
  "fuel-station-management-system-4": scene(ground(116, 66), at(116, 100, 1, board({ mood: "smile" })), at(192, 128, 1, drop(0.9)), at(196, 60, 1, moon(12)), at(50, 60, 1, sun(10))),
  // Tailoring
  "tailoring-management-system-1": scene(ground(110, 54), at(110, 102, 1, tape({ mood: "grin" })), at(56, 74, 0.9, sparks())),
  "tailoring-management-system-2": scene(ground(110, 50), at(110, 104, 1, spool({ mood: "smile" })), at(188, 96, 1, needle()), at(178, 146, 0.8, scissors())),
  "tailoring-management-system-3": scene(ground(98, 50), at(98, 108, 1, shirt()), at(98, 112, 0.7, face("smile")), at(184, 104, 0.85, calendar({ faceOn: false })), at(202, 66, 0.8, check(13))),
  "tailoring-management-system-4": scene(ground(108, 40), at(110, 106, 1.2, bigCoin(26)), at(110, 104, 0.8, face("grin")), at(178, 128, 1, coins(3, 13)), at(170, 66, 1.1, scissors())),
  // Nazer accounting
  "accounting-software-1": scene(ground(116, 54), at(116, 100, 1, ledger({ mood: "wink" })), at(64, 116, 1, thumbsUp), at(178, 138, 1, check(16))),
  "accounting-software-2": scene(ground(118, 62), at(118, 104, 1, wallet({ mood: "grin" })), arrow("M196 70 Q214 98 196 124", 5), arrow("M42 124 Q24 98 42 70", 5), at(196, 148, 0.8, coin(12)), at(44, 54, 0.8, coin(12))),
  "accounting-software-3": scene(ground(124, 80), at(84, 92, 1.15, note("؋"), -8), at(164, 116, 1.15, note("$"), 8), arrow("M118 60 Q150 56 166 82", 4.5), arrow("M128 152 Q96 156 82 126", 4.5)),
  "accounting-software-4": scene(ground(118, 66), at(118, 100, 1, board({ mood: "wink" })), at(192, 72, 1, sparks()), at(190, 132, 0.9, thumbsUp)),
  // Mashal oil and gas
  "oil-and-gas-software-1": scene(ground(118, 92), at(118, 112, 0.95, truck({ mood: "worried", tank: true })), at(204, 66, 1, magnifier(16)), at(40, 70, 0.8, drop(0.9))),
  "oil-and-gas-software-2": scene(ground(110, 50), at(110, 100, 1, doc({ mood: "grin" })), at(184, 140, 1, coins(4, 14)), arrow("M168 102 L196 64", 5)),
  "oil-and-gas-software-3": scene(ground(124, 64), at(124, 104, 1, pie({ mood: "smile" })), at(46, 118, 0.75, person(0.8, "smile")), at(204, 118, 0.75, person(0.8, "wink"))),
  "oil-and-gas-software-4": scene(ground(110, 64), at(110, 112, 1, cylinder({ w: 96, h: 74, mood: "smile" })), at(190, 70, 1.15, pin()), route("M190 100 C200 130 160 160 150 160")),
  // Shared benefits
  "shared-1": scene(ground(118, 50), at(118, 100, 1, shield({ mood: "smile" })), at(176, 136, 1, check(16)), at(62, 118, 1, thumbsUp)),
  "shared-2": scene(ground(116, 64), at(116, 100, 1, board({ mood: "curious" })), at(190, 128, 1, magnifier(17)), at(190, 62, 0.9, sparks())),
  "shared-3": scene(ground(112, 58), at(112, 108, 1, wallet({ mood: "smile" })), at(182, 70, 1, magnifier(16)), at(188, 146, 1, coins(2, 13))),
  "shared-4": scene(route("M124 98 L48 60 M124 98 L200 60 M124 98 L48 146 M124 98 L200 146"), at(48, 60, 1.2, node()), at(200, 60, 1.2, node("url(#mint)")), at(48, 146, 1.2, node("url(#mint)")), at(200, 146, 1.2, node()), ground(124, 50), at(124, 104, 1, cylinder({ w: 76, h: 72, mood: "grin" }))),
};

mkdirSync(OUT, { recursive: true });
for (const [name, body] of Object.entries(scenes)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 248 190" width="248" height="190">${defs}<ellipse cx="124" cy="100" rx="112" ry="86" fill="url(#glow)"/>${body}</svg>\n`;
  writeFileSync(join(OUT, `${name}.svg`), svg);
}
console.log(`${Object.keys(scenes).length} illustrations written to ${OUT}`);
