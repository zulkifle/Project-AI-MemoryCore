// deck-kit.js — reusable building blocks for enterprise SaaS / cybersecurity sales decks (pptxgenjs).
// Product-neutral: the product content lives in the per-product build script, never here.
//
//   const kit = require("<skill>/scripts/deck-kit.js");
//   const deck = kit.createDeck({ footer: "Product | Customer presentation", palette: kit.PALETTES.navyCyan });
//   const s = deck.contentSlide("Section", "Slide title");  ... kit helpers take (deck, slide, ...)
//   await deck.save("out.pptx");                            // writes + applies the theme colors
//
// Run node with NODE_PATH pointing at a node_modules that has pptxgenjs, react, react-dom,
// react-icons and sharp (see SKILL.md "Toolchain").
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");

const W = 13.333, H = 7.5;           // LAYOUT_WIDE
const MX = 0.6;                       // side margin
const CONTENT_TOP = 1.45;             // first y under the title on content slides
const CONTENT_BOTTOM = 6.85;          // last y above the footer

const PALETTES = {
  // Dark navy + corporate blue + cyan accent (enterprise security look)
  navyCyan: {
    name: "Navy Cyan Security",
    dk1: "1A2233", lt1: "FFFFFF", dk2: "0B1D51", lt2: "EEF4FF",
    accent1: "1E5EFF", accent2: "22B8E6", accent3: "16A34A", accent4: "D97706",
    accent5: "DC2626", accent6: "5B6B86", hlink: "1E5EFF", folHlink: "5B6B86",
  },
};

// ---------- icons (react-icons → PNG) ----------
const iconCache = new Map();
function iconComponent(name) {
  const packs = ["lu", "si", "pi", "fa6", "md"];
  for (const p of packs) {
    try {
      const mod = require(`react-icons/${p}`);
      if (mod[name]) return mod[name];
    } catch (_) { /* pack missing */ }
  }
  throw new Error(`Icon not found in react-icons lu/si/pi/fa6/md: ${name}`);
}
async function icon(name, hex, px = 256) {
  const key = `${name}|${hex}|${px}`;
  if (iconCache.has(key)) return iconCache.get(key);
  let svg = ReactDOMServer.renderToStaticMarkup(React.createElement(iconComponent(name), { size: px, color: "#" + hex }));
  svg = svg.replace(/currentColor/g, "#" + hex);
  if (!/xmlns=/.test(svg)) svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  const buf = await sharp(Buffer.from(svg)).resize(px, px).png().toBuffer();
  const data = "image/png;base64," + buf.toString("base64");
  iconCache.set(key, data);
  return data;
}

// Rounded-corner PNG from any image file (e.g. an app icon with black corners).
async function roundedImage(file, px = 512, radiusRatio = 0.22) {
  const r = Math.round(px * radiusRatio);
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}"><rect x="0" y="0" width="${px}" height="${px}" rx="${r}" ry="${r}"/></svg>`);
  const inset = Math.round(px * 0.035); // trim the source's dark edge
  const buf = await sharp(file).resize(px + inset * 2, px + inset * 2).extract({ left: inset, top: inset, width: px, height: px })
    .composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

