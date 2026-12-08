---
name: product-sales-deck
description: "MUST use when Dejul asks for sales slides / a sales presentation / sales enablement material
             for a product (first used for MyTrustMail, requested by the CEO for the sales team):
             a customer pitch deck and an internal sales training deck as real PowerPoint (.pptx) files,
             with speaker notes, a verified feature matrix, FAQ, objection handling, discovery questions,
             demo script and pitch script. Triggers on 'buat slide sales', 'sales deck', 'sales
             presentation', 'slide untuk team sales', 'pitch deck', 'sales enablement', 'sales training
             slide', 'CEO nak slide', 'customer presentation', or when Dejul pastes the 'MASTER PROMPT:
             Enterprise Product Sales Presentation & Sales Enablement' prompt."
---

# Product Sales Deck — customer pitch + sales training (.pptx)
*Dejul's master prompt, executed the Jessy way: verify every claim in the product's code, then build two real PowerPoint decks.*

## Activation

When this skill activates, output:

`📊 Product sales deck — checking the product first, then building the customer + training decks...`

## What this skill produces

| # | Deliverable | Where it lives |
|---|---|---|
| 1 | Customer sales deck (10–12 slides) | `<Product> - Customer Sales Presentation.pptx` |
| 2 | Internal sales training deck (12–18 slides, footer "INTERNAL – not for customers") | `<Product> - Sales Training Presentation.pptx` |
| 3 | Feature matrix (verified ✓ / limited ◐ / to confirm ?) | training deck slide |
| 4 | FAQ (12 questions from the prompt) | 2 training slides |
| 5 | Customer discovery questions | training slide |
| 6 | Demo checklist + 11-step demo script (show / audience sees / say / takeaway) | 2 training slides |
| 7 | Pitch script (30 s + 2-minute Problem → Solution → Proof → Ask) | training slide |
| 8 | Objection handling | training slide |
| – | Customer PDF (slides only, no notes) = the file customers receive | `<Product> - Customer Sales Presentation.pdf` (`export-slides.ps1 -Pdf`) |
| – | Internal presenter guidance taken out of the customer deck (per slide: coaching, never-say, visuals, to-confirm) | `<Product> - Customer Deck Presenter Guidance (INTERNAL).md` |
| – | Validation notes: what was verified (with source), limits, open questions for the product team, screenshots to add | `<Product>-Sales-Kit-Validation-Notes.md` beside the decks |

Speaker notes: training deck = `KEY MESSAGE`, `SCRIPT`, `POINTS`, `INTERNAL`, `VISUAL / SCREENSHOT`, `TO CONFIRM WITH PRODUCT TEAM`.
Customer deck = `KEY MESSAGE`, `SCRIPT`, `POINTS` only. A .pptx gets forwarded, so its notes must be safe for a customer to read. The `notes()` helper in `build-decks.js` routes `internal` / `visual` / `confirm` to the INTERNAL guidance file when `CUSTOMER_MODE` is on.
The full prompt is in `references/master-prompt.md` — read it before building; it defines the slide lists, FAB, discovery questions, FAQ list and design guidelines.

## Protocol

