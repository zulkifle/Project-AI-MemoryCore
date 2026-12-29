# FileToolbox - Portable Windows file toolbox (PDF compress first)
*Single portable .exe; first module compresses PDF files; modular so more file tools can be added later*

## Project Overview
- **Type**: Desktop / Tool
- **Client**: Internal (personal use: Zul's wife compresses PDF files; non-technical user, so the UI must stay simple)
- **Period**: 2026-12-28 - Active
- **Tech Stack**: .NET 10 WPF (self-contained single-file, win-x64) + WPF-UI (Fluent) + CommunityToolkit.Mvvm + PDFsharp 6 | no database
- **Completion**: 0%
- **Duration**: 0 min
- **Due Date**: 2026-12-28 (same day; small scope)

## Current Status
- **Last Session**: 2026-12-28 - Project created, design in progress (brainstorming skill)
- **Next Steps**: finish design (section 2 PDF Compress behaviour, section 3 UI, section 4 build/errors/tests) -> spec in `docs/specs/` -> shell + IToolModule + PDF Compress module -> build single exe
- **Known Issues**: .NET 10 SDK not installed yet (PC has SDK 9.0.313 only)

## Decisions (2026-12-28)
| # | Question | Choice | Why |
|---|----------|--------|-----|
| 1 | Compression engine | **PDFsharp 6** + own image recompression (downsample + JPEG re-encode) | MIT licence, adds ~1 MB; Ghostscript (AGPL, +40-50 MB) and iText 7 (AGPL/commercial) rejected. Ghostscript can come later as an optional engine through the same module design |
| 2 | Runtime | **Self-contained** single exe (~60-70 MB) | Zul: user must not install anything. (.NET Framework 4.8 at ~4 MB was offered; Zul kept self-contained) |
| 3 | UI framework | **WPF** + WPF-UI Fluent look | Zul wants an attractive UI; WinForms rejected |
| 4 | Target framework | **.NET 10 (LTS)** | .NET 8 and 9 support ended 2026-11-10 |
| 5 | Modularity | Modules compiled into the exe, discovered via `IToolModule` | Runtime plugin DLLs would break the single-exe goal |

## Design (section 1, approved 2026-12-28)
```
FileToolbox.sln
├─ FileToolbox.App     → WPF shell: window, sidebar, home, settings, theme
├─ FileToolbox.Core    → IToolModule contract + shared services (log, settings, file picker, progress)
├─ Modules/PdfCompress → first module: engine (PDFsharp) + page UI
└─ FileToolbox.Tests   → xUnit, engine tests
```
- `IToolModule`: Title, Description, Icon, Category, CreateView(). Shell discovers modules at startup; sidebar + Home cards appear automatically.
- New function = new folder under `Modules/` (module class + page), rebuild.
- Engine separated from UI (testable without the app).

## Session History (Last 5)

### 2026-12-28 - Project Created
- **Changes**: Initial project setup; brainstorming decisions 1-5 and design section 1 approved
- **Time Spent**: ~0 min

## Historical Summary
[No history yet -- this section is populated when session count exceeds 5]

## Technical Notes
- **Repository**: `C:\repos\FileToolbox` (local git)
- **Key Dependencies**: .NET 10 SDK (to install), PDFsharp 6 (MIT), WPF-UI (MIT), CommunityToolkit.Mvvm (MIT), xUnit
- **Reference build setup**: `C:\repos\ImportCertTester` (self-contained single-file publish, `build-installer.ps1`)

---
**Last Updated**: 2026-12-28 | **Position**: #1/10 Active