// ---------- deck ----------
function createDeck({ footer, palette = PALETTES.navyCyan, title = "Presentation", author = "", company = "" }) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.title = title;
  if (author) pres.author = author;
  if (company) pres.company = company.replace(/&(?!amp;)/g, "&amp;");
  const THEME = { name: palette.name, headFontFace: "Arial", bodyFontFace: "Arial", colors: { ...palette } };
  delete THEME.colors.name;
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;
  const P = palette; // hex values, for hex-only options (shadows) and icons

  // Layout: dark title / closing
  pres.defineSlideMaster({
    title: "DARK_TITLE",
    background: { color: P.dk2 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: MX, y: 2.35, w: 8.4, h: 1.6, fontSize: 40, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: MX, y: 4.1, w: 8.4, h: 1.1, fontSize: 20, color: C.accent2, valign: "top", align: "left", margin: 0 }, text: "" } },
      { text: { text: footer, options: { x: MX, y: 6.85, w: 8, h: 0.3, fontSize: 11, color: C.background2, margin: 0 } } },
    ],
  });
  // Layout: section divider (dark)
  pres.defineSlideMaster({
    title: "DARK_SECTION",
    background: { color: P.dk2 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: MX, y: 2.9, w: 12, h: 1.0, fontSize: 36, bold: true, color: C.background1, valign: "middle", align: "left", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: MX, y: 3.95, w: 12, h: 0.8, fontSize: 18, color: C.accent2, valign: "top", align: "left", margin: 0 }, text: "" } },
    ],
    slideNumber: { x: 12.25, y: 6.85, w: 0.5, h: 0.3, fontSize: 10, color: P.lt2, align: "right" },
  });
  // Layout: content (white) — title + footer + number; everything else composed per slide
  pres.defineSlideMaster({
    title: "CONTENT",
    background: { color: P.lt1 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: MX, y: 0.35, w: 12.1, h: 0.85, fontSize: 28, bold: true, color: C.text2, valign: "middle", align: "left", margin: 0 }, text: "" } },
      { text: { text: footer, options: { x: MX, y: 7.0, w: 9, h: 0.28, fontSize: 10, color: C.accent6, margin: 0 } } },
    ],
    slideNumber: { x: 12.25, y: 7.0, w: 0.5, h: 0.28, fontSize: 10, color: P.accent6, align: "right" },
  });

  let currentSection = null;
  const deck = {
    pres, C, P, THEME,
    section(name) { if (name !== currentSection) { pres.addSection({ title: name }); currentSection = name; } },
    titleSlide(section, title, subtitle) {
      deck.section(section);
      const s = pres.addSlide({ masterName: "DARK_TITLE", sectionTitle: section });
      s.addText(title, { placeholder: "title" });
      if (subtitle) s.addText(subtitle, { placeholder: "body" });
      return s;
    },
    sectionSlide(section, title, subtitle) {
      deck.section(section);
      const s = pres.addSlide({ masterName: "DARK_SECTION", sectionTitle: section });
      s.addText(title, { placeholder: "title" });
      if (subtitle) s.addText(subtitle, { placeholder: "body" });
      return s;
    },
    contentSlide(section, title) {
      deck.section(section);
      const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
      s.addText(title, { placeholder: "title" });
      return s;
    },
    async save(file) {
      await pres.writeFile({ fileName: file });
      const { applyTheme } = require(process.env.PPTX_SKILL_APPLY_THEME || "./apply_theme.js");
      await applyTheme(file, THEME);
      return file;
    },
  };
  return deck;
}

// ---------- components ----------
const shadow = (P) => ({ type: "outer", color: "0B1D51", opacity: 0.12, blur: 10, offset: 2, angle: 90 });

// Text block: array of {text, ...opts} or a string
function text(deck, s, content, opts) {
  s.addText(content, { isTextBox: true, margin: 0, valign: "top", fontSize: 16, color: deck.C.text1, ...opts });
}

// Icon inside a rounded tinted tile (the deck motif)
async function iconTile(deck, s, x, y, size, iconName, { dark = false, tone = "accent1" } = {}) {
  const { C, P } = deck;
  s.addShape(deck.pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w: size, h: size, rectRadius: size * 0.22,
    fill: { color: dark ? C[tone] : C.background2 }, line: { type: "none" }, objectName: `icon tile ${iconName}`,
  });
  const pad = size * 0.24;
  s.addImage({ data: await icon(iconName, dark ? P.lt1 : P[tone]), x: x + pad, y: y + pad, w: size - pad * 2, h: size - pad * 2, altText: iconName });
}

// Card: white rounded box with shadow, optional icon tile, heading and body
async function card(deck, s, x, y, w, h, { iconName, heading, body, tone = "accent1", fill, bodySize = 14, headSize = 17 }) {
  const { C } = deck;
  s.addShape(deck.pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.12, fill: { color: fill || C.background1 }, line: { color: C.background2, width: 1 },
    shadow: shadow(deck.P), objectName: `card ${heading}`,
  });
  let ty = y + 0.3;
  if (iconName) { await iconTile(deck, s, x + 0.3, y + 0.3, 0.7, iconName, { tone }); ty = y + 1.15; }
  const runs = [{ text: heading, options: { bold: true, fontSize: headSize, color: C.text2, breakLine: !!body } }];
  if (body) {
    const items = Array.isArray(body) ? body : [body];
    items.forEach((b, i) => runs.push({ text: b, options: { fontSize: bodySize, color: C.text1, breakLine: i < items.length - 1, paraSpaceBefore: i === 0 ? 6 : 4 } }));
  }
  text(deck, s, runs, { x: x + 0.3, y: ty, w: w - 0.6, h: y + h - ty - 0.2 });
}

