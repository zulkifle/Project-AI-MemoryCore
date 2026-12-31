# 🌟 Current Session Memory - RAM
*Temporary working memory - resets each session, provides recap when AI restarts*

## Active Project
- Name: **TG SeQureMail (MyTrustMail)** - session 74 (2026-12-30 -> 12-31), saved 2026-12-31
- Details: `projects/active/tg-sequremail.md`; work on the HSM branch (local only, details in local auto-memory)
- Next: P5 (admin + Outlook add-in), then Gmail e2e on local docker.

## Session 74 (2026-12-30 -> 12-31) - MyTrustMail HSM branch: post-quantum hybrid mode, P1-P4 ✅ SAVED
1. Design brainstormed and approved by Zul; spec in the app repo (HSM branch).
2. P1-P4 implemented and tested locally (key-api + extension); nothing pushed, master untouched.

### Pending / Next
- P5 admin + Outlook; Gmail manual e2e; merge-time checklist (in the spec).

## Previous Active Project (before MyTrustMail HSM)
- Name: **MTSS GitOps** - saved 2026-12-29, `projects/active/mtss-gitops.md`; next: pilot build time check, prod move.

## Session 73 (2026-12-30) - CRF: pilot access to the internal HSM PQC + CRF skill Lv.4 ✅ SAVED
1. Zul asked for a CRF so the DC cluster can reach the internal HSM PQC (office LAN, Luna NTLS port 1792). Reason on the form: the production HSM supports PQC but has max 5 partitions (Farzani), so the MyTrustMail pilot uses the internal HSM PQC.
2. Jessy recommended all cluster nodes (pod egress = node IP); Zul chose **1 node (kvm7)** for pilot, pilot key-api to be pinned with nodeSelector; prod = separate CRF later. Cluster written as "KVM DC" on the form.
3. Final CRF = Simple style, Note removed by Zul: `C:\PROJECTS\SEQURE MAIL\Documentation\CRF\CRF_2026-12-30_HSM-Access-KVM-DC.txt` (outside this repo; IPs stay there).
4. Skill `infra-change-request-form` -> **Lv.4**: txt output in `<project>\Documentation\CRF\`, no hard line wraps, style asked every time (1. Details / 2. Simple), no AI mention/secrets, OPEN ITEMS in the file. Zul asked NOT to keep the firewall-rule convention or the "KVM DC" naming in the skill (removed).

### Pending / Next
- CRF: confirm route/VPN DC <-> office, planning date/time, then Zul submits.
- After approval: Farzani registers the kvm7 node as a Luna client (nonprod partition); add nodeSelector kvm7 to the pilot key-api deployment in gitops.

## Session 67 continued (2026-12-18 -> 12-29) - MTSS: Faris self-release, Jumio ICD userId, mtss-base image ✅ SAVED
1. Zul pushed MTSS `b6b4343` (no VERSION, release `6-b6b4343a`) and gitops `5025ac4` (DR prod 1 replica, via merge `cd4d768`). Faris released `7-6021e040` with the README procedure. Jessy wrongly said `5025ac4` was not pushed (stale fetch) - re-checked, it was.
2. Build failure `failed to unmount ... device or resource busy` = transient buildkit runner issue -> Retry.
3. Jumio proxy ICD v1.1 (2 docx + md in `docker\jumio-proxy\`): `userId` = "Applicant's MyKad number, e.g. 900101-14-5678." (no format check in code, so no "12 digits"). Version bump to v1.2 not answered.
4. Zul: builds slow, same packages every time. Log confirmed ~2 min of yum per build (COPY before yum, no runner cache). Option A: `mtss-base` image (`a46c2f4`): base built only when `docker/base` changes, tag = tree id, pilot Dockerfile = FROM base + COPY. Local proof: images identical, 450 MB smaller. Zul pushed: pipeline #8 built the base + released `8-a46c2f4a`; Faris #9, #10 on the same base.
5. Explained: base goes to Nexus only on `docker/base` changes; keep-3 cleanup only touches `mtss-pilot`; adding a JDK = edit base Dockerfile, test locally, push (WildFly follows `JAVA_HOME`).
6. 2026-12-30: Jumio ICD bumped to **v1.2** (Zul agreed): new `Trustgate_Jumio_Proxy_ICD_v1.2.docx`, `..._v1.2_ATX.docx`, `Jumio-Proxy-ICD-v1.2.md` (cover, header, Revision History row 1.2 / 30 Dec 2026); v1.1 files restored to the issued originals. Not opened in Word yet; ATX copy needs Word encryption again before sending.

### Pending / Next
- Zul: build time of `build:mtss:pilot` in pipeline #10; `git pull --ff-only` (clone behind 3).
- Zul: open the v1.2 ICDs in Word (layout check), encrypt the ATX copy before sending. Faris Malay procedure (he already self-releases). Infra: test CRL server. Faris: `mobilePKIpilotEcc256v2.war` JBWS024109. Fakrul: DR secret + hostPath dirs. PDPA files in the MTSS repo. Prod move.

## Previous Active Project (before MTSS)
- Name: **LH Tools** (renamed from FileToolbox 2026-12-29), session 72 - saved 2026-12-29
- Details: `projects/active/lh-tools.md`, repo `C:\repos\LHTools`; v1.0.0 exe built, next: Zul tests on his wife's PC.

## Session 72 (2026-12-28 -> 12-29) - LH Tools (was FileToolbox): portable PDF compressor ✅ SAVED
1. Zul asked for a .NET PDF compression tool as a single .exe (like ImportCertTester), modular for future functions, attractive and light, for his wife (non-technical user). Brainstorming skill: engine PDFsharp (MIT) over Ghostscript/iText (AGPL); self-contained exe (Zul declined the 4 MB .NET Framework 4.8 option); WPF + WPF-UI; .NET 9 (SDK already on the PC, instead of .NET 10); English UI.
2. Zul's compression rules: content must not change and images must not get blurry -> only resolution changes (Light 200 / Medium 150 / Strong 110 DPI), JPEG stays JPEG q90, lossless stays Flate, small images untouched, text-only PDFs still get lossless recompression; show before -> after and % per file + total.
3. Built v1.0.0 in `C:\repos\LHTools` (4 local commits, no remote): engine + 12 tests, WPF shell with auto-discovered modules, Compress PDF page, `build.ps1` -> `publish\LHTools.exe` 59.9 MB, README "Add a new tool". Tested via UI Automation + PrintWindow on real PDFs.
4. Found: **PDFsharp 6.5+ is AGPL with a runtime licence check** -> pinned 6.2.4 (memory `reference_pdfsharp_licence`). Startup ~4-5 s on this busy PC = WPF baseline (empty WPF app ~3.8 s).
5. Zul renamed the app to **LH Tools** (generic name for future tools) -> commit `8e55615`.
6. Branding added: "LH Tools v1.0.0 / by Dejul" (sidebar, About, exe Properties; © 2026 Dejul) -> commit `dd224f8`. Saved.

### Pending / Next
- Zul copies `LHTools.exe` to his wife's PC and tries real files; tweak on feedback.
- Optional: .NET 10 (one line in `Directory.Build.props`), more modules (Merge/Split PDF, image resize), GitLab/GitHub remote if Zul wants one.

## Previous Active Project (before LH Tools)
- Name: **TG SeQureMail / MyTrustMail**, session 70 (2026-12-21 -> 12-24) - saved 2026-12-24
- Details: `projects/active/tg-sequremail.md`
- Context: BRS 1.0.2 code rows pushed to master `c9c3ea7` -> pilot (key-api 1.16, admin 1.20, ext 1.0.4, Outlook 1.0.5, DB key custody). Chrome 1.0.4 submitted; **REMIND: Edge + Firefox upload** (ZIPs ready in `seqremail\dist\`, blocked on 2FA phone). HSM branch local only (S2 system test passed); later persistent HSM objects alongside SKS.

## Previous Active Project
- Name: **MTSS GitOps**, session 67 (2026-12-17 -> 12-18) - see `projects/active/mtss-gitops.md`
- Before that: **trueidentity-proxy**, session 66 (2026-12-17)

## Session 71 (2026-12-23 -> 12-24, parallel to 69/70) - jumio-proxy technical overview for a colleague ✅ SAVED
1. Zul wanted to share the Jumio proxy flow + technical details with a Trustgate colleague, **without the colleague knowing about Jessy**. The June design spec was outdated; the ICD v1.1 is client-facing only.
2. Wrote `C:\PROJECTS\DOCKER GITLAB\docker\jumio-proxy\app\jumio-proxy\docs\TECHNICAL-OVERVIEW.md` (294 lines, from the 1.16 code): flow, endpoints, code structure, security + known limitations, config, CI/CD/nginx, operations. No credentials, no assistant/AI mention (verified by grep).
3. Old spec: marked SUPERSEDED.

### Pending / Next
- Zul: commit the 2 doc files to `trustgate/jumio-proxy` (offered; leave his own `.gitlab-ci.yml` edit out) - or just share the .md.
- Zul: decide whether the "Known limitations" table stays in the copy he shares.

## Session 69 (2026-12-23 -> 12-29) - hedge-fund-analysis Lv.2 Turnaround lens + Lv.3 Thematic Catalyst Screen ✅ SAVED
1. Zul asked which trading skills Jessy has: position-size-calculator (Lv.3), moomoo-api-trading (Lv.1.2), hedge-fund-analysis (Lv.1), plus the external equity-analyst-report plugin.
2. Zul shared a turnaround value-investing concept from a ~20-year market veteran in a WhatsApp group. Saved into `hedge-fund-analysis` -> **Lv.2**: mandatory gate (company publicly addresses the issue + changes strategy), 7-check Turnaround Scorecard, stages Problem -> Acknowledged -> Executing -> Proven -> Re-rated, milestone-based staged buying, exit when the thesis breaks, value-trap red flags, survivorship-bias caveat. Source examples: Nike, TIME dotCom, Astro, Pos Malaysia, AAGB (= AirAsia, Zul confirmed). Examples are unverified, not recommendations.
3. Zul: knowledge only. Do not apply it to his equity (allocation question removed from the skill).
4. Also committed in this save: ICD v1.1 note in `projects/active/trueidentity-proxy.md` (written earlier on 2026-12-23).
5. 2026-12-28: Zul shared a "Super El Niño: kaunter Bursa yang boleh dapat catalyst" post (data as of 27 Dec 2026; RHB, UOB KH, Kenanga, MBSB, MPOB). Saved as `hedge-fund-analysis` **Lv.3 Thematic Catalyst Screen**: 6-step method (event -> transmission chain + lag -> shock assumption per forecast house -> earnings sensitivity -> adjusters -> tiers + risks), plantation sensitivity formula, adjuster table, risk checklist; the 16-counter El Niño list kept as an unverified worked example. Knowledge only.
6. The 2026-12-29 save also committed uncommitted files from parallel sessions 70-72 (tg-sequremail, jumio-proxy, project-list, tgca archived, new filetoolbox.md).

### Pending / Next
- If the veteran runs a live session on this topic, Zul may bring notes -> hedge-fund-analysis Lv.3.
- AirAsia: verify which listed counter holds the airline business before any analysis (restructuring).

## Session 68 (2026-12-16 -> 12-18) - MyTrustID Desktop eCourt: git repo + release pipeline design (section 1) ✅ SAVED
1. eCourt folder `C:\repos\MyTrustIDv1_eCourt_Branch_MinNET_1.2.0` (old SVN copy, Zul zipped a backup) is now git: `.gitignore` (ignores .svn/.vs/bin/obj/packages/MSI; keeps installer driver DLLs), first commit `10a9e83` = release 1.3.5, pushed to NEW private GitLab project `trustgate/mytrustid-desktop-ecourt` (push-to-create). Zul plans to move `zulkifle/mytrustid-desktop` (AATL) under `trustgate` later.
2. Brainstorm design section 1 presented (release pipeline): `release.cmd 1.3.6` = one version source stamped into AssemblyInfo + WiX ProductVersion + manifest -> Release build -> WiX MSI -> sign own exe/DLLs then MSI (timestamped) -> auto-verify (signature, exe FileVersion, MSI ProductVersion; stop on any failure) -> publish MSI + `manifest.json` (version, URL, SHA256) + notes -> `git tag v1.3.6`. Migration of 1.3.5 clients on the old SOAP checker = separate design section.

### Pending / Next
- **2026-12-21: ON HOLD** (Zul: try later after other work). Added to `main/to-do-list.md`. Full design draft pushed in the eCourt repo: `docs/specs/2026-12-21-deployment-autoupdate-modernization-design.md` (`881b3e3`). Resume from there.
- Waiting for Zul's answer to **design question 2: where to build + sign** (SafeNet token is physical): (a) local script on Zul's PC (Jessy's recommendation for Phase 1), (b) GitLab Windows runner with the token plugged in, (c) cloud signing (new cert + monthly cost). Also ask whether Trustgate GitLab already has a Windows runner.
- Then remaining sections: WiX layout + migration from vdproj/IExpress installs (old app downloads a zip via SOAP `latestverurl`), update service, manifest verification, rollback, testing -> spec in `docs/specs/` -> Zul reviews. No code before approval.
- Not done yet: remove the plain-text AES key on line 36 of `projects/active/mytrustid-desktop.md` (public repo) - waiting for Zul's OK.

## Session 67 (2026-12-17 -> 12-18) - MTSS pilot live on Nexus via the MTSS repo CI ✅ SAVED
1. Zul's plain push sent all gitops commits: Argo apps `mtss` + `mtss-pilot` created and Healthy; both pods rolled once on the old images. Rule: give sha-scoped pushes, warn about commits on top.
2. Zul: the build belongs in trustgate/MTSS, not trustgate/docker -> docker repo push reverted (`8e87372`). MTSS repo: `docker/pilot` (68 prebuilt WARs, source is stale) + CI with sparse/shallow fetch (repo is 6.5 GiB), Nexus DC only.
3. 1.70 CrashLoop (CRL updater wget hung on a down server, foreground in startup.sh) -> fix `42fbf12` -> pilot 1.71-42fbf129 LIVE, 67/68 WARs (`mobilePKIpilotEcc256v2.war` fails, ask Faris).
4. Gitops `5025ac4` DR patch (mtss prod 1 replica on DR). MTSS `4009597` README procedure, `befa5e1` + `b6b4343` auto tag `<pipeline no>-<sha>`, VERSION file removed. Skill `trustgate-docker-repo-cicd` -> Lv.2.
5. Zul understood: new flow uses Nexus; prod still on the old registry until it moves.

### Pending / Next
- Zul: `git push origin 5025ac4:master` (gitops) and `git push origin b6b4343:master` (MTSS; triggers a pilot redeploy with the same WARs).
- Jessy after the push: verify pipeline + pod + Argo + WAR count (tunnel 6443), send Faris the Malay 4-step procedure. Ask Zul about the uncommitted MTSS README edit.
- Open: infra restore test CRL server; Faris on the failing WAR + latest prod WARs; Fakrul on DR secret + hostPaths; PDPA files in the MTSS repo; prod move when Zul is ready.

## Session 65 (2026-12-16 -> 12-17) - MTSS prod to GitOps prepared, push ON HOLD ✅ SAVED
1. Zul asked for Argo CD style (like ecourt/einvoice) for `docker/mtss/prod`. Checked pkiws as reference: only its compiled WAR travels as a 1-week job artifact; its prebuilt WARs are committed in git. MTSS has nothing to compile, so its WARs go in git; Fakrul said "boleh try" with 138 MB.
2. docker repo `37afffa` (local): `.gitignore` whitelist (only `deployments/*.war`, no `.bkp`), root `.gitlab-ci.yml` (`build:mtss:prod` on `changes:` -> Nexus DC + DR; manual `release:mtss:prod` -> gitops + Argo CD wait), VERSION 1.3, `deployment-prod.yaml` moved to gitops.
3. gitops `33cbbbd` (adopt live; `kubectl diff` exit 0) + `ad70bd3` (imagePullSecrets); trueidentityproxy commit now on top as `eebbc7a`. `docker build` of the committed tree verified. New skill `trustgate-docker-repo-cicd` Lv.1.
4. Zul: never change the pkiws repo. Zul: HOLD - do not push yet.

### Pending / Next
- Hand-over order (Zul): registry secret into ns `mtss` -> push gitops `33cbbbd` alone -> Healthy -> push `ad70bd3` (rolling restart, same image) -> push docker repo -> WAR md5 compare (live pod vs git) -> press play on release in a low-traffic window. Rollback = `git revert` the gitops release commit.
- Ask Fakrul: `NEXUS_REGISTRY_DR` for the docker repo, docker repo `master` protected?, mtss on the DR cluster, plaintext registry Secret in pkiws gitops folder.
- After the first real release: skill `trustgate-docker-repo-cicd` -> Lv.2.

## Session 64 (2026-12-15 -> 12-16) - MyTrustID Desktop: deployment + auto-update modernization brainstorm ✅ SAVED (decision only)
1. Zul wants to replace the manual release (vdproj -> IExpress + `mytrustid.bat` -> token signing -> public URL) and the admin-only auto-update. wss.txt is out of scope (Zul: works, no user complaints).
2. Found: eCourt `app.manifest` is `asInvoker`; admin is forced only by `AutoUpdate.cs` (lines 48, 119) because the update writes into Program Files and runs per-machine msiexec. Users are mixed (own PC with admin + IT-managed without admin).
3. **Zul chose approach A**: WiX MSI with MajorUpgrade (no bat/IExpress) + automated release pipeline (Phase 1), then a SYSTEM update service + signed JSON manifest (Phase 2). Rejected: Velopack (per-user, AppLocker), MSIX (sandbox vs PKCS#11).

### Pending / Next
- Resume the brainstorming skill at "present design": pipeline (where to sign with the SafeNet token), WiX layout + migration from vdproj installs, update service, manifest + verification, rollback, testing. Then write the spec in `docs/specs/` and get Zul's review. No code before approval.
- Zul is creating a backup before we continue.

## Session 62 (2026-12-12) - eCourt MyTrustID 1.3.5: crash after upgrade fixed ✅ SAVED
1. Zul: 1.3.5 installer (`C:\PROJECTS\ECOURT\Release\Windows\1.3.5\MyTrustID.EXE`) installs, but the app does not run; 1.3.4 works. Signatures were Valid (not a signing issue).
2. Event Log: `MyTrustIDv1.exe` crashed with FileLoadException (Caliburn). The crashing exe was the OLD 1.3.4 exe. Cause: bat's `wmic` uninstall is missing on Win11 + exe AssemblyFileVersion stuck at 1.0.0.0, so the MSI upgrade kept the old exe next to the new DLLs. Zul's hash test confirmed it.
3. Fix: `AssemblyInfo.cs` -> 1.3.5.0; bat wmic -> PowerShell `Win32_Product` uninstall (backups `*.bak-20261212`). Zul rebuilt + re-signed; upgrade 1.3.4 -> 1.3.5 verified (new exe hash, 1.3.5.0, app running).

### Pending / Next
- Offered: replace the `Win32_Product` uninstall (slow, re-checks every MSI, ~50 s) with registry Uninstall-key lookup + `msiexec /x {GUID} /qn` -> needs IExpress + EXE re-sign.
- Every next release: bump `AssemblyInfo.cs` versions with the MSI ProductVersion.

## Session 61 (2026-12-10 -> 12-12) - trueidentity-proxy designed, built (1.00) and pushed ✅ SAVED
1. Zul: a second eKYC vendor, TrueIdentity (TrueStack), same proxy idea as Jumio, same `ekyc.ekyc_proxy` table. Brainstormed + spec written (`docs/specs/2026-12-10-trueidentity-proxy-design.md`).
2. Built 1.00: copied proven parts of jumio-proxy, new TrueIdentity client, signed webhook, async MTSS push + postback with retries. 60 tests green, jar smoke test OK. Pushed to GitLab `trustgate/trueidentity-proxy` (`3bb89a6`); Zul set master default + protected, deleted `main`.
3. `ARGOCD_AUTH_TOKEN` is an INSTANCE variable (Admin area), so it is not listed under a project's inherited group variables - nothing to add for a new project.
4. gitops pilot/prod manifests + Argo apps committed locally (`b9d1b32`, not pushed, not in kustomization yet). Secret template + nginx conf in `docker/trueidentity-proxy/pilot/`.

### Pending / Next
- Zul: fill + apply pilot Secret, copy docker-registry-secret, nginx. Then "go" -> Jessy pushes gitops + adds pilot Argo app -> Zul retries release -> real test.
- jumio-proxy: `CALLBACK_RETRY_*` env never read (offered fix); stale prod ConfigMap files in the docker folder still hold credentials - delete them (already on the Jumio reminder list).

## Session 60 (2026-12-10) - GenerateMTIDLicenseWithSSL made portable ✅ SAVED
1. Zul asked to make `C:\PROJECTS\MYTRUSTID DESKTOP\SSL MyTrustID\Development\GenerateMTIDLicenseWithSSL` run anywhere as a single .exe, like ImportCertTester.
2. Root cause it failed elsewhere: temp PFX written to `CurrentDirectory` 3 levels up + ".pfx" (stray `bin.pfx` etc.), errors swallowed. Fixed: in-memory `Util/LicenseBuilder.cs`, error popups, cancel handling, PKCS#1/#8 keys, PEM/DER chain; net6 → net8 self-contained single-file, v1.1.0; `build-portable.bat` → `publish\GenerateMTIDLicenseWithSSL.exe` (72 MB). Encryption untouched.
3. Verified 10/10 dummy-cert tests + exe run from another folder; Zul generated `wss.txt` with the real cert ✅.

### Pending / Next
- Zul: load the new `wss.txt` in MyTrustID to confirm the SSL WebSocket works.
- Ask Zul: delete the 4 old `.pfx` files with SSL private keys (listed in the project file)?
- Optional: permanent exe name via `<AssemblyName>` (Zul understood renaming the file is fine).

## Older Project
- Name: **jumio-proxy-integration (v2)** — sessions 50 + 52 + 58 (2026-11-26 → 2026-12-09); 1.16 shared table ekyc.ekyc_proxy live on pilot AND prod (2026-12-09, rows confirmed)

## Session 59 (2026-12-09 → 12-10) - MyTrustMail BRS 1.0.2: CNAME domain verification + TGRA manual identity check + status doc ✅ SAVED
1. Fakrul's request "send encrypted email to a group address (e.g. sales@msctrustgate.com)" added to the to-do list, ON HOLD. Not built and not in BRS 1.0.2 (overlaps with Q4 A2 User Groups).
2. Reviewed BRS 1.0.2 revision list (pages 3-4, items I-XIII). Zul: build I and II (compliance confirmed II is required).
3. Branch `feature/brs-1.0.2` from origin/master `83ad38d`, NOT pushed:
   - `886bcbe` FR-322: Verify accepts TXT or CNAME `mtm-<token>.<domain>` → `domain-verify.msctrustgate.com` (config `DOMAIN_VALIDATION_CNAME_TARGET`). +6 tests.
   - `2ec370e` FR-407: admin V22 (`identity_review_requests` + `identity_review_documents`, LONGBLOB). User uploads MyKad front/back + selfie only after the automatic MyTrustID/MyDigital ID check fails; interim platform-admin screen `/admin/identity-reviews` approves/rejects (doc views audit-logged); approve binds name + IC, then auto-enrol + cert issue. TGRA is an existing system: integration later (`decision_channel` ADMIN_INTERIM / TGRA). 17 + 5 tests. Booted on port 8082 against the local DB: V22 applied, Hibernate validate OK.
4. Status doc for the BRS team: `OneDrive\Desktop\Perubahan BRS 1.0.2 (Final v2).docx` (English, easy wording). Zul's rule: rows that are BRS document-only changes (mock-ups, roadmap table) get just **N/A**, no description (VII, VIII/IX/XII, XIII). Status: I, II DONE; III, IV/X/XI, V, VI PARTLY DONE.

### Pending / Next
- DONE 2026-12-10: branch pushed to GitLab (`origin/feature/brs-1.0.2`, no MR yet; a feature-branch push builds nothing). CNAME target `domain-verify.msctrustgate.com` approved by Zul (BRS names no target). Suggested to Zul: ask Trustgate DNS team to create that name too (optional).
- DONE 2026-12-10: merged to master (fast-forward, no MR, Zul is maintainer) + `1511893` admin 1.18 (key-api stays 1.14, only admin changed). 122 admin tests pass. Pushed `83ad38d..1511893` → CI rebuilds + restarts pilot; V22 runs on pilot start. VERIFIED on pilot 12:38: admin pod `mytrustmail-admin-pilot:1.18` 1/1, Flyway 21 → V22 "identity review" applied, Hibernate validate OK, 0 ERROR lines; CNAME target = default (no env var). key-api 1.14 / outlook 1.02 also restarted, Running. Note: kubectl needs Zul's tunnel (refused without it on 12-10). Next: Zul's browser E2E of manual identity + CNAME with a real domain.
- Zul: fix III (admin org form `emailDomain required=false`) + individual email limits (system 2/5/10 vs BRS 1/2/5) in the same branch?
- Confirm per-package feature gating with Fakrul / BRS team (BRS: domain validation, multiple domains, user groups, security policy, SSO = Business Enterprise only; system doesn't gate today). Prices still indicative.
- Gaps still real even though VII/XII are N/A in the doc: User Groups (A2) not built; Outlook add-in has no classification picker. Also missing: recipient limits per classification (FR-527), renaming classification names (VI).
- Zul's combined test: browser E2E of the manual identity flow (OIDC login + admin); CNAME with a real domain.

## Session 58 (2026-12-08 -> 12-09) - jumio-proxy prod checks + 1.16 shared eKYC session table + gitops custom move (IN PROGRESS) SAVED
1. Reviewed the jumio-proxy `.gitlab-ci.yml` (pilot + prod share one file; prod = manual build -> auto release) and gave Zul a simple GitOps flow (CI build -> runner updates trustgate/gitops -> Argo syncs). Moved KASTAM `custom` into `gitops/apps/custom/{pilot,prod}` (Argo apps + CI GITOPS_PATH updated; Zul pushed, release confirmed).
2. Prod health: 1.15 healthy; X-Api-Key log-only check per tenant: adacash + finwau send correct keys, atx Postman key fixed. Enforce NOT done yet: do it on a quiet morning in both pilot + prod gitops, after a real finwau session and the atx MTSS test (atx MTSS creds were updated in the prod Secret by Zul).
3. Windows excludes ports 6401-6500 -> ssh -L 6443 fails "bind Permission denied". Use tunnel on 16443 + `--server=https://127.0.0.1:16443` + KUBECONFIG=kubeconfig_KVM7DC.
4. jumio-proxy 1.16 (commit 80c038b): session log moved to ONE shared table `ekyc.ekyc_proxy` (DB `ekyc`, not MTSS DB) for every eKYC provider: new `provider` column (JUMIO / TRUEIDENTITY), `workflow_id` -> `transaction_id`, `account_id` -> `provider_account_id`. Table name chosen by Zul (short); table COMMENT says external-provider sessions, not tgekyc engine. 21 tests pass.
5. Pilot rolled out 1.16: Secret db-url -> DB ekyc, rows verified by Zul, old `jumio_session` rows copied across. Prod table `ekyc.ekyc_proxy` already created by Zul.

### Pending / Next
- DONE 2026-12-09: prod Secret db-* applied -> build/release 1.16 (`6d15fec`) -> gitops session log ON (`a68128c`) -> pod healthy, 0 insert failures, Zul confirmed rows. Offered: CI release must fail on an empty digest (`03a5ef7` had none). kubeconfig_KVM7DC now works without a tunnel.
- Pilot: count check then DROP the old `jumio_session` in the MTSS DB.
- jumio-proxy `.gitlab-ci.yml` has an uncommitted local edit by Zul (3 comment lines removed) - his call.
- Then: API-key enforce (morning), atx MTSS verify on next callback, tell atx their postback URL returns 404, finwau postback 403.

## Session 57 (2026-12-04 → 12-08) — ST3 Ace token issue in a bank's cheque clearing UAT (analysis only) ✅ SAVED
1. Zul dropped logs + `.MMYR` clearing files + `flow.jpeg` in `Downloads\ST3 Ace Token Issue\` (OCCS → GWC → PayNet → ICCS, all on ST3 Ace tokens). ICCS failed inward verify with 518 (ASN.1 parse error).
2. Decoded the `.MMYR` files (2048-byte header + fixed item records): the UAT outward file has NO item signatures (MICR + image fields = spaces); PROD outward has 2 CMS per item (SHA-1/RSA, no signed attrs, legacy encoder). The UAT inward header has GWC's SHA-256 CMS (signed 12 min after OCCS submit) → GWC + token OK.
3. Root cause: the OCCS item-signing step never ran (no SCE call in `sce.log` at batch time, no error logged; file still "successfully submitted"). ICCS just receives blanks → 518. Token itself signs fine (manual SCE tests OK). Side issue already fixed by the bank: wrong cert-repository URL in ICCS `profile.ini` (HTTP 405 → SCE 551).
4. Hypothesis (unconfirmed): OCCS signs items with an older component (not SCE v2.1.0) that still points to the old token, or uses a combined hash+sign mechanism ST3 Ace rejects (like `CKM_ECDSA_SHA256` before).
5. Wrote an English findings email for the bank/vendor: evidence table per step, likely cause, 4 requests (signing component, PROD log, UAT signing config, re-test), and recommendations (fail loudly when signing fails; app log prints the token PIN in plain text → remove + change PIN).

### Pending / Next
- Zul sends the email; when the vendor answers (signing component, PROD log, config) → confirm the cause and check a new UAT batch has item signatures before GWC.

## Session 56 (2026-12-07 → 12-08) — eCourt MyTrustID: signing timeout on mobile hotspot ✅ SAVED
1. Client report: eCourt token signing works on the court network only, never on a hotspot. Zul suspected `SignPDFHashWebSocketService.cs`. Log (4 Dec) proved the stall is in the outbound SOAP calls to the court EIP gateway: **TimeStampWS 12 failures** (11 × exactly 100 s default timeout), CertVerifierWS 6, only 2 successes out of 20.
2. User's nslookup screenshots: court Wi-Fi resolves EIP to an internal IP, hotspot to the public IP → two different paths. Same app/config/creds → not auth, not app code; the public path on the court side is the likely cause. Ping is blocked for everyone (proved from office), WSDL GET is answered by the gateway itself, so neither test exercises the failing POST.
3. Gave Zul CMD `curl` loop test commands and an English email draft for the court IT team (timetable + 4 questions). Details in `projects/active/mytrustid-desktop.md` (2026-12-07).

### Pending / Next
- Zul sends the email to court IT (attach both nslookup screenshots; mask the user's IC if attaching the log).
- User runs the 20× curl loop on hotspot and court Wi-Fi → compare.
- Offered, waiting for Zul's go: SOAP POST `getTimeStamp` test from Zul's PC (office line vs phone hotspot); app fix = 30 s timeout + 1 retry + clear error message (eCourt folder is not a git repo — ask where to commit).

## Session 55 (2026-12-07 → 12-08) — MyTrustMail sales decks (CEO request) + new skill `product-sales-deck` ✅ SAVED
1. Zul asked whether Jessy can work with PowerPoint → yes, by generating real .pptx files (pptxgenjs, rendered and checked in PowerPoint over COM; no LibreOffice on this PC).
2. CEO asked for MyTrustMail slides for the sales team. Zul pasted the "MASTER PROMPT: Enterprise Product Sales Presentation & Sales Enablement" → saved as skill `product-sales-deck` Lv.1 (plugin 1.17.0): SKILL.md + `references/master-prompt.md` + `scripts/deck-kit.js` (product-neutral pptxgenjs kit) + `scripts/export-slides.ps1` (PowerPoint COM → PNG, `-Pdf`).
3. Verified every claim in the product code first; corrections to the brief and the open questions are in the validation notes in the product folder (kept out of this public repo).
4. Built: customer deck 12 slides + training deck 18 slides (INTERNAL), validation notes (9 open questions, 4 screenshots to add), all in `C:\PROJECTS\SEQURE MAIL\Documentation\Others\` (build script in `sales-deck-build\`, not in this public repo).
5. Zul spotted internal training info in the customer deck → fixed: CUSTOMER_MODE notes (key message/script/points only), internal guidance moved to `... Customer Deck Presenter Guidance (INTERNAL).md`, mock-up label "Illustration", FAB pills "WHAT IT DOES / WHAT YOU SEE / WHY IT MATTERS", customer PDF (no notes) for sharing. Rule recorded in the skill.

### Pending / Next
- Product team: answer the 9 open questions; drop real screenshots for customer slides 4/5/7/11 → rebuild via `build-decks.js` (never hand-edit the .pptx).
- `README.md` stray edit still left out of the commit — ask Zul whether to discard.

## Session 54 (2026-12-04 → 12-07) — NOV 2026 claim: clinic receipt added ✅ SAVED
1. Zul dropped `klinik bawak anak sakit.jpeg` (Klinik Utama receipt, child's visit, 24-Nov-26, RM40.00) into `G:\My Drive\CLAIM COMPANY\NOV 2026\`.
2. Re-read all screenshots (old `items.json` was gone) and re-ran `fill-claim.ps1`: Klinik RM40.00 (24-Nov) + Claude RM90.32 (25-Nov) + Celcom RM85.45 (26-Nov) = **RM215.77**, words "(RM Dua Ratus Lima Belas Ringgit dan Tujuh Puluh Tujuh Sen Sahaja)". PDF 4 pages, verified; `.xls` + `.pdf` replaced.
3. Skill `monthly-claim` updated (still Lv.1): clinic receipt row in field rules + late-file re-run note.

### Pending / Next
- Zul: confirm with finance whether the clinic receipt belongs on the petty-cash voucher or a separate medical claim form; then print/sign.
- Description "Rawatan klinik anak" — change if finance wants a different wording.
- `README.md` stray edit still left out of the commit — ask Zul whether to discard.

## Session 53 (2026-12-03) — Monthly claim: new skill `monthly-claim` + NOV 2026 claim ✅ SAVED
1. Checked Zul's `Borang Claim-All in.xls` (Oct 2026 Baucaruncit: Celcom 79.80 + Claude 89.42 = 169.22). Words line correct. Found that the Claude receipt no. on the voucher was not visible in any attached screenshot (only the invoice no. was) → made a fixed copy in the scratchpad; the auto-mode classifier blocked writing to the G: file (Zul's go-ahead was ambiguous). Zul confirmed the Claude amount comes from the bank-debit line (RM, not USD).
2. Zul asked for a skill: he only uploads screenshots to `G:\My Drive\CLAIM COMPANY\<MON YYYY>\` (new folder each month); Jessy fills the template, pastes the images like his example, outputs PDF in the same folder.
3. Built skill `monthly-claim` Lv.1 (plugin 1.16.0) + `scripts/fill-claim.ps1` (Excel COM: copy template → keep only Baucaruncit → fill rows 12-23, Malay amount-in-words in A26, one A4 page block per document F:O/P:Y/..., restore zoom 95, check page count, save .xls + export .pdf). Fixed during test: macOS screenshot names with U+202F before "PM", COM cast errors (cast to [string]/[double]), blank page from `ResetAllPageBreaks` resetting zoom to 100.
4. First run NOV 2026: Claude RM90.32 (25-Nov, invoice no.) + Celcom RM85.45 (bill statement no.) (26-Nov) = RM175.77 → `Claim November 2026.pdf` (3 pages, verified) + `.xls`.

### Pending / Next
- Zul: print/sign NOV 2026 claim; fix Oct C13 himself if still needed (fixed copy in old scratchpad, may be cleared).
- Rows are sorted by date (Claude above Celcom) — change if Zul prefers Celcom first.
- `README.md` stray edit in this repo still left out of the commit — ask Zul whether to discard.

## Session 52 (2026-11-26 → 2026-12-02) — jumio-proxy 1.11–1.15 on pilot, X-Api-Key fixed, ICD v1.1 + ATX ✅ SAVED
1. GitOps CI/CD for jumio-proxy pilot (tgnra pattern); 1.12 user details saved to `jumio_session`; 1.13 per-tenant `require-user-details`.
2. Found the X-Api-Key check was dead since June (path mismatch after multi-tenant). 1.14 fix + log-only mode; 1.15 per-project keys (global key = Trustgate only). Tested: 18 unit, 63-case + 26-case local matrices, live pilot run.
3. 2026-12-02: gitops `b2a5e67` log-only → master `f4e38cb` → release `6ddf0ff` Healthy → Zul applied pilot secret.yaml → live test OK (own key silent, others WARN).
4. ICD v1.1 (generic) + ATX copy with both keys (gitignored docx). Zul's choices: section 4 generic with dummy examples (no status), "5. API URLs and Credentials", no Jumio callback row, user details "Yes" in the doc while atx config stays `false`.
5. Answered client questions (404 causes, Q4–Q10, userReference on reprocess-images).

### Pending / Next
- Send ATX ICD (encrypt in Word, password via another channel) + finwau pilot key.
- Watch `kubectl -n jumioproxy-pilot logs deploy/jumioproxy-pilot | findstr X-Api-Key` → then gitops `JUMIO_PROXY_API_KEY_MODE=enforce` (Jessy prepares).
- Prod upgrade: `require-user-details: false` ×3, apply atx, tenant config → Secret, adacash key into tenant; don't commit `production/configmap.yaml` / `pilot/secret.yaml` (both tracked, modified).
- Confirm with MTSS: EnrolAndSignPDF straight after PROCESSED (ICD 3.4 says yes, based on proxy behaviour only).
- After stable: REMIND Zul to delete stale `docker/jumio-proxy/pilot` deployment/configmap/jar/Dockerfile + leftover ConfigMap `jumioproxy-config` in `jumioproxy-pilot`.
- Flip atx `require-user-details: true` once `jumio_session` shows userId/email/mobileNo always sent.
- Older: DR cluster Secrets for jumioproxy-pilot; rotate credentials in git history; INSERT-only DB user.

## Session 49 (2026-11-18/19) — KVM7DC etcd slowness: scripts + guide + CRF ✅ SAVED
1. Fakrul asked Zul for help: etcd latency far above p99 < 10 ms. Investigated read-only via the tunnel: `slow fdatasync` (>1 s, max 2.4 s) on all 4 nodes, kvm7 (leader) worst, late heartbeats; kvm8 precheck: 567 "apply took too long"/h. Root cause: etcd, Longhorn (22 vols x3, Prometheus writes non-stop), containerd all on one `sda` HDD. `nvme0n1` 447G at `/mysql` on kvm7/kvm8/kvm10 (Zul confirmed kvm7/kvm10).
2. Plan (Fakrul's proposal): (a) remove kvm9 from etcd (4→3, same fault tolerance), kvm9 rejoins as control-plane only (`disable-etcd: true`); (b) move ONLY `/var/lib/rancher/rke2/server/db/etcd` to `/mysql/rke2-etcd` via **symlink** (path is fixed: RKE2 regenerates `etcd/config`, static pod mounts only that hostPath; `data-dir:` would move all of rke2). systemd drop-in `10-etcd-ssd.conf` guards the NVMe mount.
3. Delivered in `C:\PROJECTS\DOCKER GITLAB\docker\etcd-ssd-migration\` (not committed, not our repo): `common.sh`, `00-precheck.sh` (read-only, `--fio` optional), `01-snapshot.sh`, `02-remove-etcd-member.sh stop|remove|rejoin`, `03-move-etcd-to-ssd.sh [target]|rollback` (fio p99 ≤10 ms gate, rsync -aHAX + diff + SELinux label sync, HDD copy kept as `etcd.hdd-bak-<stamp>`), `README.md`, `STEPS.txt` (step 0 removed — Zul already ran precheck). Simulated in an oraclelinux:9 container: 7/7 tests pass.
4. Zul's DevOps team reviewed it: OK. Activity date not set yet.
5. Drafted the CRF (6 fields, change type "Other": etcd/storage maintenance), est. 2-3 h, date TBC → added as precedent in the CRF skill (Lv.3).

### Pending / Next
- Activity day: help Zul read outputs step by step (order kvm9 stop → kvm7 remove → kvm9 rejoin → kvm10 → kvm8 → kvm7). Watch for SELinux `permission denied` on the first node (kvm10). Not yet proven on real RKE2.
- Still open for Fakrul: OK for etcd to share the NVMe with MySQL; kvm9 control-plane vs agent; follower defrag (437 MB vs 114 MB); MySQL backup device on kvm9; spread `backup-dr` (hourly :00).
- After 1 week stable: delete `etcd.hdd-bak-*` / `db.removed-*`; never delete `/mysql/rke2-etcd`.
- `README.md` stray edit in this repo still left out of the commit — ask Zul whether to discard.

## Session 48 (2026-11-18, parallel to 47) — FCPO bot: SMC + CRT entry SOP, customsupp 1.6 ✅ SAVED
1. Zul pasted his newest SOP from the TA class (SMC + CRT). Added it to `/sop` as a new section (`sop_setup()` in `fcpo_brief.py`, TradeVault `position-sizing-bot`): setups POI HTF + CRT at PWH/PDH (ref. class example #1 + trade idea #12.5), AIE setup deferred until bigger capital, SMC checklist in order (H4+H1 → M15 → M5/M3/M1: POI → swing low/high → MSS breakout body → liquidity inducement → premium/discount range → BOS), induce rules, skip-MSS rules, Zone/TP table (SMC = POI HTF / last high, CRT = BOS structure / last res-sup), intraday close before market close. Risk rules unchanged.
2. Zul asked for a nicer layout ("bagi lawa sikit") → whole `/sop` restyled: emoji section headers, dividers, `<pre>` tables for risk profiles and Zone/TP. 1,690 chars, one Telegram message.
3. New rule from Zul: **last TP must give at least RR 1:2 (≥20 ticks on a 10-tick SL), else SKIP** → in `/sop` and in the one-line reminder under every brief (`FCPO_SOP_MIN_RR`, default 2).
4. Interpreted "MSS > BO body" as "MSS → breakout body" — told Zul; correct it if BO means something else.
5. `k8s-deployment.yaml` → `customsupp:1.6`. Zul ran commit/push, docker build/push and `kubectl apply` himself (he asked for the commands) and said "done". 1.6 includes the 1.5 changes.

### Pending / Next
- Check the first 1.6 brief (09:45) shows the new footer, and `/sop` tables stay aligned on the phone.
- December backtest: check each setup against the SMC/CRT checklist + SL ≤10 ticks + last TP ≥ 1:2; count how many setups pass.
- Not asked / not done: the Claude brief narrative does not scan for SMC/CRT setups.

## Session 47 (2026-11-18) — LHDN e-Invoice: customer email for the support team ✅ SAVED
1. Drafted the customer email (English) for the support team to send. Findings: HTTP/1.0 without `Host` is closed with no response since the 14 Nov maintenance; "500 Network connection broken" is generated by SAP ICM, not by our API. Worded as "our tests show" because infra has not confirmed the Host/444 rule.
2. Actions for the customer's SAP Basis team: (1) `SM59` Type G → Special Options → HTTP Version = **HTTP 1.1** → Connection Test (401/200 = OK); (2) import GeoTrust TLS RSA CA G1 + DigiCert Global Root G2 in `STRUST` SSL client PSE, restart ICM; (3) TLS 1.2/1.3 only, 2 GCM ciphers — check CommonCryptoLib + `ssl/client_ciphersuites`; update kernel/CommonCryptoLib patch only if the ciphers are missing ("a full system upgrade is not required"). If still failing: time of failure, ICM trace level 2/3, `openssl s_client` output.
3. Compared with infra's (Malay) advice: the main fix (SM59 HTTP 1.1) matches; kernel/Cryptolib = our step 3. Left out on purpose: full NetWeaver/S4 upgrade (not needed, and an upgrade doesn't change existing SM59 destinations) and `icm/HTTP/client/keep_alive_timeout` (timeout setting, not HTTP version).
4. Zul shared the final email with the support team (2026-11-18). Infra fix B (accept requests without `Host`) was not sent.

### Pending / Next
- Wait for the customer's result. If still failing, analyse their `openssl` output + ICM trace.
- Optional: draft the infra message for fix B / ask infra what changed on 14/11.
- `README.md` in this repo has a stray edit (2 blank lines at the top + typo "th   rough") — left out of the save commit; ask Zul whether to discard it.
- Previous: **ImportCertTester + MyTrustID Desktop** (session 45, 2026-11-11).
- Also open: **MTSA KASTAM** (`C:\PROJECTS\KASTAM\MTSA_KASTAM`) — unit tests + CI/CD (session 43, 2026-11-10)
- Previous: MyTrustID Desktop (session 41, 2026-10-29) — repo `C:\repos\MyTrustIDv1_AATL-GENERIC`, branch `fix/rsa-keygen-crash-handling` (HEAD `483449a`) + **uncommitted** `AuthServiceNpra.cs` name-normalize change. TG SeQureMail (session 40) pending list below is still open.

## Session 46 (2026-11-17) — LHDN e-Invoice: client "500 Network connection broken" ✅ SAVED
1. Project = `C:\PROJECTS\LHDN` (eInvoiceSigning WAR on WildFly, K8s `einvoice` NodePort 30030; latest source only in `Development\eInvoiceSigning_bacup_09092025.zip`; past cases in `ERROR REPORTED\`). No project file existed before.
2. A client (SAP-based) reported `<H2>500 Network connection broken</H2>`, started after the infra maintenance on **Sat 14 Nov 2026 01:00-03:00**. Zul's direct calls to `https://digitalid.msctrustgate.com/einvoice/[v1.1/]eInvoiceSigning/SignInvoice` work.
3. Probes from this PC (2026-11-17):
   - **HTTP/1.0 without `Host` header → TLS OK, then the server closes with NO response** (GET and POST, repeated). HTTP/1.0 with `Host` and HTTP/1.1 → `401` (normal). Matches the symptom. Likely an nginx default_server `return 444`-style rule added during maintenance (not confirmed by infra).
   - TLS: only TLS 1.2/1.3; TLS 1.2 accepts only `ECDHE-RSA-AES256-GCM-SHA384` + `ECDHE-RSA-AES128-GCM-SHA256`. Cert `*.msctrustgate.com` renewed (notBefore 19 Oct 2026, GeoTrust TLS RSA CA G1 → DigiCert Global Root G2). Secondary suspect only.
4. Infra said the cause is the client's SAP using HTTP/1.0 and suggested SAP fixes. Corrected two points: no kernel/S4 upgrade needed, and `icm/HTTP/client/keep_alive_timeout` is unrelated.
5. Zul emailed the client a checklist (timeline, platform, openssl/curl test, TLS/cipher support, CA trust, logs) with the 2 CA certs attached (exported to scratchpad `einvoice-certs\`).

### Pending / Next
- Wait for the client's reply; analyse their openssl/curl output and SAP `dev_icm` trace.
- Proposed fix (not yet sent): **A** client SAP Basis: `SM59` → Type G destination → Special Options → HTTP Version = **HTTP 1.1** (permanent); **B** infra: let `/einvoice` accept requests without `Host` (make the digitalid server block `default_server` on 443 or relax the 444 rule) as a quick fix. Offered to draft both messages.
- Ask infra exactly what changed on 14/11 (Host/444 rule, TLS ciphers, cert).

## Session 45 (2026-11-11) — ImportCertTester + MyTrustID ECC pickup fix ✅ SAVED
1. **ImportCertTester** (`C:\repos\ImportCertTester`, WinForms .NET 8 x64, **not a git repo**): token → keypair (RSA 2048-4096 / ECC P-256/384/521) + CSR with copy → sign in PKIWS → paste + import → result. Built on MyTrustID's Pkcs11Interop 4.1.2 + BouncyCastle 2.6.2 templates; all token calls via `Task.Run` (TAP). Zul generated a real AATL ECC cert on ST3Ace with it.
2. **Adobe empty signature** with that ECC cert: PDF `/Contents` all zeros. Cause = ST3Ace middleware links the cert in `CurrentUser\My` to `Securemetric ST3Ace CSP v1.0` (CAPI PROV_RSA_FULL, no ECDSA). Fix that worked for Zul: `certutil -user -csp "ST3Ace PKI Token Key Storage Provider" -repairstore My <thumb>`. Afterwards the store showed the CSP again → the middleware likely re-links on re-insert (not confirmed). Adobe PKCS#11 module attach gave "password is incorrect" though the PIN was right (unresolved, not needed).
3. Tester made a desktop app: v1.0.0, icon, version info, logs in `%LOCALAPPDATA%\MSC Trustgate\ImportCertTester\logs`, FormClosing blocked while busy. `build-installer.ps1` → self-contained single-file `publish\ImportCertTester.exe` (portable, no .NET needed) + WiX 5 MSI `dist\ImportCertTester-Setup-1.0.0.msi` (UpgradeCode `821EED7C-D429-48AE-BE95-BF6B88E7D0C3`, never change).
4. **MyTrustID ECC pickup error** (`C_SignInit CKR_GENERAL_ERROR` → `'elements' cannot be null`): first built as a module inside the tester, then **Zul asked to revert that and fix in the MyTrustID repo instead**. Fixed `CertificateRequest.cs` only → commit `261ef35` on new branch `fix/ecc-csr-pickup-st3ace`, **pushed**. Zul tested pickup on ST3Ace: works. Details in `projects/active/mytrustid-desktop.md`.

### Pending / Next
- MyTrustID: raise MR / cherry-pick `261ef35` to master when Zul asks. `origin/fix/rsa-keygen-crash-handling` still lacks `6b757b2` (it reached origin only via the new branch).
- ImportCertTester: optional `git init` + GitLab repo if Zul wants it. Not yet tested on a PC without .NET.
- ST3Ace ECC + Adobe: ask SecureMetric whether the middleware can propagate ECC certs with the KSP instead of the CSP.

## Session 43 (2026-11-10) — MTSA KASTAM unit tests + Trustgate GitOps CI/CD skill (NOT yet saved/pushed)
1. **MTSA KASTAM** = NetBeans Ant WAR (`MyTrustSignerServiceAPI.war`), JDK 1.8, WildFly 18, 14 REST servlets, 37 JAX-WS clients; libs from `C:\PROJECTS\java Library`. Was not a git repo.
2. Added **`pom.xml` beside Ant** (Ant/NetBeans unchanged): same lib versions, `jaxws-maven-plugin` 2.6 wsimport per client from local WSDLs + `catalog.xml`, `javax.servlet-api` 4.0.1 provided (javaee-web-api 7.0 is a stripped jar — fails in tests), opencsv transitive deps excluded, JaCoCo. Maven WAR = same classes as Ant WAR (only jar file names differ: `log4j-1.2.8.jar`, `commons-lang3-3.7.jar`).
3. **290 unit tests pass** (`mvn clean package` on JDK 8): AESCryptoUtil, encryptPin/decyptPin, 8 `Validate*Param` (reflection, WS104 names), ReadConfig (55 required keys), 14 servlets bad JSON → WS131 (Mockito), Gson response key contract, X509 parsing. Production code untouched.
4. `git init -b master` + `.gitlab-ci`-ready `.gitignore` (root-anchored; `/test/` ignored because old main() scripts hold pilot creds). **No commit, no remote yet.**
5. Findings reported to Zul (not fixed): `ReadConfig.readConfig()` never closes its FileInputStream (called on every API request → fd leak); hardcoded MTIDA API key `SignJobHelper.java:826`; pilot creds in 10 `test/*.java`; `ValidateUserReportParam` reports "SignatureStatus" for missing CertificateRequestStatus.
6. Zul's friend said to follow **trustgate/tgnra** for CI/CD → studied it + `C:\PROJECTS\DOCKER GITLAB\docker\argocd\README-ci.md` (official guide by Habib) → new skill **`trustgate-gitops-cicd` Lv.1**, plugin 1.14.0. Pattern: review (SonarQube) → build (buildkit rootless → Nexus `<app>:<VERSION>` + digest) → release (commit image@digest to trustgate/gitops `<app>/<env>/`, wait Argo CD Synced+Healthy). Pipeline never touches the cluster.

7. **Zul's decisions**: GitLab repo `trustgate/mtsa-kastam`, release branch **`main`** (local branch renamed master → main). Zul OK'd fixing the findings:
   - fd leak fixed: `ReadConfig.readConfig()` closes the stream in a `finally`. The regression test `configFileIsReleasedAfterSuccessAndFailure` was proven by mutation (it fails without the fix).
   - Hardcoded TSMS API key removed from `SignJobHelper.sendPostMTIDA` → new optional config `mtida.tsms.api.key` (AES-encrypted like `mtida.user`, decrypted to `cfg.dec_tsms_api_key`); missing key → TSMS call returns `-101 "TSMS API key not configured"` before any HTTP. **Zul must add the encrypted key to `kastam-mtsa.pilot/prod.properties` (encrypt with `EncrypDecryptKey` in NetBeans) before deploying this build**, else TSMS user check/cert update fail. Old key value was in source + deployed WARs → consider rotating it with TSMS.
   - **296 tests pass** now. Still uncommitted.
8. Visual explainer published: https://claude.ai/artifact/E8EjEU6CQEYfB37hRE7yzw (Trustgate GitOps Pipeline — who talks to whom, the 3 jobs, release wait states, KASTAM delta, owners, failure table).

### Pending / Next
- Write KASTAM `.gitlab-ci.yml` (`PIPELINE_BRANCH: main`) from the README template + Java additions (test stage, Sonar binaries/JaCoCo), multi-stage Dockerfile (Maven → WildFly 18), `VERSION`, `.dockerignore`; gitops `mtsa-kastam/<env>/deployment.yaml` (or `mtsa-kastam/` if single env) with `/opt/mtsa` config from Secret/NFS in the mount guard. Java path is unverified — confirm runner Maven Central access with Habib.
- Ask Zul: single env (prod only) or pilot too? Then first commit + create GitLab project + push (only on his go).
- Run `save` to commit + push memory (skill + session). **Note**: the skill, plugin 1.14.0, master-memory and this section were already pushed in `ac245e9` (swept in by the parallel MyTrustMail save, session 44) — a later `save` only needs to add new changes.

## Session 44 (2026-11-10 to 11-17, parallel to sessions 43/45) — MyTrustMail Firefox Add-ons submission + FCPO trading SOP ✅ SAVED
1. Guided Zul through the AMO form; Zul **submitted 2026-11-10** (`dist\MyTrustMail-firefox-pilot-v1.0.2.zip`, confirmed by Zul).
2. Choices: support `helpdesk@msctrustgate.com` + `/mytrustmail/contact`; licence All Rights Reserved; privacy = MyTrustMail-specific text supplementing the corporate notice (based on `91e6674`); source code = No; same reviewer accounts as Chrome.
3. Casual chat → FCPO plan: Zul has **not started trading** yet (TA class Thu/Fri nights until end Nov, TradingView backtest in Dec). His teacher trades XAUUSD on a $100k prop account; explained why a 300-pip gold stop ≠ 300 FCPO ticks (RM7,500). Agreed risk 1-2.5% → keep RM250/trade, plus RM1,000 monthly cap.
4. **FCPO trading SOP in Telegram** (TradeVault `position-sizing-bot`): reminder line under every brief + `/sop`. Added from Zul's Google-AI paste: 2 SL in a row → stop for the day, BE +1 tick at +15-20 ticks, Conservative RM200/8-tick profile, 1:2/1:3 TP table. Left out the "Agresif 3%" row and noted partial close needs ≥2 contracts (Zul agreed with all 3 calls). Brief model → Sonnet (Zul agreed). Commit `c13f884` pushed, image `customsupp:1.5` pushed. Rules in memory `project_trading_capital`.
5. **2026-11-17: capital vs stop size.** Zul says his zones average ~50 ticks. Worked out the capital needed per stop at 2% risk: 8 ticks = RM10k (today's capital), 10 = RM12.5k, 15 = RM18.75k, 50 = RM62.5k. Advice: use the December backtest to measure the real stop each setup needs. If most fit in 8-10 ticks, RM10k is enough. If not, grow the capital or skip the big-stop setups. Never raise the % risk. No SOP change.

### Pending / Next
- Zul: `kubectl apply -f k8s-deployment.yaml` (customsupp 1.5), then test `/sop` + `/fcpo`; watch Sonnet brief quality for a few days (switch back = `FCPO_BRIEF_MODEL` env only).
- Wait for the AMO verdict; keep pilot + reviewer allow-list unchanged until then. On approval: add the Firefox link to `/install`.
- AMO privacy text differs from the Chrome listing (corporate-notice redirect). Align them if the boss objects.

## Session 42 (2026-11-05 to 2026-11-10) — Zoho ASAP test + FCPO Morning Brief ✅ SAVED
1. Zoho Desk ASAP test page (scratchpad index.html, served on port 5500 because Docker holds 8080). Widget connected; the Answer Bot replied once the friend's KB articles were published.
2. FCPO research for Zul (market, bias, Dec/Jan prices, MPOB stocks, exports, sources), then the **FCPO Morning Brief** built into TradeVault `position-sizing-bot`. It runs Mon-Fri 09:45 MYT, with a rule-based scorecard (MPOC + Yahoo) + Claude web-search analysis. First commit a4dce32 (image 1.3).
3. 2026-11-10: Zul's hedge-fund analyst prompt → adapted for futures, trimmed to ~2,200-2,800 chars and always one Telegram message. Web search cap is 10, logged per run. Optional `FCPO_BOT_TOKEN` = a second Telegram bot in the SAME pod (own chat). Commit **6b3dc6d** pushed, image `customsupp:1.4` pushed.
4. New skill `hedge-fund-analysis` (Lv.1) for stock/commodity deep-dives; plugin 1.13.0.

### Pending / Next
- Zul: create the FCPO bot at BotFather (press Start), create a real `sk-ant-api03-` key at console.anthropic.com, revoke the `sk-ant-usr-` value pasted in chat, patch `customsupp-secret` (`fcpo-bot-token` + `anthropic-api-key`), `kubectl apply -f k8s-deployment.yaml`, test `/fcpo`.
- The first real Claude analysis has never run, so check output length/quality and the "web searches" log line after Zul's first test.
- Unanswered: what fixed the Zoho KB; whether Zul trades FCPO futures directly (1 contract ≈ RM112k notional, RM25/point vs RM10k equity) or plantation stocks.

## Session 41 (2026-10-29) — MyTrustID Desktop ✅ PROJECT SAVED
1. NPRA `AUT100` for BPFK user `'AIN MUNIRAH BINTI AHMAD` (payload sent `` `AIN ``): the 2026-10-27 apostrophe-list fix wasn't enough. `NormalizeName()` now compares letters + digits only (FormKD, Lm excluded) and logs symbol code points on a mismatch. Built OK, logic tested on 9 variants.
2. The log Zul pasted was from another PC still on the old exe (no `Identity mismatch` line). Local tests fail earlier on `DecryptedToken` (plain TokenPin).
3. **MyTrustID v1.3.3 is NOT published/released yet** (Zul, 2026-10-30). It's only a local/test build so far, and the latest official release is still v1.3.2. Don't call 1.3.3 "deployed" or "released".

### Pending / Next
- Install the v1.3.3 MSI on the user's PC and retest; if still AUT100, read the `normalized` log lines.
- Commit `AuthServiceNpra.cs` when Zul OKs it.

## Session 40 (2026-10-23) — MyTrustMail ✅ PROJECT SAVED (memory save deferred by Zul)
1. Outlook SSO: a linked email now signs in as its primary account (`0753000`, pushed); pilot 1.11 built + pushed, Zul applied.
2. Pilot orphan row 30 (`zulkifle@msctrustgate.com`, SUBSCRIBER, no IC/primary) → "Email already registered"; Zul resolved it, and Outlook decrypt works.
3. Interop: all 4 directions work; Gmail→Outlook is task pane only (no X-MyTrustMail header from Gmail).
4. Explained the OTP per-IP limit (portal pod IP shared).

### Pending / Next
- Zul: test sending from Outlook as `zulkifle@msctrustgate.com`.
- Awaiting Zul's go: Gmail auto-decrypt (side effects listed; branch choice), admin/user email link features (#1 adopt orphan + #4 investigate row 30, then #2 admin link/unlink), OTP client-IP forwarding, Gmail→Outlook docs (pin pane / mail-flow rule), summary for Fakrul.
- Commit `pilot/deployment.yaml` 1.11 in DOCKER GITLAB repo (uncommitted).
- Still open: local extension test on `feature/cert-lifecycle` (merge master in first), recipient privacy consent pop-up.

## Session 39 (2026-10-21/22) — MyTrustMail ✅ SAVED
1. Cert lifecycle P6/P7 done; origin/master merged in; PKIWS SMIME_SIGN/SMIME_ENCRYPT; DN `CN=,SERIALNUMBER=MTM-<pseudonym>,C=MY`; validity = subscription.
2. Cert no longer travels in the email; extension shows no cert details (portal only).
3. Multi-account extension: follows the open Gmail account (portal V21 `extension_sessions`, 30-day refresh tokens).
4. Local docker stack rebuilt (V27 + V21) for Zul's manual test.

### Pending / Next
- **REMIND Zul 2026-10-23**: test the Chrome extension locally (multi-account 8 cases + cert cases).
- Recipient Privacy Notification pop-up at decrypt + tick-to-consent — discuss mock-up first.
- Privacy notice URL → PDF — wait for Zul's link.
- PKIWS lifecycle IT (Zul runs/confirms); boss OK on SERIALNUMBER pseudonym; `extension/config.js` back to pilot before a pilot build; pilot = portal V21 + new extension together; MR after stable.

## Session 38 (2026-10-20/21) — MyTrustMail ✅ SAVED
1. Cert lifecycle design + P1-P5 on `feature/cert-lifecycle` (`0ec41cb`, pushed, not deployed). Left: P6 portal/admin UI + emails, P7 docs.
2. Legal reply drafted (recipient Privacy Notice): CA repository publication TBC; recipients can't self-close an account.
3. Pilot 1.08 (old master) broke the store extension → merged Fakrul's master into hsm-cert-lifecycle (`07bd4f9`), 1.09 built + pushed, Zul set image; master fast-forwarded to `07bd4f9`.
4. Outlook add-in 401 (no token) → Fakrul fixes it himself.

### Pending / Next
- Zul: test Gmail compose → Sign & Encrypt → Send on 1.09.
- Delete `feature/hsm-cert-lifecycle` when Zul says OK (identical to master).
- Resume cert lifecycle: merge master into `feature/cert-lifecycle` first, then P6/P7, test, MR after Zul says stable, delete branch.
- Legal: Zul sends the reply; ask TGCA/PKIWS team about CA repository publication.

## Session 37 (2026-10-15) — notes so far
- Studied DBKL BR1D `klispdfsign` (2017 client-side Java Web Start agent, WebSocket localhost:9999) — decompiled jar; found integration flow + security issues (browser-trusted callback, postMessage without origin check, params via browser, no frame-ancestors, PIN in window.prompt, SSRF in Home::pdf). Proposed token + server-to-server (OAuth-style) redesign. Zul parked it for now.

## Session 34 — MyTrustMail: CTOS check, Q4 A1 + A3, first pilot deployment ✅ SAVED

**Date**: 2026-10-02 to 2026-10-06
**Repo**: `C:\PROJECTS\SEQURE MAIL\Development\seqremail`, branch `feature/firefox-support`, HEAD `ca3763f` — **pushed to GitLab 2026-10-06** (`914dd62..ca3763f`, at Zul's request). MR still only after Zul says stable.

### Completed Work
1. **Item 11 CTOS/SSM check** — GetLatestRecord → getCompanyProfileDetail; EXISTING = auto-approve on document submit; 3 fails per order → manual; provider down prompt. Pilot CTOS service still times out (504) and lacks GetLatestRecord.
2. **Q4 A1 Multiple Email Domains + DNS TXT verification** (FR-321/322).
3. **Q4 A3 Classification Security Policy** (FR-324) — platform default, org tighten-only, server strips attachment keys when download blocked.
4. **Pilot deployment on Rancher** — `https://digitalid2.msctrustgate.com/mytrustmail` (temporary). Manifests `C:\PROJECTS\DOCKER GITLAB\docker\mytrustmail\pilot\` (configmap.yaml split from deployment.yaml). Pods running (NodePorts 30280/30281 verified on 10.5.1.42/.43/.45). Fixed: MariaDB 10.11 collation (DB must be utf8mb4_general_ci), actuator mail-health probe hang, OIDC redirect_uri (MyTrustMail uses the PROD OIDC provider).
5. Admin subpath support, extension `config.js`, one-click `deploy\` scripts (Run-Local tested for real; Deploy-Pilot dry-run tested).

### Pending / Next
- Zul: nginx digitalid2 location blocks, apply PROD OIDC configmap + restart `oidc` (ns `oidc-csc`), test login via digitalid2, check SMTP from pod, try Deploy-Pilot(-DryRun).bat.
- Combined test pass (list in memory `project_mytrustmail_q4_progress`).
- Q4 group A remaining: A2 User Groups (parked, BRS scope), A4, A5, A6; backlog crypto-shred expired messages.

---

## Session 33 — MyTrustMail: OIDC SSO end-to-end + Individual Multi-Email ✅ SAVED

**Date**: 2026-09-30 to 2026-10-02
**Project**: TG SeQureMail / MyTrustMail (`C:\PROJECTS\SEQURE MAIL\Development\seqremail`, branch `feature/firefox-support`)

### Completed Work
1. **Edge extension tested by Zul** — works identical to Chrome. Safari pending (needs Mac + Xcode).
2. **Audited Zul's 12-item feedback list against real code** (memory had no record of the 26-30 Sep commits; recovered from `git log`). 5 done, 1 built, 4 not started, 2 unclear (items 6, 7).
3. **/login is OIDC-only** ("Sign in with MyTrustID"); **sign-out calls Trustgate end_session** (provider code is `C:\PROJECTS\DOCKER GITLAB\docker\oidc	g_oidc` — node oidc-provider v7 + Mongo; `mytrustmail-portal` client already registered for post-logout redirect).
4. **Extension SSO**: portal session cookie is the single source of truth (`/account/ext-session`); Zul confirmed popup signs in with no second approval.
5. **Individual multi-email (item 8)**: brainstormed → design doc → key-api + portal + extension; each email own keypair, `primary_key_id` link, tier stored, limits 2/5/10, add-ons deferred. 20/20 API tests.

