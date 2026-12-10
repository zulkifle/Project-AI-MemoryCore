# 📝 To-Do List
*Persistent list — study material, tasks, and reminders. Checked at every "Jessy" load until items are marked done.*

## Pending

- [ ] **Security Prompt (hamizi.net)** — https://security-prompt.hamizi.net/
  - Added: 2026-07-16
- [ ] **ST3 ACE Token SDK (MSC Trustgate)** — `C:\PROJECTS\MYTRUSTID DESKTOP\Token\ST3 ACE\msctrustgate-sdk.st3ace.standard.windows`
  - Added: 2026-07-16
- [ ] **TradeVault — integrate Moomoo API / OpenD** — next feature: connect TradeVault to Moomoo's OpenD gateway for live/broker data
  - Added: 2026-08-24
  - See `projects/active/tradevault.md`
- [ ] **MyTrustMail — send encrypted email to a group address (e.g. `sales@msctrustgate.com`)** — Fakrul reminded Zul to implement it
  - Added: 2026-12-09 | Status: ON HOLD. Zul wants to read the latest BRS from the BRS team first, because some features may change
  - Checked 2026-12-09: not built. No group / distribution-list code in `seqremail`. Probably overlaps with Q4 **A2 User Groups** (parked, BRS scope). Today a group address is treated like one person: one recipient with one key, so group members can't decrypt it with their own accounts
  - See `projects/active/tg-sequremail.md`

## Done
*(move items here with completion date once studied/completed)*

- [x] **MyTrustID Desktop — reproduce RSA-keygen crash locally** — got matching-hardware token, captured `.dmp` on failing laptop, analyzed via WinDbg — confirmed `BITNESS_MISMATCH_X86_INVALID_EXCEPTION_HANDLER` in `mytrustid_pkcs11.dll` → `WinSCard.dll` call chain
  - Completed: 2026-07-22
- [x] **API Gateway — System Design** — https://www.geeksforgeeks.org/system-design/what-is-api-gateway-system-design/
  - Added: 2026-07-16 | Completed: 2026-08-24
- [x] **Jenkins (official site)** — https://www.jenkins.io/
  - Added: 2026-07-16 | Completed: 2026-08-24 — closed, client cancelled wanting to use this API

---
*Say "add to to-do list [item]" to add more, or "mark [item] done" to check one off.*
