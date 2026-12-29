# LH Tools - Portable Windows toolbox for LH (PDF compress first)
*Single portable .exe; first module compresses PDF files; modular so more tools can be added later. Named after Zul's wife (LH). Renamed from "FileToolbox" on 2026-12-29.*

## Project Overview
- **Type**: Desktop / Tool
- **Client**: Internal (personal use: Zul's wife compresses PDF files; non-technical user, so the UI must stay simple)
- **Period**: 2026-12-28 - Active
- **Tech Stack**: .NET 9 WPF (self-contained single-file, win-x64) + WPF-UI 4.3 (Fluent) + CommunityToolkit.Mvvm + PDFsharp 6.2.4 | no database
- **Completion**: 95% (v1.0.1 built; Zul's own test on his wife's PC pending)
- **Duration**: ~1 day (2026-12-28 -> 12-29)
- **Due Date**: 2026-12-28 (same day; small scope)

## Current Status
- **Last Session**: 2026-12-29 - v1.0.1: broken-xref PDFs repaired in memory before compress
- **Exe**: `C:\repos\LHTools\publish\LHTools.exe` v1.0.1 (59.9 MB, portable, runs from any folder). Rebuild: `build.ps1` (tests then publish)
- **Repo**: local git `master`, commits `a9d7e69` (spec) -> `1a7db1c` (engine + tests) -> `0b01b96` (shell + page + build + README) -> `8e55615` (rename to LH Tools) -> `dd224f8` (branding by Dejul) -> `3d77d64` (v1.0.1 xref repair). No remote.
- **Next Steps**: Zul copies the exe to his wife's PC and tries real files; feedback -> tweaks. Optional later: .NET 10 (one line in `Directory.Build.props`), new modules (Merge/Split PDF, image resize) via README "Add a new tool".
- **Known Issues**: startup ~4-5 s on Zul's busy PC (empty WPF app = ~3.8 s there; ReadyToRun gave no gain). 1-bit CCITT scans and CMYK images are not downsampled (by design). Broken xref + objects inside object streams = still unreadable (rare).

## Decisions (2026-12-28)
| # | Question | Choice | Why |
|---|----------|--------|-----|
| 1 | Compression engine | **PDFsharp 6** + own image recompression (downsample + JPEG re-encode) | MIT licence, adds ~1 MB; Ghostscript (AGPL, +40-50 MB) and iText 7 (AGPL/commercial) rejected. Ghostscript can come later as an optional engine through the same module design |
| 2 | Runtime | **Self-contained** single exe (59.9 MB) | Zul: user must not install anything. (.NET Framework 4.8 at ~4 MB was offered; Zul kept self-contained) |
| 3 | UI framework | **WPF** + WPF-UI Fluent look | Zul wants an attractive UI; WinForms rejected |
| 4 | Target framework | **.NET 9** (changed from .NET 10 on 2026-12-29) | Zul: use the SDK already on the PC (9.0.313). .NET 9 support ended 2026-11-10, low risk offline; upgrade = one line |
| 6 | PDFsharp version | **pinned `[6.2.4]`** (2026-12-29) | 6.5.0+ is AGPL-3.0 with a runtime licence check (`PdfSharpLicenseException`); 6.2.4 = last MIT |
| 7 | Compression rules (Zul) | only resolution changes; JPEG stays JPEG q90, lossless stays Flate; small images untouched; text-only PDFs still get lossless stream recompression | Zul: content must not change, images must not get blurry |
| 8 | UI language | English | Zul's choice |
| 10 | Branding | "LH Tools v1.0.0 / by Dejul" in sidebar + Settings About; exe Properties: Company Dejul, © 2026 Dejul. Single source `Directory.Build.props` (bump `Version` per handed-out build) | Zul asked for "trademark by Dejul, version, tool name" (in-app credit, not a registered trademark) |
| 9 | Name | **LH Tools** (code `LHTools`, exe `LHTools.exe`, data `%LOCALAPPDATA%\LHTools`), renamed from FileToolbox 2026-12-29 | Zul: "FileToolbox" too narrow for future tools; LH = his wife's initials |
| 5 | Modularity | Modules compiled into the exe, discovered via `IToolModule` | Runtime plugin DLLs would break the single-exe goal |

## Design (section 1, approved 2026-12-28)
```
LHTools.sln
├─ LHTools.App     → WPF shell: window, sidebar, home, settings, theme
├─ LHTools.Core    → IToolModule contract + shared services (log, settings, file picker, progress)
├─ Modules/PdfCompress → first module: engine (PDFsharp) + page UI
└─ LHTools.Tests   → xUnit, engine tests
```
- `IToolModule`: Title, Description, Icon, Category, CreateView(). Shell discovers modules at startup; sidebar + Home cards appear automatically.
- New function = new folder under `Modules/` (module class + page), rebuild.
- Engine separated from UI (testable without the app).

## Session History (Last 5)

### 2026-12-29 - v1.0.1 broken-xref repair
- **Problem**: a scanned letter (from a scanner/phone app) -> "Could not read this PDF"; PDFsharp "Unexpected character in PDF stream". Not signed; `startxref` pointed into JPEG data and object offsets were wrong.
- **Changes**: `Engine/XrefRepair.cs` (scan `N G obj`, skip streams, append fresh xref + trailer to an in-memory copy, reopen); `PdfCompressor` tries it on any non-password open failure; test + `TestPdfs.BreakXref`; Version 1.0.1. Commit `3d77d64`. 15 tests pass.
- **Result**: real file 10.6 MB -> 3.6 MB (Medium), 11/11 pages, visually checked. Exe rebuilt after Zul closed the running app (publish\LHTools.exe is locked while the app runs).
- **Time Spent**: ~30 min

### 2026-12-29 - Branding "by Dejul"
- **Changes**: `AppInfo` reads Product/Version/Company/Copyright from the assembly; sidebar footer "LH Tools v1.0.0 / by Dejul", Settings About card, exe Properties > Details; `IncludeSourceRevisionInInformationalVersion=false`; 2 tests (14 total). Commit `dd224f8`.
- **Time Spent**: ~20 min

### 2026-12-29 - Renamed to LH Tools
- **Changes**: folder `C:\repos\LHTools`, solution/projects/namespaces/exe/module prefix/data folder/README/spec renamed (commit `8e55615`); rebuilt (12 tests pass, 59.9 MB), smoke-tested. Old `%LOCALAPPDATA%\FileToolbox` test data removed.
- **Time Spent**: ~20 min

### 2026-12-29 - v1.0.0 built
- **Changes**: spec (4 design sections approved) -> Core (IToolModule, log, settings, dialogs) -> engine (image downsample + lossless re-deflate, signed/password skip, temp-file save, 1% minimum saving) -> WPF-UI shell (sidebar from modules, Home, Settings theme, purple accent) -> Compress PDF page (drag & drop, level cards, progress/cancel, per-file before->after + % badge, summary) -> build.ps1 + README ("Add a new tool") + spec section 11 (changes vs design)
- **Tests**: 12 xUnit pass (11 engine + module discovery). UI driven via UI Automation + PrintWindow screenshots: 4 real PDFs -> bill -35%, report -24%, signed skipped, text-only "Already optimized"; dark theme checked; published exe run from another folder OK
- **Gotchas found**: PDFsharp 6.5 AGPL licence check; module assemblies dropped from references (fixed with build-embedded `[AssemblyMetadata("ToolModule", ...)]`, target hooked `BeforeTargets="GetAssemblyAttributes"`); WPF `System.IO` implicit using must be re-added in `Directory.Build.targets`; WPF-UI `SystemThemeWatcher.UnWatch` throws before the window is loaded; use `AccentTextFillColorPrimaryBrush` (app accent), not `SystemAccentColorPrimaryBrush` (Windows accent); RadioButton GroupName + TwoWay binding unreliable -> OneWay + Command
- **Time Spent**: ~1 day

### 2026-12-28 - Project Created
- **Changes**: Initial project setup; brainstorming decisions 1-5 and design section 1 approved
- **Time Spent**: ~0 min

## Historical Summary
[No history yet -- this section is populated when session count exceeds 5]

## Technical Notes
- **Repository**: `C:\repos\LHTools` (local git); spec `docs/specs/2026-12-29-lhtools-design.md`
- **Key Dependencies**: .NET 9 SDK, PDFsharp 6.2.4 (MIT, do not upgrade to 6.5+), WPF-UI 4.3.0 (MIT), CommunityToolkit.Mvvm 8.4.2 (MIT), MS.Extensions.DependencyInjection 9.0.0, xUnit
- **Reference build setup**: `C:\repos\ImportCertTester` (self-contained single-file publish, `build-installer.ps1`)

---
**Last Updated**: 2026-12-29 | **Position**: #1/10 Active
