# jumio-proxy-integration - Adacash–Trustgate Jumio Proxy Service
*Spring Boot proxy layer between Adacash and Jumio for eKYC integration*

## Project Overview
- **Type**: Web Service / Proxy API (Spring Boot)
- **Client**: Adacash Sdn Bhd
- **Period**: 2026-04-16 - Active
- **Tech Stack**: Java 17 + Spring Boot 3.0.9 + OpenFeign + Maven + Docker + Kubernetes
- **Completion**: 100% (maintenance)
- **Status**: Active (reactivated 2026-11-26) — previously archived 2026-08-26
- **Last Accessed**: 2026-12-09
- **Duration**: ~38.5 hours
- **Due Date**: TBD

## Project Context
- **Client**: Adacash Sdn Bhd
- **Our Company**: Trustgate Sdn Bhd
- **Integration**: Trustgate acts as proxy between Adacash and Jumio eKYC API

## Flow Summary
1. Adacash routes eKYC requests through Trustgate proxy
2. Proxy returns Jumio landing page URL to user
3. User completes eKYC on Jumio side
4. Jumio sends callback to Trustgate callback URL
5. On `PROCESSED` status: retrieve workflow, download images as Base64, call MTSS SOAP, forward to Adacash
6. On non-`PROCESSED` status (e.g. `SESSION_EXPIRED`): skip MTSS, forward to Adacash directly

## Current Status
- **Last Session**: 2026-12-09 - 1.16 (shared eKYC session table `ekyc.ekyc_proxy`) live on pilot AND prod, session log ON in both; Zul confirmed prod rows in the DB
- **Pilot**: `jumioproxy-pilot:1.16-80c038b8` (gitops `ebf7d52`) via GitLab CI (on every push to master) -> gitops `apps/jumioproxy/pilot` -> Argo `jumioproxy-pilot`; `JUMIO_PROXY_API_KEY_MODE=log-only`. Whether Zul applied the new finwau pilot key (`pilot/secret.yaml`, 2026-12-03) is not confirmed
- **Prod**: `jumioproxy:1.16-80c038b8@sha256:fdb7f507...` since 2026-12-09 (gitops release `6d15fec`, session log ON `a68128c`; was 1.15-a8b2f1cb) (Nexus 30453, digest-pinned) via MANUAL CI job `build:jumioproxy` -> `release:jumioproxy` -> gitops `apps/jumioproxy/prod` -> Argo `jumioproxy` (Synced/Healthy 2026-12-07). Config = Secret `jumioproxy-config` (adacash + finwau NEW Jumio account + atx, all `require-user-details: false`, per-project api-keys; global key = Trustgate only). `log-only`. Session log ON since 2026-12-09: Secret keys `db-url`/`db-username`/`db-password` -> `mysqlrouter.mysqlrouter:6446/ekyc` (MySQL Router RW), table `ekyc.ekyc_proxy`, provider JUMIO. Verified live: adacash callbacks -> MTSS -> postback OK, finwau (new account) callback + retrieval + session OK, 0 ERROR
- **Next Steps**: pilot: count check then DROP old `jumio_session` in the MTSS DB; offered (waiting for Zul): make the CI release job fail when the digest is empty (gitops `03a5ef7` committed `...1.16-80c038b8@` with no digest, fixed 10 min later by `6d15fec`); ATX test session on prod -> check logs; after session traffic, count `X-Api-Key` WARNs per project (prod + pilot) -> tell clients to send keys -> `enforce` in both gitops deployments; send ATX ICD (password-protected) + finwau key; after stable: delete old ConfigMap `jumioproxy-config` in ns `jumioproxy`, stale manual files in `docker/jumio-proxy/production` (deployment-prod.yaml with plaintext keys, jars, Dockerfile) and `docker/jumio-proxy/pilot` (deployment/configmap/jar/Dockerfile) + leftover pilot ConfigMap; optional: rename CI `resource_group` to README-ci's `production-$IMAGE_REPO`; confirm with MTSS that EnrolAndSignPDF works straight after PROCESSED; flip atx `require-user-details: true` once sessions show all 3 fields
- **Known Issues**: S3 (unauthenticated callback) + S5 (payload logged at INFO) still open; `pilot/secret.yaml` is tracked in the docker repo, so never `git add -A` there (prod `secret.yaml` + live backups are in `.git/info/exclude`); credentials in git history not rotated

