---
name: monthly-claim
description: "MUST use when Dejul wants his monthly company claim (Baucar Wang Runcit / petty cash
             voucher) made from screenshots: phone bill, Claude subscription, or any other receipt he
             drops into his Google Drive claim folder. Jessy reads the screenshots, fills the
             Baucaruncit sheet of his Excel template (date, details, bill/receipt no, amount, amount in
             Malay words), pastes each document on its own page, and saves .xls + .pdf in the same
             Drive folder. Triggers on 'claim', 'buat claim', 'claim bulan [X]', 'claim NOV 2026',
             'baucar wang runcit', 'petty cash claim', 'monthly claim', 'dah upload gambar claim'."
---

# Monthly Claim — Baucar Wang Runcit
*Zul uploads screenshots → Jessy fills the voucher, pastes the proof, exports the PDF.*

## Activation

When this skill activates, output:

`🧾 Monthly claim — reading the screenshots in the claim folder...`

## Paths (remember these)

| What | Path |
|---|---|
| Monthly folder (input screenshots + output) | `G:\My Drive\CLAIM COMPANY\<MON YYYY>\` e.g. `NOV 2026`, `DEC 2026` (3-letter month, uppercase) |
| Excel template | `G:\Other computers\WORK\OTHERS\Claim\Borang Claim-All in.xls` (sheet `Baucaruncit`) |
| Script | `scripts/fill-claim.ps1` in this skill |
| Output | `Claim <Month> <YYYY>.pdf` + `.xls` in the same monthly folder, e.g. `Claim November 2026.pdf` |

- Each month has its **own folder**. If Zul names the month, use it. If not, list `G:\My Drive\CLAIM COMPANY\` and take the newest folder without a `Claim *.pdf`. Ask if two folders qualify.
- The template is only **copied**. Never write to it (it is Zul's working file and may be open in Excel).
- The output workbook keeps only the `Baucaruncit` sheet. The template's other sheets (Klang Valley travel, Out Station, Travel Request) are not part of this claim.

## Protocol

1. **List** the monthly folder. Inputs = `*.png|*.jpg|*.jpeg` (and PDFs, if Zul drops one). Ignore `Claim *.pdf/.xls` from an earlier run.
2. **Read every image** with the Read tool. Group images into documents: one row = one claimable payment. A bank-debit line and its invoice are one document.
3. **Extract** the four fields per document using the rules below. Do not guess. If a field is missing or unreadable, ask Zul for that one item and fill the rest.
4. **Write `items.json`** in the scratchpad: rows sorted by date ascending; inside a document, list images in display order (bank line first, then invoice).
5. **Run the script**:
   ```powershell
   & "<skill>\scripts\fill-claim.ps1" -ItemsJson "<scratchpad>\items.json" `
     -OutDir "G:\My Drive\CLAIM COMPANY\NOV 2026" -Name "Claim November 2026"
   ```
6. **Verify** (do not skip): Read the output PDF and check: page count = 1 + number of documents, no blank page; every row matches its screenshot; Jumlah = sum; words line matches Jumlah.
7. **Report** to Zul: the row table, Jumlah + words, the PDF path, and any item you flagged. Remind him which items still need a signature (`CLAIM STEP.txt` in the old Claim folder lists the signing order).

### items.json

```json
{ "items": [
  { "date": "2026-11-25", "desc": "Claude AI subscription", "ref": "<invoice no>", "amount": 90.32,
    "images": ["claude.png", "claude receipt.png"] },
  { "date": "2026-11-26", "desc": "Postpaid celcom digi", "ref": "<bill statement no>", "amount": 85.45,
    "images": ["<celcom screenshot>.png"] }
] }
```
`date` = `yyyy-MM-dd`. Images are relative to `-OutDir`. Max 12 rows (template rows 12-23).

## Field rules per document type

