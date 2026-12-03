<#
.SYNOPSIS
  Fills the "Baucaruncit" (Baucar Wang Runcit) sheet of the claim template from a JSON item list,
  pastes each document's screenshots on its own A4 page, saves .xls + exports .pdf.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File fill-claim.ps1 -ItemsJson items.json -OutDir "G:\My Drive\CLAIM COMPANY\NOV 2026" -Name "Claim November 2026"

  items.json:
  { "items": [
      { "date": "2026-11-25", "desc": "Claude AI subscription", "ref": "ABCD1234-0001", "amount": 90.32,
        "images": ["claude.png", "claude receipt.png"] },
      { "date": "2026-11-26", "desc": "Postpaid celcom digi", "ref": "1100000000", "amount": 85.45,
        "images": ["celcom bill.png"] } ] }
  Image paths are relative to -OutDir (or absolute). Images of one item are stacked top-to-bottom on one page.

.EXAMPLE
  fill-claim.ps1 -WordsOnly 169.22   # prints the Malay amount-in-words line only
#>
param(
  [string]$ItemsJson,
  [string]$OutDir,
  [string]$Name,
  [string]$Template = "G:\Other computers\WORK\OTHERS\Claim\Borang Claim-All in.xls",
  [string]$SheetName = "Baucaruncit",
  [decimal]$WordsOnly = -1
)
$ErrorActionPreference = "Stop"