## Session History (Last 5)

### 2026-12-08 -> 12-09 - 1.16 shared eKYC session table, pilot + prod rollout
- **Changes**:
  - Reviewed the `.gitlab-ci.yml` (pilot + prod share one file; prod = manual build -> auto release). Moved KASTAM `custom` into `gitops/apps/custom/{pilot,prod}`.
  - Prod 1.15 X-Api-Key log-only check per tenant: adacash + finwau send correct keys, atx Postman key fixed. Enforce still NOT done.
  - 1.16 (app commit `80c038b`): session log moved to ONE shared table `ekyc.ekyc_proxy` in DB `ekyc` (not the MTSS DB) for every external eKYC provider: new `provider` column (JUMIO / TRUEIDENTITY), `workflow_id` -> `transaction_id`, `account_id` -> `provider_account_id`. Table name chosen by Zul. 21 tests pass.
  - Pilot: Secret db-url -> DB ekyc, rows verified by Zul, old `jumio_session` rows copied across; release `ebf7d52`.
  - Prod (2026-12-09, in order): Zul applied `production/secret.yaml` with db-* keys (sizes checked via `describe`, values never printed) -> manual `build:jumioproxy` -> release `6d15fec` 1.16 Synced/Healthy -> Jessy pushed gitops `a68128c` (SESSION_LOG_ENABLED true + 3 secretKeyRef envs) -> Argo rolled the pod in ~3 min, log `Session log enabled (table ekyc_proxy)`, Hikari pool started, 0 `Session not saved`, 0 WARN/ERROR; Zul confirmed rows in `ekyc.ekyc_proxy`.
  - Found: release commit `03a5ef7` has an image ref with an EMPTY digest (`...:1.16-80c038b8@`); `6d15fec` fixed it 10 min later (probably a re-run). Live pod never ran the broken ref. Release job should fail on an empty digest.
  - kubectl: `kubeconfig_KVM7DC` reaches the cluster directly now (no SSH tunnel); adding `--server=https://127.0.0.1:16443` without a tunnel gives "actively refused".
- **Time Spent**: ~3 hours

### 2026-12-07 - Production on GitOps + Secret, 1.03 -> 1.15; pilot moved under apps/
- **Changes**:
  - Fakrul's convention (since 2026-11-26): gitops apps live in `apps/<app>/<env>/` (README still says `<app>/<env>`). Pilot moved `jumioproxy/pilot` -> `apps/jumioproxy/pilot` (git mv + Argo app path + CI `GITOPS_PATH`); no pod restart, as expected (same manifests). Pilot CI release on the new path passed (`1e891b7`, 1.15-a8b2f1cb).
  - New gitops `apps/jumioproxy/prod/deployment.yaml` (same names/labels/NodePort 30240 so Argo adopts the live objects; Secret mount, keys via secretKeyRef, Reloader annotation, imagePullSecrets, log-only, session log off) + `argocd-config/base/app-jumioproxy.yaml` (AppProject + Application `jumioproxy`, automated selfHeal) + kustomization line.
  - CI (`a8b2f1c`): `build:jumioproxy` (manual, allow_failure) + `release:jumioproxy` via `extends` of the pilot jobs; image `jumioproxy`, `GITOPS_PATH apps/jumioproxy/prod`, `ARGOCD_APP jumioproxy`, environment production.
  - `docker/jumio-proxy/production/secret.yaml` built by script from Zul's `configmap.yaml` + the two live keys in `deployment-prod.yaml` (adacash key moved into `projects.adacash.api-keys`, global = Trustgate key, `require-user-details: false` x3); values never printed. Kept out of git with `.git/info/exclude`, along with read-only backups of the live ConfigMap + Deployment (`*-live-backup-20261207.yaml`, holds the OLD finwau creds for rollback).
  - Rollout, run by Zul: pull secret copied from `jumioproxy-pilot` + Secret applied -> gitops `297af58` (Argo adopts prod on 1.03 + Secret; rolling update, no downtime; traffic verified) -> manual pipeline -> `216fdfd` prod 1.15-a8b2f1cb Synced/Healthy; adacash 6/6 callbacks forwarded, 0 ERROR (2 WARN = normal failed-eKYC skip).
  - Rollback: `git revert` the release commit (back to 1.03 + Secret; image still in old registry 30445). Argo UI rollback is disabled with auto-sync.
  - API keys: prod 1.03 never checked or logged `X-Api-Key`; no session requests yet on 1.15, so no data on who sends keys. Mistake: the first gitops `git add` included the already-moved `jumioproxy` path (fatal pathspec) - git mv had staged it already.