| Document | Tarikh | Butir-butir | No. Bil / Resit | Amaun (RM) | Images |
|---|---|---|---|---|---|
| CelcomDigi postpaid bill | **Bill Date** | `Postpaid celcom digi` | **Bill Statement Number** (not Account/Service No.) | **Total Amount Due**. If Overdue Charges > 0, use **Current Charges** and flag it | Bill page 1 |
| Claude (Anthropic) subscription | Invoice **Date of issue** | `Claude AI subscription` | **Invoice number** shown on the invoice (e.g. `XXXXXXXX-0013`, increments monthly) | The **RM** on the bank-debit screenshot (`USD 21.60 ANTHROPIC* CLAUDE ... -RM xx.xx`), not a USD conversion | Bank line on top, invoice below, same page |
| Clinic receipt (child's visit, phone photo of paper receipt) | Receipt **Date** | `Rawatan klinik anak` | Receipt **No.** | Receipt **Total** | The photo. Remind Zul to check with finance whether medical goes on this voucher or a separate medical claim form |
| Anything else | Receipt/bill date | Short plain description in the same style | The number printed on the attached image | RM actually paid | All its screenshots |

Rules that came from real corrections:
- **The ref number must be visible on the attached screenshot.** Oct 2026: the voucher used a receipt number that wasn't in any attached image, so finance couldn't match it. Use the invoice number shown, or ask Zul for a screenshot of the receipt that carries the number he wants.
- **Claude amount = bank RM, never computed.** The invoice is in USD; the bank's FX changes every month (RM89.42 in Oct, RM90.32 in Nov for the same USD 21.60). If the bank-debit screenshot is missing, ask for it. Don't convert.
- Ref numbers are written as **text** (keeps leading zeros and dashes). Dates show as `dd-mmm-yy` (`26-Nov-26`), like the template.

## Amount in words (A26)

The script builds it. Format follows Zul's template exactly:

`(RM Satu Ratus Enam Puluh Sembilan Ringgit dan Dua Puluh Dua Sen Sahaja)` = 169.22

- `Satu Ratus` / `Satu Ribu` (not `Seratus` / `Seribu`), `Sepuluh`, `Sebelas`, `Dua Belas`... `Sembilan Belas`, `Dua Puluh`...
- No sen → `(RM Dua Belas Ringgit Sahaja)`.
- Quick check: `fill-claim.ps1 -WordsOnly 175.77`.

## Layout (what the script does)

- Clears rows 12-23, removes last month's pasted pictures (keeps the logo), fills rows, keeps `D24 = SUM(D12:D23)`, writes A26.
- Page 1 = form block `A:E`. Each document gets its own A4 block of 10 columns (`F:O`, `P:Y`, `Z:AI`...) with a manual page break, pictures scaled to fit (max 432pt wide), stacked with a 20pt gap, centred.
- Restores the template zoom (95%) after resetting page breaks, then checks `Pages.Count = 1 + documents`, stepping zoom down if needed. Fails loudly otherwise.
- Saves `.xls` (FileFormat 56) and exports only that sheet's print area to PDF. Re-running replaces the month's output.

## Gotchas

| Symptom | Cause / fix |
|---|---|
| `Image not found: ...Screenshot ... at 5.41.53 PM.png` | macOS screenshot names have U+202F before `PM`. The script matches names ignoring the kind of space; pass the name as you read it |
| `Specified cast is not valid` on a COM property | PowerShell passed a PSObject / int to Excel. Cast to `[string]` / `[double]` before assigning |
| Blank page between voucher and first document | `ResetAllPageBreaks()` resets Zoom 95 → 100 and A:E no longer fits. The script restores the zoom |
| Leftover hidden `EXCEL.EXE` | The script quits + releases COM in `finally`. If one is left, check `Get-Process EXCEL` (a windowed one is Zul's own Excel, don't kill it) |
| Writing to the template refused | Correct: never edit the template. Output goes only to the monthly folder |

## History

- **Lv.1 (2026-12-03)**: created from the Oct 2026 manual claim (Celcom + Claude) and first run on `NOV 2026` (Claude RM90.32 + Celcom RM85.45 = RM175.77, 3-page PDF verified).
- **Lv.1 update (2026-12-04)**: Zul added a clinic receipt to `NOV 2026` after the first run → re-run of the whole month (Klinik RM40.00 + Claude RM90.32 + Celcom RM85.45 = RM215.77, 4 pages verified). A late file = re-read ALL images and regenerate; the old `items.json` lives in a session scratchpad and is usually gone. Paper-receipt photos print fine as long as No./Date/Total are readable. Keep personal IDs (names, NRIC) on receipts out of this public repo.