6. **Later (10-01/02)**: adopt auto-provisioned RECIPIENT rows when linking an email; item 10 DNSSEC+CAA domain check (DoH); item 9 `/install` page (store URLs placeholder); item 12 vLEI (LE = register company only, OOR/ECR = sign-in/link, GLEIF -> SSM prefill; fixed SAID-as-IC bug). Commits `b3948dc`, `9d46112` (local; GitLab last pushed 914dd62).
7. Zul's decisions: item 6 removed; items 3/7/11, Safari, JWT for key-api and the old D-list are ON HOLD; **GitLab MR only after Zul says stable — remind him**; no more GitLab pushes until he tests.

### Key Decisions
- Enterprise users do NOT get multi-email (company-issued, domain-validated); Zul agreed.
- Each linked email has its own keypair (not shared) — old mail to a removed address becomes unreadable.
- Add-on slot purchase deferred until pricing decided (Zul chose option B).

### Pending / Next
- Zul to browser-test sign-out end-session and the extension multi-email UI; then lock down old `/login/find|password|otp` backend endpoints.
- Zul tests vLEI with a pilot credential; CTOS (item 11) once he has tested the webservice.
- Remind Zul to raise the GitLab MR when stable.
- Gotcha: admin sessions are in-memory — every admin rebuild logs everyone out.