- **Time Spent**: ~2.5 hours

### 2026-12-03 - ATX ICD final, config review, prod status
- **Changes**:
  - ATX ICD (`Trustgate_Jumio_Proxy_ICD_v1.1_ATX.docx`) finalised after Zul's review: kept generic (no status/progress columns), section 4 "Information Required from ATX" as the standard table, section 5 "API URLs and Credentials", Jumio callback row dropped, userId/email/mobileNo shown as required while atx config stays `require-user-details: false`.
  - Reviewed Zul's new edits read-only (values never printed): pilot `secret.yaml` differs from the live Secret only in finwau `api-keys`; prod `configmap.yaml` adds the atx key, a regenerated finwau key, and new finwau Jumio client-id/secret + https client-callback-url.
  - Confirmed prod is not done: 1.03, ConfigMap from 2026-10-26, atx tenant missing, finwau creds in the file differ from live.
- **Time Spent**: ~1 hour

### 2026-11-26 → 2026-12-02 - CI/CD on pilot, 1.11–1.15, X-Api-Key fixed, ICD v1.1 + ATX
- **Changes**:
  - GitOps CI/CD (tgnra pattern) for `trustgate/jumio-proxy` on pilot: push to master → test/review/build → release edits gitops `jumioproxy/pilot` → Argo `jumioproxy-pilot`. Stakater Reloader annotation rolls the pod when the Secret changes.
  - 1.12: session API takes `userId`/`email`/`mobileNo`, saved with each session in table `jumio_session` (MariaDB). 1.13: per-tenant `require-user-details` (not set = required → 400 with `missingFields`).
  - Found S1 for real: `ApiKeyFilter` checked `/api/v1/jumio/**`, so since the multi-tenant change (June) no X-Api-Key was ever checked on pilot or prod. The vendor's original single-tenant code did check it. 1.14 fixed the path + `mode` enforce/log-only; 1.15 made keys per project (`projects.<id>.api-keys`), global `security.api-key.values` = Trustgate's own key for every project, `CHANGE_ME*` never accepted, constant-time compare, log says why ("belongs to project 'x'", invalid, missing) without the key. 18/18 unit tests + 63-case local matrix + 26-case run with the real keys.
  - Keys `<projectId>-jumio-proxy-<32 hex>`, generated by Trustgate (Git Bash `openssl rand -hex 16`; cmd/PowerShell variant in the secret.yaml comment). Pilot and prod keys differ. atx + finwau keys created (prod ones pre-added to `production/configmap.yaml`, uncommitted; prod 1.03 ignores them).
  - Rollout 2026-12-02: gitops `b2a5e67` (log-only) → app master `f4e38cb` → release `6ddf0ff` (Synced/Healthy) → Zul applied `pilot/secret.yaml` (also db-url → in-cluster MariaDB service, same pod) → live test: own key passes silently, other project's/prod/wrong/missing keys logged as WARN.
  - Client questions answered (404s were: atx not live on prod; URL without project segment; `/jumio-proxy` path = nginx landing page). `userReference` on reprocess-images is only logged.
  - ICD v1.1 (docx + md): pilot/prod URLs, X-Api-Key section (issued by Trustgate, per environment, own Project ID only), full session request, redirect, postback/signing, errors; proxy key row removed from "required from client". ATX copy `Trustgate_Jumio_Proxy_ICD_v1.1_ATX.docx` (gitignored): atx URLs, both keys in "5. API URLs and Credentials", generic section 4, user details marked Yes (config stays `false` until `jumio_session` shows ATX sends them), no Jumio callback row (proxy sends callbackUrl per session).
  - Mistake: deleted untracked old local `logs/` in the app repo with a combined `ls && rm -rf` (unrecoverable) — inspect before delete, separate steps.
- **Time Spent**: ~10 hours