1. **Output folder.** Use the folder Dejul names. If none: ask once. (MyTrustMail = `C:\PROJECTS\SEQURE MAIL\Documentation\Others\`.) Build scripts go in `<output>\sales-deck-build\`.
2. **Validate the product before writing a single claim** (prompt §8). Read the product's own code and docs, not memory alone:
   - client manifests (browser extension `manifest.json`, Outlook `manifest.xml`) → which platforms really exist;
   - UI strings in the client code → real labels for mock-ups ("Signature verified", toggle names, classification names);
   - portal controllers → what a *company* admin can do vs what only the *platform* admin can do (look for "Only a platform administrator…" guards);
   - pricing page → plan names and prices, and cross-check every listed feature against the code and the project memory (pricing pages list features that were parked or removed);
   - payment flow → is checkout real or demo mode;
   - store / listing docs → approved marketing wording and "never say" rules.
   Record each verified item with its source in the validation notes. Anything not proven → `?` in the matrix + "TO CONFIRM" in notes + open-questions list. Never invent stats, testimonials, certifications or customer names.
3. **Correct the brief where the product differs**, and say so in the report. Typical cases: a brief that lists one browser extension per browser as separate products when it is one extension running in several browsers; a "self-service" purchase that the code shows is not live yet. Product-specific findings go in the validation notes, not here.
4. **Write the build script** `build-decks.js` (copy the MyTrustMail one as the template — same structure: mock-up helpers, `notes()` helper, `customerDeck()`, `trainingDeck()`). Content rules:
   - customer deck: problem → solution → features (FAB) → platforms → portal → plans → how it works → benefits → demo → CTA; no prices on the customer deck; honest "not available yet" line;
   - training deck: one-minute summary, components, signing + encryption explained with an analogy + "key point" band, signing vs encryption table, recipient experience, matrix, portal who-does-what, subscriptions (prices marked *indicative – confirm*), discovery, demo ×2, FAQ ×2, objections, pitch, say / never-say / open questions;
   - mock-ups (compose window, received message, portal table, audit log) are labelled "Illustration – replace with a real screenshot" and use fictional names only.
5. **Build → validate → render → look** (all required; see Toolchain):
   - `node build-decks.js <out>` → `validate.py` on both decks → `export-slides.ps1` (real PowerPoint renders) → combine pairs with ImageMagick and **look at every slide**.
   - Check: text overflow / cut words, title wrapping into the lead line (keep content titles ≤ ~50 characters at 28 pt), elements overlapping (pills vs buttons), tables touching the footer (table bottom ≤ 6.85"), big empty areas in cards (shrink the card or add a "key point" band).
   - Fix in the script, rebuild, re-render only what changed. Stop when clean.
6. **Deliver**: copy the `.pptx` files to the output folder, write the validation notes, then **list the folder** to confirm names and content survived (writes outside the memory repo can come back renamed — see feedback memory).
7. **Report to Dejul** (Malay chat): file paths, slide counts, the corrections to the brief, the open questions for the product team, and the screenshots he should drop in.

## Toolchain (Windows, this PC)

| Need | How |
|---|---|
| pptxgenjs, react, react-dom, react-icons, sharp | `npm install pptxgenjs react-icons react react-dom sharp jszip` in a scratchpad folder (not installed globally) |
| python-pptx etc. for the pptx skill scripts | `pip install --user python-pptx defusedxml lxml` |
| Theme colors + validation | Anthropic `pptx` skill: `scripts/apply_theme.js`, `scripts/office/validate.py`, `scripts/slide_text.py` |
| Rendering | **No LibreOffice here** → `scripts/export-slides.ps1` drives real PowerPoint over COM (`-Pdf` also saves a PDF) |
| Contact sheets | ImageMagick: `magick a.png b.png -resize 1300x -append pair.jpg` |

Run (Git Bash):
```bash
SP=<scratchpad>/deck   # has node_modules
NODE_PATH="$SP/node_modules" \
PPTX_SKILL_APPLY_THEME="<pptx skill>/scripts/apply_theme.js" \
DECK_KIT="<this skill>/scripts/deck-kit.js" \
PRODUCT_ICON="<product icon png>" \
node "<output>/sales-deck-build/build-decks.js" "$SP/out"
python "<pptx skill>/scripts/office/validate.py" "$SP/out/<deck>.pptx"
powershell -ExecutionPolicy Bypass -File "<this skill>/scripts/export-slides.ps1" -Deck "$SP/out/<deck>.pptx" -OutDir "$SP/out/png"
```

## deck-kit.js (this skill's `scripts/`)

Product-neutral building blocks on pptxgenjs, structured-deck style (theme + layouts + sections + scheme colors):
- `createDeck({ footer, palette, title, company })` → layouts `DARK_TITLE`, `DARK_SECTION`, `CONTENT` (left-aligned 28 pt title, footer, slide number); `titleSlide / sectionSlide / contentSlide(section, title)`; `save(file)` writes and applies the theme.
- Components: `card` (shadowed rounded card, icon tile, heading, body), `iconTile` (deck motif: icon in a tinted rounded square), `flow` (numbered step icons with arrows), `table` (navy header, zebra rows), `status` (✓ / ◐ / – / ? cells for matrices), `pill`, `lead`, `screenshotFrame`, `roundedImage` (app icon with clean rounded corners), `icon(name, hex)` (react-icons lu / si / pi / fa6 / md → PNG).
- Palette `PALETTES.navyCyan` = the prompt's look: navy `0B1D51`, corporate blue `1E5EFF`, cyan `22B8E6`, green / amber / red for verified / limited / risk. Font Arial (prompt allows Aptos/Inter/Arial; Aptos renders unreliably).

## Customer deck = customer-safe (Dejul's check, 2026-12-07)

The first MyTrustMail build leaked internal text into the customer deck. Dejul spotted it ("macam ada info pasal internal training"). Before delivering, scan the customer deck's slides AND notes:
`python slide_text.py "<customer>.pptx" | grep -iE "replace with|never say|demo mode|to confirm|product team|do not|training deck|internal"` → must return nothing.
- Mock-up label on customer slides = "Illustration" only (the training deck may say "replace with a real screenshot").
- No sales-technique labels on customer slides: FAB pills read "WHAT IT DOES / WHAT YOU SEE / WHY IT MATTERS", not FEATURE / ADVANTAGE / BENEFIT.
- No coaching ("ask for a date", "don't quote stats"), no gaps ("demo mode", "to confirm"), no price-list instructions in customer notes.
- Customers get the PDF. The .pptx is for presenting (Presenter View).

## Rules that keep the decks honest

- One slide, one message; FAB on feature slides; customer's problem first.
- Only ✓ items are sold. ◐ = say the limit. ? = "Let me confirm with our product team."
- Product-specific wording rules come from the product's own approved texts (store listing, privacy notes). For MyTrustMail: say "encrypted on your device", "MSC Trustgate never receives your message content", "keys managed by MSC Trustgate in Malaysia"; never "end-to-end", "zero-knowledge", "only you hold the keys", "stored in an HSM".
- No real customer data in mock-ups or demo steps.
- This plugin repo is PUBLIC: product facts, prices, URLs and open questions stay in the product's own folder (build script + validation notes), never in this skill.

## Run log

| Date | Product | Result |
|---|---|---|
| 2026-12-07 | MyTrustMail (CEO request for the sales team) | Customer 12 slides + Training 18 slides, validate PASSED, rendered in PowerPoint and reviewed; 9 open questions for the product team |
| 2026-12-07 | MyTrustMail — Dejul's review | Customer deck leaked internal text (screenshot labels, FAB labels, coaching notes) → customer-safe mode + INTERNAL guidance md + customer PDF; `export-slides.ps1 -Pdf` bug fixed ($pdf overwrote the -Pdf switch) |