---

## Previous Session RAM Status
## Session 32 — MCMC DigitalSeal ICD + tgekyc Liveness v1.3.2 Build Fix & Deploy ✅ COMPLETE

**Date**: 2026-09-28 to 2026-09-30
**Focus**: MCMC DigitalSeal API tech spec, tgekyc liveness Docker build failure root-cause + fix + deploy, skill upgrade

### Completed Work
1. **MCMC DigitalSeal API — Interface Control Document**
   - Documented the `digitalSeal` SOAP API (`MyTrustSignerServicePilot`/`DigitalSealServerAPI`) from a SoapUI sample: endpoint, auth headers, request/response params, sample XML
   - Revised per Zul's corrections: Base64-string wording (not "binary payload"), all fields mandatory per WSDL, removed page-number gap (seal applies to every page), headers set to `TBA`, status codes simplified to TBD
   - **Environment discovery**: writing outside the trusted repo (`C:\PROJECTS\MCMC MTSA\...`) came back as a different filename (`DigitalSeal-Sandbox-API-v1.0.md` instead of the intended `MCMC-DigitalSeal-API-TechSpec-ICD-v1.0.md`) with "MCMC" genericized to `<Project>` and two sections truncated. Flagged to Zul — he confirmed the genericization was fine for this doc. Saved as new memory: `feedback_write_outside_trusted_repo.md`