// Horizontal process flow: numbered circles + label + caption, connected by arrows
async function flow(deck, s, steps, { x = MX, y = 2.0, w = W - 2 * MX, iconSize = 1.0, captionH = 1.6 } = {}) {
  const { C } = deck;
  const n = steps.length, gap = 0.35;
  const colW = (w - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const cx = x + i * (colW + gap);
    const st = steps[i];
    await iconTile(deck, s, cx + (colW - iconSize) / 2, y, iconSize, st.icon, { dark: true, tone: st.tone || "accent1" });
    s.addShape(deck.pres.shapes.OVAL, { x: cx + (colW - iconSize) / 2 - 0.15, y: y - 0.15, w: 0.42, h: 0.42, fill: { color: C.accent2 }, line: { color: C.background1, width: 1.5 }, objectName: `step ${i + 1} number` });
    text(deck, s, String(i + 1), { x: cx + (colW - iconSize) / 2 - 0.15, y: y - 0.15, w: 0.42, h: 0.42, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
    if (i < n - 1) {
      s.addShape(deck.pres.shapes.RIGHT_ARROW, { x: cx + (colW + iconSize) / 2 + 0.15, y: y + iconSize / 2 - 0.13, w: colW - iconSize + gap - 0.3, h: 0.26, fill: { color: C.background2 }, line: { type: "none" }, objectName: `arrow ${i + 1}` });
    }
    text(deck, s, [
      { text: st.label, options: { bold: true, fontSize: 16, color: C.text2, breakLine: true } },
      { text: st.caption || "", options: { fontSize: 13, color: C.text1, paraSpaceBefore: 4 } },
    ], { x: cx, y: y + iconSize + 0.25, w: colW, h: captionH, align: "center" });
  }
}

// Table with a navy header row and light zebra rows. rows = [[...header], [...], ...]; cells may be
// strings or {text, options}. status(): ready-made coloured cell for feature matrices.
function table(deck, s, rows, { x = MX, y = CONTENT_TOP + 0.1, w = W - 2 * MX, colW, fontSize = 13, headSize = 13, rowH } = {}) {
  const { C } = deck;
  const out = rows.map((r, ri) => r.map((cell) => {
    const c = typeof cell === "object" && cell !== null && "text" in cell ? cell : { text: String(cell) };
    const base = ri === 0
      ? { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: headSize }
      : { color: C.text1, fill: { color: ri % 2 === 0 ? C.background2 : C.background1 }, fontSize };
    return { text: c.text, options: { ...base, ...(c.options || {}), valign: "middle", margin: [4, 8, 4, 8] } };
  }));
  s.addTable(out, { x, y, w, colW, border: { type: "solid", pt: 0.75, color: deck.P.lt2 }, rowH, autoPage: false });
}
function status(deck, kind, label) {
  const map = { yes: ["accent3", "✓ "], partial: ["accent4", "◐ "], no: ["accent6", "– "], confirm: ["accent4", "? "] };
  const [tone, mark] = map[kind];
  return { text: mark + label, options: { color: deck.C[tone], bold: kind !== "no" } };
}

// Pill / tag
function pill(deck, s, x, y, label, { tone = "accent1", w, dark = true, fontSize = 12 } = {}) {
  const { C } = deck;
  const width = w || Math.max(0.9, label.length * 0.085 + 0.4);
  s.addShape(deck.pres.shapes.ROUNDED_RECTANGLE, { x, y, w: width, h: 0.34, rectRadius: 0.17, fill: { color: dark ? C[tone] : C.background2 }, line: { type: "none" }, objectName: `pill ${label}` });
  text(deck, s, label, { x, y, w: width, h: 0.34, fontSize, bold: true, color: dark ? C.background1 : C[tone], align: "center", valign: "middle" });
  return width;
}

// "Replace with a real screenshot" frame — only where no mockup is drawn
function screenshotFrame(deck, s, x, y, w, h, caption) {
  const { C } = deck;
  s.addShape(deck.pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: C.background2 }, line: { color: C.accent6, width: 1, dashType: "dash" }, objectName: "screenshot placeholder" });
  text(deck, s, [{ text: "Product screenshot", options: { bold: true, fontSize: 14, color: C.accent6, breakLine: true } }, { text: caption, options: { fontSize: 12, color: C.accent6 } }],
    { x: x + 0.3, y: y + h / 2 - 0.4, w: w - 0.6, h: 0.8, align: "center", valign: "middle" });
}

// Big statement line at the top of a content slide (the slide's one message)
function lead(deck, s, message, { y = 1.2, size = 18 } = {}) {
  text(deck, s, message, { x: MX, y, w: W - 2 * MX, h: 0.55, fontSize: size, color: deck.C.accent6, italic: false });
}

module.exports = { W, H, MX, CONTENT_TOP, CONTENT_BOTTOM, PALETTES, icon, roundedImage, createDeck, text, iconTile, card, flow, table, status, pill, screenshotFrame, lead, shadow };