# ---------- amount in Malay words: 169.22 -> (RM Satu Ratus Enam Puluh Sembilan Ringgit dan Dua Puluh Dua Sen Sahaja)
function ConvertTo-MalayBelowThousand([int]$n) {
  $ones = @("", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Lapan", "Sembilan")
  $p = @()
  $h = [math]::Floor($n / 100); $r = $n % 100
  if ($h -gt 0) { $p += "$($ones[$h]) Ratus" }          # template style: "Satu Ratus", not "Seratus"
  if ($r -eq 10) { $p += "Sepuluh" }
  elseif ($r -eq 11) { $p += "Sebelas" }
  elseif ($r -ge 12 -and $r -le 19) { $p += "$($ones[$r - 10]) Belas" }
  elseif ($r -ge 20) { $p += "$($ones[[math]::Floor($r / 10)]) Puluh"; if ($r % 10) { $p += $ones[$r % 10] } }
  elseif ($r -gt 0) { $p += $ones[$r] }
  return ($p -join " ")
}
function ConvertTo-MalayWords([long]$n) {
  if ($n -eq 0) { return "Kosong" }
  $p = @()
  foreach ($u in @(@(1000000000, "Bilion"), @(1000000, "Juta"), @(1000, "Ribu"))) {
    $q = [math]::Floor($n / $u[0])
    if ($q -gt 0) { $p += "$(ConvertTo-MalayBelowThousand $q) $($u[1])"; $n = $n % $u[0] }
  }
  if ($n -gt 0) { $p += (ConvertTo-MalayBelowThousand $n) }
  return ($p -join " ")
}
function Get-AmountInWords([decimal]$amt) {
  $amt = [math]::Round($amt, 2)
  $rm = [long][math]::Floor($amt); $sen = [int](($amt - $rm) * 100)
  $s = "(RM $(ConvertTo-MalayWords $rm) Ringgit"
  if ($sen -gt 0) { $s += " dan $(ConvertTo-MalayWords $sen) Sen" }
  return "$s Sahaja)"
}

if ($WordsOnly -ge 0) { Get-AmountInWords $WordsOnly; return }

# ---------- inputs
if (-not $ItemsJson -or -not $OutDir -or -not $Name) { throw "Need -ItemsJson, -OutDir and -Name" }
if (-not (Test-Path $Template)) { throw "Template not found: $Template" }
if (-not (Test-Path $OutDir)) { throw "Output folder not found: $OutDir" }
$items = @((Get-Content $ItemsJson -Raw -Encoding UTF8 | ConvertFrom-Json).items)
if ($items.Count -lt 1 -or $items.Count -gt 12) { throw "Items must be 1..12 (template rows 12-23), got $($items.Count)" }
foreach ($it in $items) {
  foreach ($k in "date", "desc", "ref", "amount", "images") { if ($null -eq $it.$k -or "$($it.$k)" -eq "") { throw "Item '$($it.desc)' is missing '$k'" } }
  $it.images = @($it.images | ForEach-Object {
    $p = if ([IO.Path]::IsPathRooted($_)) { $_ } else { Join-Path $OutDir $_ }
    if (-not (Test-Path -LiteralPath $p)) {
      # macOS screenshot names use U+202F/U+00A0 before "PM" - match ignoring the kind of space
      $norm = { param($s) ($s -replace '[\s  ]+', ' ').Trim().ToLowerInvariant() }
      $want = & $norm (Split-Path $p -Leaf)
      $hit = Get-ChildItem -LiteralPath (Split-Path $p -Parent) -File | Where-Object { (& $norm $_.Name) -eq $want } | Select-Object -First 1
      if ($hit) { $p = $hit.FullName }
    }
    $p })
  foreach ($img in $it.images) { if (-not (Test-Path -LiteralPath $img)) { throw "Image not found: $img" } }
}
$total = [decimal]0; foreach ($it in $items) { $total += [decimal]$it.amount }

$xlsOut = Join-Path $OutDir "$Name.xls"
$pdfOut = Join-Path $OutDir "$Name.pdf"
$work = Join-Path $env:TEMP ("claim-" + [guid]::NewGuid().ToString("N") + ".xls")
Copy-Item -LiteralPath $Template $work          # never touch the template itself

$x = New-Object -ComObject Excel.Application
$x.Visible = $false; $x.DisplayAlerts = $false; $x.ScreenUpdating = $false
try {
  $wb = $x.Workbooks.Open($work)
  $ws = $wb.Worksheets.Item($SheetName)

  # keep only the voucher sheet in the output workbook
  foreach ($s in @($wb.Worksheets | Where-Object { $_.Name -ne $SheetName })) { $s.Delete() }

  # remove last month's document pictures (keep logo/autoshapes in the A:E form block)
  $formRight = $ws.Columns.Item(6).Left
  foreach ($sh in @($ws.Shapes | Where-Object { $_.Type -ne 4 -and $_.Left -ge ($formRight - 5) })) { $sh.Delete() }

  # rows 12..23
  $ws.Range("A12:D23").ClearContents() | Out-Null
  $ws.Range("A12:A23").NumberFormat = "dd-mmm-yy"
  $ws.Range("C12:C23").NumberFormat = "@"
  $ws.Range("D12:D23").NumberFormat = "0.00"
  $row = 12
  foreach ($it in $items) {
    $d = [datetime]::ParseExact($it.date, "yyyy-MM-dd", [Globalization.CultureInfo]::InvariantCulture)
    $ws.Cells.Item($row, 1).Value2 = $d.ToOADate()
    $ws.Cells.Item($row, 2).Value2 = [string]$it.desc
    $ws.Cells.Item($row, 3).Value2 = [string]$it.ref
    $ws.Cells.Item($row, 4).Value2 = [double]$it.amount
    $row++
  }
  $ws.Range("D24").Formula = "=SUM(D12:D23)"
  $words = Get-AmountInWords $total
  $ws.Range("A26").Value2 = [string]$words   # PSObject-wrapped strings fail the COM cast

  # one A4 page block per document: 10 columns x 48pt, rows 1-43 (same as the template)
  $blockCols = 10; $firstDocCol = 6
  $lastCol = $firstDocCol + $items.Count * $blockCols - 1
  for ($c = $firstDocCol; $c -le $lastCol; $c++) { $ws.Columns.Item($c).ColumnWidth = $ws.Columns.Item($firstDocCol).ColumnWidth }
  $zoom = $ws.PageSetup.Zoom                     # template = 95; ResetAllPageBreaks puts it back to 100
  $ws.ResetAllPageBreaks()
  for ($k = 0; $k -le $items.Count; $k++) { $ws.VPageBreaks.Add($ws.Cells.Item(1, $firstDocCol + $k * $blockCols)) | Out-Null }
  if ($zoom -is [int] -or $zoom -is [double]) { $ws.PageSetup.Zoom = $zoom }
  $pageH = $ws.Range("A1:A43").Height
  $padX = 24; $padTop = 40; $padBottom = 20; $gap = 20

  for ($k = 0; $k -lt $items.Count; $k++) {
    $bl = $ws.Columns.Item($firstDocCol + $k * $blockCols).Left
    $bw = $ws.Columns.Item($firstDocCol + ($k + 1) * $blockCols).Left - $bl
    $maxW = $bw - 2 * $padX
    $availH = $pageH - $padTop - $padBottom - $gap * ($items[$k].images.Count - 1)
    $shapes = @()
    foreach ($img in $items[$k].images) {
      $sh = $ws.Shapes.AddPicture((Resolve-Path -LiteralPath $img).Path, 0, -1, $bl, $padTop, -1, -1)
      $sh.LockAspectRatio = -1
      if ($sh.Width -gt $maxW) { $sh.Width = $maxW }
      $shapes += $sh
    }
    $sumH = ($shapes | Measure-Object -Property Height -Sum).Sum
    if ($sumH -gt $availH) { $f = $availH / $sumH; foreach ($sh in $shapes) { $sh.Height = $sh.Height * $f } }
    $top = [double]$padTop
    foreach ($sh in $shapes) {
      $sh.Left = [double]($bl + ($bw - $sh.Width) / 2)
      $sh.Top = [double]$top
      $sh.Placement = 2   # move but don't size with cells
      $top += $sh.Height + $gap
    }
  }
  $ws.PageSetup.PrintArea = '$A$1:' + $ws.Cells.Item(43, $lastCol).Address()

  # every block must be exactly one page: voucher + one page per document, no blank/split pages
  $want = $items.Count + 1
  while ($ws.PageSetup.Pages.Count -ne $want -and $ws.PageSetup.Zoom -gt 70) { $ws.PageSetup.Zoom = $ws.PageSetup.Zoom - 5 }
  if ($ws.PageSetup.Pages.Count -ne $want) { throw "Layout gives $($ws.PageSetup.Pages.Count) pages, expected $want" }

  if (Test-Path -LiteralPath $xlsOut) { Remove-Item -LiteralPath $xlsOut }
  if (Test-Path -LiteralPath $pdfOut) { Remove-Item -LiteralPath $pdfOut }
  $wb.SaveAs($xlsOut, 56)                 # 56 = Excel 97-2003 .xls, same as the template
  $ws.ExportAsFixedFormat(0, $pdfOut)     # 0 = PDF, this sheet's print area only
  $wb.Close($false)
}
finally {
  $x.Quit()
  [Runtime.InteropServices.Marshal]::ReleaseComObject($x) | Out-Null
  [GC]::Collect(); [GC]::WaitForPendingFinalizers()
  Remove-Item -LiteralPath $work -ErrorAction SilentlyContinue
}

"Rows:"
$i = 12; foreach ($it in $items) { "  {0}  {1,-28} {2,-18} {3,8:N2}  ({4} image(s))" -f $it.date, $it.desc, $it.ref, [decimal]$it.amount, $it.images.Count; $i++ }
"Jumlah : {0:N2}" -f $total
"Words  : $words"
"Pages  : $($items.Count + 1) (voucher + one per document)"
"XLS    : $xlsOut"
"PDF    : $pdfOut"
