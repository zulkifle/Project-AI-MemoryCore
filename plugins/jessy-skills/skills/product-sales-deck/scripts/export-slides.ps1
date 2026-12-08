# export-slides.ps1 — render every slide of a .pptx to PNG with the real PowerPoint (COM), for visual QA.
# Usage: powershell -ExecutionPolicy Bypass -File export-slides.ps1 -Deck "C:\...\deck.pptx" -OutDir "C:\...\png" [-Width 1600] [-Pdf]
param(
  [Parameter(Mandatory)] [string] $Deck,
  [Parameter(Mandatory)] [string] $OutDir,
  [int] $Width = 1600,
  [switch] $Pdf
)
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
Get-ChildItem $OutDir -Filter 'slide-*.png' -ErrorAction SilentlyContinue | Remove-Item -Force
$app = New-Object -ComObject PowerPoint.Application
try {
  # ReadOnly, Untitled, WithWindow = false
  $pres = $app.Presentations.Open((Resolve-Path $Deck).Path, -1, 0, 0)
  $h = [int]($Width * $pres.PageSetup.SlideHeight / $pres.PageSetup.SlideWidth)
  $i = 0
  foreach ($slide in $pres.Slides) {
    $i++
    $file = Join-Path $OutDir ('slide-{0:D2}.png' -f $i)
    $slide.Export($file, 'PNG', $Width, $h)
    Write-Output $file
  }
  if ($Pdf) {
    # not $pdf: PowerShell names are case-insensitive, it would overwrite the -Pdf switch
    $pdfPath = [IO.Path]::ChangeExtension((Resolve-Path $Deck).Path, '.pdf')
    $pres.SaveAs($pdfPath, 32)   # ppSaveAsPDF (slides only, no speaker notes)
    Write-Output $pdfPath
  }
  $pres.Close()
} finally {
  $app.Quit()
  [void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)
}