### 2026-10-13 - New-client ICD + onboarding security review
- **Changes**: Drafted a client-facing ICD for onboarding a new Jumio proxy tenant. Final deliverable is a short markdown file `C:\PROJECTS\DOCKER GITLAB\docker\jumio-proxy\Jumio-Proxy-ICD-v1.0.md` (Zul asked for simple, ASCII diagram, no Mermaid): overview, 8-step flow, client endpoints, a 6-item "required from client" table with dummy examples (Jumio Client ID, Client Secret, Workflow Key, data center APAC-1, Postback URL, proxy API key — one set each for test + prod), and "provided by Trustgate" (Project ID, Jumio callback URL). Zul's corrections: the proxy API key comes from Jumio's side, not Trustgate; success/error redirect URL removed as unimportant; MTSS credentials stay internal (Zul gets them from the MTSS developer) but MTSS stays in the flow diagram. ICD item → config mapping: Client ID → `jumio.client-id`, Secret → `jumio.client-secret`, Workflow Key → `jumio.workflow-key`, Postback URL → `client-callback-url`, Trustgate callback → `jumio.callback-base-url`, API key → append to `JUMIO_PROXY_API_KEYS` in `production/deployment-prod.yaml`. Code review while drafting surfaced S1–S5 security findings (recorded below, not fixed). An earlier, longer Claude Doc version also exists but is not synced with the short md.
- **Time Spent**: ~1.5 hours

## Historical Summary
Project started 2026-04-16 as Trustgate proxy layer between Adacash and Jumio eKYC API. Key milestones: full callback flow implemented (MTSS SOAP, image download, Adacash forward), image compression added, SESSION_EXPIRED bug fixed. Reactivated 2026-06-04 for multi-tenant support — path-based routing designed and coded. Master restored to clean single-tenant. pilot-v2 deployed to K8s (namespace `jumioproxy-pilot`, NodePort 30242). Per-session callbackUrl feature implemented and tested. pilot v1 migrated to use v2 multi-tenant JAR. Full production deployment package prepared 2026-06-23 (`production/deployment.yaml` + `configmap.yaml` + `nginx-prod.conf`, prod MTSS creds `RockWingEL_prod`/`RockWing`); PROD deployed and Adacash-tested 2026-06-26 (image `localhost:30445/jumioproxy:1.0`, namespace `jumioproxy`, Nginx upstream `jumioproxyProd` port 30240). Per-session callbackUrl feature implemented 2026-06-18 (`SessionCallbackStore`, optional `callbackUrl` in `CreateSessionRequest`, `resolveCallbackUrl()` fallback to ConfigMap) and pilot v1 migrated to the v2 multi-tenant JAR the same day — that same day, diagnosed pilot v1 not forwarding to per-session `callbackUrl` at all, caused by `imagePullPolicy: IfNotPresent` serving a stale cached image; fixed by switching to `imagePullPolicy: Always` and cycling the tag to force a fresh pull. Reactivated again 2026-07-09 after Jumio reported intermittent 401 auth errors — fixed with per-project synchronized token refresh + 401 retry-once logic, preserving multi-tenant architecture. On 2026-07-16 a blank `documentNumber` (failed eKYC) was made to skip the MTSS call with a WARN instead of a misleading ERROR; the 401 fix and this check were redeployed to pilot and prod the same night and Jumio confirmed the 401 issue resolved. On 2026-08-18 a "Bogus input colorspace" compression failure (MTSS 413) was root-caused to Jumio serving PNG-with-alpha images; fixed with `toRgb()` before the JPEG write, added the manual `reprocess-images` recovery endpoint, set up the `jumioproxy-test` pre-prod lane, and re-pushed all 113 stuck records (0 failures). On 2026-08-19 that fix went to real prod and the repo was consolidated to a single `master` (feature branches deleted; force-push blocked by branch protection, so history was reconciled with a `-X ours` merge commit).