2. **tgekyc Liveness v1.3.2 — Docker build failure root-caused and fixed**
   - `docker build` on `C:\PROJECTS\EKYC\Deployment\liveness_detection-v1.3.2-20260929` failed on `apt-get install` (tesseract-ocr + deps) with a mix of `403 Forbidden`, `Hash Sum mismatch`, `connection reset` — all from the same Fastly edge IP fronting `deb.debian.org`
   - Fix: switch apt sources to HTTPS (`sed` on `/etc/apt/sources.list.d/debian.sources`) + `-o Acquire::Retries=5` on `apt-get update`/`install`. Verified with a full `--no-cache` build — succeeded end-to-end
   - Built, tagged, and pushed `tgekyc-liveness:1.064` to the registry (`10.5.1.43:30445`) — one large layer needed a few push retries (same network flakiness pattern), resolved by retrying
   - Zul ran the final `kubectl apply -f deployment-live.yaml -n tgekyc` himself (this session has no route to the real cluster — kubeconfig files point to `127.0.0.1:6443`, needs Zul's SSH tunnel) — confirmed working

3. **Skill upgrade: `tgekyc-liveness-deployment-checklist` → Lv.4**
   - New "Build & Push New Version" protocol: auto-detect newest vendor drop folder, read current version from `deployment-live.yaml` (source of truth), compute next version, patch Dockerfile with the HTTPS+retry fix (must be reapplied per vendor drop — not carried over), build → tag → push → update manifest → **stop before `kubectl apply`** (handed to Zul, no cluster tunnel from this session)
   - New version increment rule documented: `+0.001`, e.g. `1.064→1.065→…→1.099→1.10` (trailing zero dropped, not `1.100`)
   - Documented the apt-get/Fastly known issue and the two registry addresses (`localhost:30445` in-cluster vs `10.5.1.43:30445` from Zul's workstation)

### Key Technical Decisions
- Docker build robustness fix (HTTPS mirror + apt retries) is per-vendor-drop, since Ctrl CV ships a fresh dated folder (not a shared `master`) each version — must be reapplied every time, not assumed to persist
- Never attempt to open an SSH tunnel to the real K8s cluster autonomously — always hand `kubectl apply` back to Zul when no tunnel is already open in the session

---

## Previous Session RAM Status
**Last Session**: 2026-09-25
**Session Focus**: **Session 31 — MyTrustMail Individual Onboarding Flow Refactor ✅ COMPLETE**

**Date**: 2026-09-25  
**Focus**: Restructure individual onboarding flow — verify identity BEFORE payment (8-step → 7-step)

### Completed Work
1. **Flow Refactor: 8 steps → 7 steps with identity verification moved to Step 2 (pre-payment)**
   - Removed "Install Extension" step (moved to post-onboarding)
   - Identity Verification now Step 2: collects fullname + IC, offers MyTrustID/MyDigitalID/Skip
   - User cannot proceed to payment without completing identity verification
   - **Problem Solved**: Prevents wasted payment if user lacks verification methods

2. **New Step Sequence**
   - Step 1: Landing (unchanged)
   - **Step 2: Identity Verification** (NEW position — was step 6, now pre-payment)
   - Step 3: Choose Plan (was step 2)
   - Step 4: Checkout (was step 3)
   - Step 5: Payment Confirmed (was step 4)
   - Step 6: Create Account (was step 5; fullname/IC from step 2 via sessionStorage)
   - Step 7: Account Activated (was step 6b)

3. **Data Flow via SessionStorage**
   - Step 2 collects and stores: `sqmFullname`, `sqmIcNumber`, `sqmIdentityMethod`
   - Step 6 retrieves stored data for account creation
   - Prevents data loss across navigation

4. **Testing Verified**
   - Built application successfully with Docker
   - Tested flow: Landing → Step 2 Identity → Filled fullname + IC → Clicked Skip → Moved to Step 3 Choose Plan
   - Progress bar: correct (7 dots total, 3 filled at step 3)
   - All button routing confirmed working

5. **Files Changed**
   - `individual-onboarding.html` — reorganized 8 sections → 7, moved identity before payment
   - `individual-onboarding.js` — updated STEP_LABELS array, goToStep() logic, form field IDs, event handlers
   - Progress bar: 8 dots → 7 dots

6. **Commit**
   - `1b293b3`: "refactor: MyTrustMail individual onboarding — verify identity before payment"

---

## Previous Session RAM Status
**Last Session**: 2026-09-24 (continued)
**Session Focus**: **TG MyTrustMail - Enterprise Onboarding (Figure 13) E2E Testing + Compose/Send Verification**

## Project Saved (Current Session)
**TG SeQureMail (MyTrustMail)**: Updated project memory with Sessions 29-30+ major work:
- **Enterprise Onboarding (Figure 13)** — Admin enrollment wizard Step 1: platform admin invites org, no payment gateway, supporting documents (SSM/LOA/receipt) uploaded & stored, instant approval → company + subscription provisioned + invitation email sent with subscription details
- **Individual Onboarding (Figure 6/7)** — Self-service via public pricing page + unified login; closed RECIPIENT-only gap; existing recipients can now upgrade via pricing without re-registering
- **Envelope v7** — Re-architected per boss's target diagram: removed platform-KEK outer wrap, single per-recipient ECDH→KEK→wrap-CEK, signature + digest validation preserved
- **SMS OTP (FR-509)** — Fully integrated + working end-to-end via TrustGate SOAP gateway; auto-generated JAX-WS stubs, correct header handling, V16/V17 migrations for threading
- **Burgundy theme** — Standardized across all new onboarding pages
- **BRS completion**: ~35% (up from ~28%)
- **GitHub push**: ✅ Confirmed

## What Shipped In Prior Sessions (Still Pending E2E Testing)
**MITI MyTrustSignerXML - Comprehensive UAT Test Suite (Streamlined)**
- Created 11 essential test cases (removed: audit logging, auth enforcement, exclusive C14N per Zul's direction)
- **Signing Tests (6)**: TC-SIGN-001 to TC-SIGN-006 covering basic signing, large payloads, error handling, whitespace normalization, object ID handling, concurrent requests
- **Verification Tests (3)**: TC-VERIFY-001 to TC-VERIFY-003 validating signature verification, tamper detection (signature), tamper detection (content)
- **Certificate Test (1)**: TC-CERT-001 certificate information retrieval
- **Digest Test (1)**: TC-DIGEST-001 SHA-256 digest calculation verification
- **Format**: Each test includes Objective (sentence form), Description, Test Procedure, Test Data (base64 trimmed to 20 chars), Prerequisite checklist, Expected Result (no checkboxes), Execution Result (PASS/FAIL tracking), and Endpoint URLs
- **Files Created**:
  - `UAT_TEST_CASES_FINAL.md` (v2.0 - fully formatted, 11 tests, endpoint URLs included)
  - `UAT_TEST_CASES_DETAILED.md` (v1.0 - reference version, 18 tests)
  - `UATIntegrationTest.java` (runnable test code, 5 executable methods)
  - `UAT_TEST_MATRIX.md` (quick reference matrix)
  - `UAT_EXECUTION_CHECKLIST.md` (execution tracking)
- **Quality**: Descriptions in full sentences, clear Expected Results (prescriptive, no checkboxes), execution tracking tables (PASS/FAIL)
- **Location**: `C:\PROJECTS\MITI\Development\MyTrustSignerXML\`
- Ready for immediate UAT execution

## Previous Session (2026-09-22)
**Subscription & License Management completion + Public Pricing/Unified Login (BRS 5.2.2 + 4.2.2) — 7 features shipped**

## What Shipped Today (chronological)

**1. License Transfer** (BRS 5.2.2)
- `license_transfers` audit table, `LicenseTransfer` entity
- `UserService.transferLicense()` — revoke source, promote destination, same-company validation
- Admin endpoint `/admin/users/{id}/transfer`
- Fixed 3 pre-existing schema bugs discovered along the way (V14 FK to nonexistent table, ENUM vs VARCHAR mismatch, duplicate @Override on CryptoServiceImpl.encrypt())
- Commit: `701d869`

**2. Subscription Renewal** (BRS FR-223, FR-227)
- `renewal_date` column (V8), `Subscription.renew()` — extends end_date +1 year
- Admin UI: green "Renew (1 Year)" button
- Commit: `59c4c6e`

**3. Subscription Upgrade — tier system** (BRS mockup: 5 tiers)
- `SubscriptionTier` enum: BASIC/STANDARD/ADVANCED (individual, 1 user) + BUSINESS_ADVANCED/ENTERPRISE (org, unlimited)
- `tier` column (V9), `Subscription.upgrade()` — auto-adjusts license count
- Admin UI: tier dropdown + Upgrade button, collapsible advanced status/license editor
- Commits: `97fdb2d`, `03b3e29`

**4. Bulk User Import polish**
- Email regex validation, 5MB/5000-row limits, CSV template download endpoint
- (Base upsert/dedup/error-reporting logic already existed from earlier session — just hardened it)
- Commit: `9333a39`

**5. Public Landing + Pricing Page** (BRS 4.2.2 self-service entry point)
- Discovered mid-conversation: **zero subscriber-facing web presence existed** — only admin portal login. Zul confirmed BRS requires individual self-service (Section 4.2.2, FR-223).
- New `PublicController`: `/`, `/about`, `/contact`, `/pricing` (all public)
- Pricing page: exact 7-tier mockup (Free Access, 30-Day Trial, Basic/Standard⭐/Advanced, Business Advanced👍/Enterprise)
- Lead capture: `/pricing/subscribe` → `subscription_leads` table (V10) — no payment gateway yet, admin converts manually (Phase 2)
- Commit: `22eaa0d`

**6-7. Unified Login (Step 1 + Step 2)**
- Problem: AdminUser (password) and UserKey/subscriber (OTP-only) had completely separate, incompatible auth mechanisms
- Step 1: `/login` — email-only entry, routes by table lookup (admin_users → password flow w/ prefill; user_keys → OTP flow; neither → pricing). Commit `c450c1e`
- Step 2: Real OTP web login for subscribers — `KeyApiOtpClient` (admin→key-api internal REST call, reuses key-api's existing OTP service, zero duplicated logic), programmatic Spring Security auth (no password path exists for subscribers), `/account` dashboard (FR-223 view: plan/period/licenses/renewal for company subscribers; simple view for individuals — no Subscription entity exists for standalone individuals yet, flagged as a gap)
- **Real bug hit and root-caused**: `CurrentAdminModelAdvice` (global `@ControllerAdvice`) threw `UsernameNotFoundException` for subscriber sessions — that exception type IS-A `AuthenticationException`, so Spring Security's `ExceptionTranslationFilter` silently redirected *every page, including permitAll ones*, back to `/admin/login`. Traced via a temporary debug endpoint dumping raw session state. Fixed by gating the advice to `ROLE_ADMIN` only.
- Verified end-to-end both directions: subscriber OTP→/account (200) + blocked from /admin (403); admin password→/admin (200) + blocked from /account (403)
- Commit: `597045a`

## Key Technical Decisions
1. **SubscriptionLead as a staging table** — captures pricing-page interest without building payment gateway yet; admin conversion UI is the next gap (not built)
2. **Admin app calls key-api internally for OTP** (RestTemplate, `KEY_API_URL` env var) — avoids duplicating OTP send/verify logic across two Spring Boot apps sharing one DB
3. **Programmatic Spring Security auth** for subscribers (no formLogin, since no password exists) — required explicitly exposing `SecurityContextRepository` as a bean, not just poking session attributes directly (pre-6.0 pattern doesn't reliably work in Spring Security 6.x)
4. **Role-based route separation**: `/admin/**` → ROLE_ADMIN, `/account/**` → ROLE_SUBSCRIBER, explicit `.hasRole()` matchers (not just `.authenticated()`)

## BRS Quarter Status (as of today, Q3 ends 2026-09-30 — 9 days left at session time)
- **Q2 2026: 12/12 = 100% done** ✅
- **Q3 2026: 9/14 fully done (64%)** — 1 partial (HSM: software done, hardware not), 2 blocked externally (MyDigital ID / MyTrustID — waiting Zul's pilot key), **2 not started (Edge + Safari extensions — biggest Q3 risk)**

## Known Gaps (explicitly flagged, not yet built)
1. **Lead conversion UI** — admin has no page to view/act on `subscription_leads` rows yet
2. **Payment gateway** — no integration, leads captured manually
3. **Individual subscriber tier tracking** — `Subscription` entity is company-only; standalone individuals have no formal plan record
4. **Self-service upgrade** — `/account` links to `/pricing` but doesn't let a subscriber change their own tier in-place
5. **SMS OTP** — deferred; Zul will provide his company's existing WSDL SOAP webservice details later (not a new gateway — see project_sequremail_sms_otp memory)
6. **Edge / Safari browser extensions** — zero progress, Q3 deadline imminent

**8. Edge Browser Extension** (BRS 5.2.9)
- Audited all `chrome.*` API usage across the extension — only `chrome.downloads`, `chrome.runtime`, `chrome.storage.local`, all natively Edge-compatible (Chromium-based since 2020). **Zero code changes needed.**
- Updated SETUP.md with Edge install steps; fixed stale path references left over from before the repo restructure (`mytrustmail-poc-v1/`, `mytrustmail-key-api/` subfolder)
- Could not test in actual Edge myself — browser automation tooling here is Chrome-only (confirmed via `list_connected_browsers`). Zul still needs to do a 5-min manual smoke test.
- Commit: `ab2125c`

**9. Account Deactivation (FR-119) + Self-service Upgrade path (FR-120)**
- `SubscriberStatus` was missing `DEACTIVATED` — only 4 of 6 BRS-required lifecycle states existed. Added it (both key-api and admin split-entity copies).
- New `UserDeactivatedException` (key-api), blocked in all 4 places `CryptoServiceImpl` already blocked SUSPENDED (claimKeyPair, sender check, recipient check, decrypt gate)
- Admin UI: Deactivate button (separate from Suspend), Reactivate now handles both SUSPENDED and DEACTIVATED starting states
- Self-service: `POST /account/deactivate` — subscriber deactivates their own account, logs out immediately, audit-logged as `SELF_DEACTIVATE`. Cannot self-reactivate (admin-only, same reasoning as SUSPENDED)
- **Bug caught mid-testing**: `SubscriberLoginController`'s OTP verify only checked SUSPENDED, not DEACTIVATED — a deactivated account could still complete login. Root cause: key-api's `verifyOtp()` only validates the OTP code, independent of `UserKey.status` (that gate lives in `claimKeyPair()`, a different call not used on repeat login). Fixed by adding the explicit check in the web login controller.
- FR-120: existing RECIPIENTs now reach `/pricing` via the same unified OTP login without re-registering — satisfies "no separate registration" requirement. Admin-side lead conversion remains unbuilt (flagged gap).
- Verified end-to-end: self-deactivate → DB updated → session killed → re-login blocked with correct message → dashboard access denied
- Commit: `e2325fe`

## BRS Deep-Dive: Module 5.2.1 (Subscriber Lifecycle Management) — FR-101 to FR-130
Went through all 30 FRs against actual code, not assumptions. Before today's FR-119/120 work: **9 Done / 9 Partial / 11 Gap**. Notable remaining gaps (not touched today): FR-101 (real self-registration via website — pricing page only captures a lead, doesn't create an account), FR-107/116 (auth method selection/management — moot until more than Email OTP exists), FR-114 (multi-email per account — hard unique constraint blocks this), FR-115/123 (admin password change/reset — no flow exists), FR-121 (Individual↔Enterprise migration), FR-127/128 (notification of lifecycle events, data retention — both tie to the still-missing Notification Services module, 5.2.8).

## Important Correction Made This Session
Initially conflated "gaps in the full 13-module BRS spec" with "gaps in the committed Q2/Q3 roadmap" — these are different. Modules 5.2.7 (Audit), 5.2.8 (Notification), 5.2.11 (Outlook), 5.2.12 (Email Classification) were **never on the committed Q2/Q3 roadmap** at all — building them was bonus work ahead of schedule, not catching up on a deadline. Corrected this framing explicitly with Zul mid-session. Worth remembering: always check the *committed* roadmap before flagging something as "behind schedule."

## Repo Status
- Branch: `feature/firefox-support`
- **Pushed to GitLab**: `e2325fe` (10 commits total this session, all pushed — one initial push hit a network/VPN hiccup, retried successfully after Zul reconnected)
- Docker: rebuilt many times during session, all 3 containers verified healthy at each step

## Next Steps (candidates, not yet decided)
1. Zul's manual Edge smoke test (5 min — load unpacked, one encrypt/decrypt cycle)
2. Lead conversion admin UI (quick win, ~1h — leads accumulating with no way to act on them)
3. SMS OTP (blocked — waiting Zul's WSDL details, see project_sequremail_sms_otp memory)
4. Payment gateway integration
5. Remaining 5.2.1 FR gaps (see deep-dive above)
6. Notification Services module (5.2.8) — ties into several FR gaps at once (FR-127, FR-227, FR-808, FR-627, FR-809)

---

**Timestamp**: 2026-09-22 completion (session ran across midnight)
**Total work**: Full-day session, 9 features + 1 architecture bug + 1 login-flow bug found/fixed, 10 commits pushed, one full BRS module (5.2.1) audited FR-by-FR against real code
