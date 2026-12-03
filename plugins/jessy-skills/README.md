# jessy-skills Plugin

Jessy AI companion skill plugins for Claude Code.

## Active Skills

| Skill | Trigger | Description |
|-------|---------|-------------|
| `springboot-restful` | Auto — any Spring Boot / Java REST task | Enforces layered architecture, OOP design patterns, best practices |
| `laravel-best-practices` | Auto — any Laravel PHP code: controllers, models, migrations, queries, security, routing, architecture | Full Laravel best practices with 20 rule files covering DB performance, security, caching, eloquent, validation, queues, scheduling, and more |
| `pest-testing` | Auto — any Pest test writing, editing, fixing, or refactoring | Pest v4 testing: test()/it(), datasets, mocking, browser testing, smoke testing, arch() tests |
| `tailwindcss-development` | Auto — any Tailwind styling, responsive layouts, UI components, dark mode | Tailwind v4: CSS-first config, replaced utilities, flex/grid layouts, dark mode |
| `laravel-php-skills` | Auto — combined trigger for all Laravel/Pest/Tailwind tasks | Combined full-stack Laravel skill (backend + testing + UI) — single activation covers all three domains |
| `save-memory` | "save", "save memory", "save progress" | Persists conversation insights to memory files |
| `async-wpf-patterns` | "screen hang", "not responding", "UI freeze", "async", "Task.Run", blocking call on WPF | Fix UI freezes with async/await, disable buttons + loading cursor in WPF + Caliburn.Micro |
| `signing-labs` | "signing lab", "signing test", "new hash class", "PDF_prepareHash", "MyTrustPDFSigner_IT5" | iText5 deferred signing lab: hash prep classes, embed classes, test runners, PKIWS integration |
| `dotnet-native-crash-diagnosis` | Native crash w/ no managed exception, WinDbg, WOW64/Prefer32Bit, PKCS#11 driver crash, .vdproj architecture mismatch | WinDbg dump analysis, PE-header bitness verification, MSI architecture verification via COM, process isolation for native SEH faults, pkcs11-logger setup |
| `bcms-iso22301` | "BCMS", "ISO 22301", "BIA", "RTO/RPO", "DRP", "DR drill", "failover", "restore test", "audit BCMS" | ISO 22301:2019 for DevOps: clause evidence, BIA/RA/strategy method, failover/failback/drill playbook, templates |
| `monthly-claim` | "claim", "buat claim", "claim bulan [X]", "baucar wang runcit", "monthly claim" | Monthly petty-cash claim from screenshots in Google Drive: fills the Baucaruncit voucher (date, details, bill/receipt no, RM, amount in Malay words), one page per document, saves .xls + .pdf |

## Adding New Skills

1. Create folder: `skills/[skill-name]/`
2. Create `SKILL.md` with YAML frontmatter + protocol
3. Done — auto-activates based on description field

Reference `skill-format.md` for the standard structure.