## Technical Notes
- **Repository**: `C:\PROJECTS\DOCKER GITLAB\docker\jumio-proxy\app\jumio-proxy\` — this is a separate nested git repo (`trustgate/jumio-proxy.git`), distinct from the outer `docker` repo (`trustgate/docker.git`)
- **Artifact ID**: `adacash-trustgate-jumio-proxy` v0.0.1
- **Git branches (as of 2026-08-19)**: consolidated to just `master` — `feature/multitenant-support` and `feature/per-session-callback-url` deleted (local + remote) after confirming both were fully-contained ancestors of the final fix branch. `master` now contains the multi-tenant architecture, per-session callbackUrl, 401 retry fix, userId/failed-eKYC check, and the alpha-channel compression fix. Note: `master` had branch protection against force-push on GitLab — history was reconciled via a real merge commit (`-X ours`), not a rewrite
- **pilot folder**: `C:\PROJECTS\DOCKER GITLAB\docker\jumio-proxy\pilot\` — only `secret.yaml` (master copy of the live Secret, tracked in git!) and `nginx/` are still used; `deployment.yaml`/`configmap.yaml`/jar/Dockerfile are stale (pilot deploys from gitops) — delete once 1.15 is stable
- **pilot-v2 folder**: `C:\PROJECTS\DOCKER GITLAB\docker\jumio-proxy\pilot-v2\` — NodePort 30242, image `jumioproxy-pilot-v2:1.02`, context `/jumio-proxy`
- **GitOps (2026-12-07)**: `trustgate/gitops` `apps/jumioproxy/pilot` (Argo `jumioproxy-pilot`, auto release on push) and `apps/jumioproxy/prod` (Argo `jumioproxy`, release only via manual `build:jumioproxy`). Only CI edits `image:` lines; env/mounts edited by hand in gitops
- **Prod folder**: `production/` — `secret.yaml` (git-excluded, master copy of the live Secret) + `nginx/`; `deployment-prod.yaml` / `configmap.yaml` / jars / Dockerfile are the old manual deploy (stale since 2026-12-07, kept as rollback reference)
- **Prod image**: `localhost:30453/jumioproxy:<VERSION>-<sha>@sha256:...` (1.15-a8b2f1cb on 2026-12-07, 1.16-80c038b8 on 2026-12-09); old manual images in registry 30445 (`jumioproxy:1.03`)
- **Session log (1.16+)**: shared table `ekyc.ekyc_proxy` (DB `ekyc`, prod via MySQL Router RW `mysqlrouter.mysqlrouter:6446`); env `SESSION_LOG_ENABLED` + `SESSION_LOG_DB_URL/USERNAME/PASSWORD` from Secret keys `db-url`/`db-username`/`db-password`. Order matters: Secret keys first, then the image, then the gitops env (else CreateContainerConfigError or failed inserts). A down DB only costs a 3 s insert timeout + log line "Session not saved to the session log".
- **kubectl (2026-12-09)**: `set KUBECONFIG=C:\PROJECTS\DOCKER GITLAB\docker\kube\kubeconfig_KVM7DC` works directly, no tunnel / `--server` needed
- **Prod namespace**: `jumioproxy` (Secret `jumioproxy-config`, pull secret `docker-registry-secret`; old ConfigMap `jumioproxy-config` still present, unused)
- **Nginx**: Combined location block handles both `/api/v1/` and `/actuator/` via dual rewrite directives
- **Tenant config**: Secret `jumioproxy-config` (`application.yml` + `api-keys`) in both namespaces, applied by hand (Argo does not manage Secrets); Reloader rolls the pod on change
- **API key design (1.15+)**: per project `projects.<id>.api-keys` (comma-separated, valid for that project only) + global `security.api-key.values` / `JUMIO_PROXY_API_KEYS` (Trustgate's own key, every project, never shared). `JUMIO_PROXY_API_KEY_MODE` enforce (default) / log-only. Jumio callback + actuator unchecked. Prod runs 1.15 since 2026-12-07 (log-only).
- **Callback URL (pilot)**: `https://digitalid.msctrustgate.com/jumioproxy_pilot/adacash/api/v1/jumio/callback`
- **Callback URL (pilot-v2)**: `https://digitalid.msctrustgate.com/jumioproxy_pilotv2/adacash/api/v1/jumio/callback`
- **Callback URL (prod)**: `https://digitalid.msctrustgate.com/jumioproxy/adacash/api/v1/jumio/callback`
- **Session endpoint (prod)**: `POST https://digitalid.msctrustgate.com/jumioproxy/adacash/api/v1/jumio/session`
- **Retrieval endpoint (prod)**: `GET https://digitalid.msctrustgate.com/jumioproxy/adacash/api/v1/jumio/accounts/{accountId}/workflow-executions/{workflowId}` — returns raw Jumio JSON with `credentials[].parts[].href` links; no image-download REST endpoint on the proxy itself, `href`s must be called directly against Jumio's retrieval servers with a Bearer token
- **JumioClient.java 401 fix (2026-07-09)**: per-project `synchronized` lock (`tokenLocks` map) on cache-miss token fetch; `executeWithAuthRetry()` wraps `initiateWorkflow`/`getWorkflowExecutionRaw` — on `JumioFeignException` status 401, invalidates that project's cached token and retries once
- **Manual recovery endpoint (2026-08-18)**: `POST /api/v1/{projectId}/jumio/accounts/{accountId}/workflow-executions/{workflowId}/reprocess-images?userReference=` in `JumioCallbackController` — re-downloads FRONT/BACK/liveness(FACE) images, recompresses, re-pushes to MTSS on demand for a specific stuck record; returns `{success, message, frontImageBytes, backImageBytes, selfieImageBytes}`
- **ImageCompressionUtil fix (2026-08-18)**: `toRgb()` flattens alpha channel onto white before the JPEG write — the actual fix for `"Bogus input colorspace"`, since Jumio can serve FRONT/BACK/FACE as PNG-with-alpha despite the proxy always re-encoding to JPEG. `readImagePreferringTwelveMonkeys()` (explicit TwelveMonkeys `imageio-jpeg:3.10.1` reader selection) was added first chasing a CMYK-JPEG theory that turned out wrong for this specific bug, but is kept as a defensive improvement for genuine CMYK JPEG inputs
- **K8s namespaces**: `jumioproxy` (real production) and `jumioproxy-test` (`production-test/` folder — new as of 2026-08-18, mirrors real prod `adacash` Jumio/MTSS credentials, used as a pre-prod test lane before touching real `jumioproxy`)
- **K8s deploy gotcha**: reusing the same image tag across rebuilds means `kubectl apply` sees no Deployment spec diff and never restarts the pod, even with `imagePullPolicy: Always` — always bump the tag or run `kubectl rollout restart deployment/jumioproxy -n <namespace>` after pushing
- **Nginx per-tenant rewrite convention**: `^/jumioproxy[-test]/([^/]+)/api/v1/(.*)$` → `/jumio-proxy/api/v1/$1/$2` — external URLs put the tenant once before `/api/v1/`, Nginx reinserts it into the `{projectId}` path slot

- **Open security findings (2026-10-13, found while drafting the new-client ICD — not fixed, internal only, kept out of the client ICD)**:
  - S1 (FIXED 1.14, pilot 2026-12-02): `ApiKeyFilter.shouldNotFilter` only filters paths starting `/api/v1/jumio/`, but multi-tenant paths are `/api/v1/{projectId}/jumio/...` → session, retrieval and reprocess-images run WITHOUT the `X-Api-Key` check (from code reading; confirm on `jumioproxy-test`). Fix before a second tenant: match `/api/v1/*/jumio/**`, keep callback excluded.
  - S2 (FIXED 1.15): API keys are a global list, not bound to `projectId` — tenant A's key works on tenant B's paths.
  - S3: callback endpoint unauthenticated and raw body forwarded to client unchanged — a forged callback reaches the client postback (MTSS data is safe, re-read from Jumio). Mitigate with Jumio callback IP allow-list in Nginx.
  - S4: Jumio client secret + MTSS password in plain ConfigMap — pilot moved to Secret `jumioproxy-config`; prod moved to the Secret 2026-12-07 (old ConfigMap still to delete).
  - S5: full callback payload logged at INFO (PII).
- **Client ICD (2026-10-13)**: canonical version is the short markdown `C:\PROJECTS\DOCKER GITLAB\docker\jumio-proxy\Jumio-Proxy-ICD-v1.0.md` (what gets sent to the client). Older, longer Claude Doc version (not synced): https://claude.ai/code/artifact/1a70050f-5695-4e83-8caf-5ad2bac152a6. The client supplies its own Jumio account info; MTSS credentials are internal — Zul gets them from the MTSS developer, never from the client or Jumio.

---
**Last Updated**: 2026-12-09 | **Position**: #1/10 Active — pilot + prod 1.16 via GitOps (log-only, session log ON to `ekyc.ekyc_proxy`); drop old pilot table, API-key enforce next
