# trueidentity-proxy - TrueIdentity (TrueStack) eKYC proxy
*Spring Boot proxy between lenders on the TrueStack e-lending platform and TrueIdentity eKYC, pushing approved eKYC images to MTSS - the jumio-proxy pattern for a second eKYC vendor*

## Project Overview
- **Type**: Web Service / Proxy API (Spring Boot)
- **Client**: TrueStack x MSCTG (Multi Lender - DS e-lending); first lender not named yet
- **Period**: 2026-12-10 - Active
- **Tech Stack**: Java 17 + Spring Boot 3.3.5 + RestTemplate + JAX-WS (MTSS SOAP) + Maven + Docker + Kubernetes (GitOps / Argo CD)
- **Completion**: 75% (pilot live on DC and tested end-to-end 2026-12-18; DR + prod pending)
- **Last Accessed**: 2026-12-17
- **Duration**: ~5 hours
- **Due Date**: TBD

## Project Context
- TrueStack sells a lending system (TrueKredit OS) to many small lenders; it is not a lender itself.
- Each lender runs its own MTSA agent (one per project) and signs after eKYC passes; MTSS checks it already holds the MyKad eKYC images.
- The proxy holds the TrueIdentity key, creates the session for the lender, receives the signed webhook, pushes approved images to MTSS (same `checkEKYCresultJumio` service as Jumio, per-lender MTSS profile), then forwards the raw webhook to the lender (like Jumio).
- Sessions are logged in the shared table `ekyc.ekyc_proxy` with `provider = TRUEIDENTITY` (see [[jumio-proxy-integration-v2]]).

## Flow Summary
1. Lender: `POST /trueidentityproxy[_pilot]/{lenderId}/api/v1/trueidentity/session` (X-Api-Key, fullName, idNumber 12 digits, refs, optional callbackUrl/redirectUrl) -> proxy calls TrueIdentity `POST /api/v1/kyc/sessions` with metadata (lenderId, callbackUrl, refs; no personal data) -> returns transactionId + onboardingUrl.
2. User completes eKYC on TrueIdentity.
3. TrueIdentity webhook -> `.../{lenderId}/api/v1/trueidentity/callback`: HMAC check (`X-TrueStack-Signature`, `whsec_`, 300 s), de-dup (48 h, in memory), answer 200 at once, background worker.
4. `kyc.session.completed` + approved: GET session + front/back/face images -> compress -> MTSS SOAP. Then postback raw webhook to metadata.callbackUrl or the lender's client-callback-url (3 attempts).
5. Manual retry: `POST .../sessions/{transactionId}/reprocess`.

## Current Status
- **Last Session**: 2026-12-12 - 1.00 coded (60 tests green), pushed to GitLab `trustgate/trueidentity-proxy` (master `3bb89a6`), gitops manifests committed locally (`b9d1b32`, not pushed)
- **GitLab**: master is default + protected, `main` deleted. `GITOPS_TOKEN` (group) and `ARGOCD_AUTH_TOKEN` (instance level, Admin area; does not show in a project's inherited list) are both available.
- **Next Steps**:
  1. Zul fills `docker\trueidentity-proxy\pilot\secret.yaml` (ti_test_, whsec_, Trustgate api-keys, db-* copied from Jumio pilot, one test lender + pilot MTSS profile), creates namespace `trueidentityproxy-pilot`, applies the Secret, copies `docker-registry-secret` (certutil commands given), adds nginx (`pilot\nginx\nginx-trueidentityproxy.conf`, upstream NodePort 30245 pilot / 30246 prod (changed 2026-12-18)).
  2. Zul says "go" -> manifests already on origin (`d8bb9fd`, pushed 2026-12-17); Jessy adds `app-trueidentityproxy-pilot.yaml` to `argocd-config/base/kustomization.yaml` (+ cluster-DR replicas 0 patch if Zul wants pilot DC-only), commit, Zul pushes, then retries `release:trueidentityproxy-pilot`.
  3. Real pilot test (test key limit 20 sessions/day): create session, complete eKYC, check MTSS push, postback, ekyc_proxy row.
  4. Prod: ti_live_ key + prod whsec_, prod Secret, add `app-trueidentityproxy.yaml`, manual build.
- **Open (Zul / business)**: who pays TrueIdentity credits (ask Encik Fadzil); first lender id, postback URL, MTSS credentials; MTSS team to confirm `checkEKYCresultJumio` accepts TrueIdentity images.
- **Known Issues**: none in code. The first pilot pipeline's release job failed as expected (master was not protected yet, gitops not ready).

## Session History (Last 5)

### 2026-12-17
- Project resumed from position #4
- Later the same day: gitops commit is now `d8bb9fd` and is ALREADY PUSHED (Zul pushed all gitops commits with the mtss ones, ~14:26); not in kustomization yet -> no Argo app. Zul done + verified read-only on KVM7DC: ns `trueidentityproxy-pilot`, Secret `trueidentityproxy-config` (7 keys), `docker-registry-secret`. Only placeholder left in the local secret: lender `client-callback-url` (postback will fail until set; not blocking a first test). Still Zul: nginx upstream + location (NodePort 30243), TrueStack webhook URL, then "go".
- Zul chose option A (test in DC first, sync to DR only after the DC test passes). gitops local commit `8ab430f` -> rebased to `30531c8` after a push reject (3 tgnra CI releases landed; no overlap): base kustomization + `app-trueidentityproxy-pilot.yaml`; cluster-DR patch Deployment replicas 0 (eleave style); new `apps/trueidentityproxy/pilot/kustomization.yaml` (needed for the DR patch; release job's sed only touches `image:` lines). Verified with `kubectl kustomize`: DC output = raw deployment (replicas 1), DR = replicas 0, both overlays build. NOT pushed. Later for DR: Secret + registry secret in DR ns, then remove the DR patch.
- Zul pushed `30531c8`. Argo app created; pod ErrImagePull on the placeholder `0.00-initial` (expected: the 12-12 release never wrote a real tag). Zul retried `release:trueidentityproxy-pilot` -> pod **Running** on DC (2026-12-17). Lesson: for a new app, register the Argo app before the first pipeline, or the first deploy sits on the placeholder until a release runs.
- Next: nginx (30245) -> TrueStack webhook URL -> external actuator/health -> real session test (MTSS push + ekyc_proxy row + postback).

### 2026-12-18 - Pilot test: Service never created (NodePort clash)
- Zul added nginx; external `actuator/health` gave the nginx "currently unavailable" page. `kubectl get pods,svc,endpoints` showed the pod only: NodePort 30243 is held by `jumioproxy` in ns `jumioproxy-test` (126 d), so Argo could not create the Service. 30242 (prod) was used by the old `jumioproxy-pilot-v2`.
- Zul set nginx upstreams to 30245 (pilot) / 30246 (prod). gitops commit `3db7b32` on branch `fix/trueidentityproxy-nodeport` (worktree in the session scratchpad, based on origin/master, NOT pushed) so the unpushed MTSS commit `5025ac4` on local master does not go with it. Zul's own uncommitted edit (pilot+prod both 30245) stashed as `stash@{0}` in the gitops repo.
- Zul pushed `3db7b32` (`8280f28..3db7b32`): Service `8080:30245/TCP` + endpoints OK, external `actuator/health` = UP. Worktree + branch removed. Local gitops master still holds the unpushed MTSS `5025ac4` (ahead 1, behind 6) + `stash@{0}`.
- FIRST REAL TEST (session `7dc5738c-e455-4ab5-8e88-69a7957a7322`, Zul's own MyKad): 401 without key OK; session created; webhooks started/processing/completed+approved received (signature OK); images front/back/selfie 22/16/4 KB; **MTSS push FAILED `GU102 Invalid Credential`**. Cause (compared to jumio pilot Secret without printing values): adacash `mtss.endpoint-url` pointed to PROD `/MyTrustSignerService/...` instead of `/MyTrustSignerServicePilot/...`; username/password/project-key identical to jumio pilot. Also `project-name` looked like the template `lender-a` (only used for the `ekyc_proxy.ProjectName` column, which MTSS reads) -> remove so it defaults to `adacash`. Fix sent to Zul: edit Secret, apply, POST reprocess, check/UPDATE ProjectName of that row. Postback: no URL configured (expected).
- Zul fixed the endpoint (now `MyTrustSignerServicePilot`) but put the proxy's OWN webhook URL into adacash `client-callback-url` (postback would hit itself, no signature -> rejected, 3 retries, log noise) and `project-name: lender-a` was still there. Told Zul: set `client-callback-url` back to a `change-me` URL (code treats it as none) until adacash gives its postback URL, delete `project-name`, apply, then reprocess. Webhook URL belongs in the TrueStack dashboard (optional: the proxy already sends a per-session webhook_url).
- **PILOT WORKS END-TO-END (2026-12-18)**: Secret fixed (callback back to change-me, project-name removed), applied; `POST .../sessions/7dc5738c.../reprocess` -> `{"success":true,"message":"MTSS stored the eKYC result", 22342/16516/4061 bytes}` (Zul ran it twice -> MTSS got the same data twice; ask MTSS team whether a push makes a new record). Zul confused reprocess with the eKYC page: the page is the `onboardingUrl` from create session.
- Open: row `ekyc_proxy` of session 7dc5738c may hold ProjectName `lender-a` (created before the fix) -> check/UPDATE to `adacash`; a second clean test (new session, no reprocess) to see the automatic MTSS push; rotate the adacash pilot key; adacash postback URL; DR sync; prod.
- Postman: `docker\trueidentity-proxy\app\TRUEIDENTITY-PROXY.postman_collection.json` rewritten for TrueIdentity (was a renamed Jumio copy with Jumio keys/tokens): Pilot 1. health / 2. session (test script saves transactionId + shows onboardingUrl) / 3. no-key 401 / 4. reprocess; Prod folder; collection vars env_url, lender_id=adacash, api_key_pilot/prod (Current value only). Git-ignored.
- ICD: `docker\trueidentity-proxy\Trustgate_TrueIdentity_Proxy_ICD_v1.0.docx` (7 pages, 18 Dec 2026, Issued), built on the Jumio ICD v1.1 package (same styles/header/footer) by a script in the session scratchpad; new sequence figure (Pillow). Sections: 1 Overview, 2 Flow (8 steps), 3 Environments/Endpoints + 3.1 X-Api-Key, 3.2 create session (fullName/idNumber required; userId/email/mobileNo optional by default), 3.3 redirect, 3.4 postback (raw webhook every status update; event table; idempotent), 3.5 reprocess, 3.6 errors 400/401/404/409/429/502/503, 4 client info (company, postback URL, applicant details, technical contact), 5 provided by Trustgate (TrueIdentity account is Trustgate's). Checked in real Word (COM -> PDF). Git-ignored.
- 1.01 (app commit 8eab96e, local, Zul to push): userId/email/mobileNo REQUIRED by default, same rule as jumio-proxy 1.13 (`require-user-details` true or not set = required, 400 if missing/blank; false = optional). 60 tests pass. Pilot secret.yaml adacash flag set to true (needs kubectl apply + pod restart). ICD, spec and Postman bodies updated to match.
- 1.01 pushed 2026-12-18 (8eab96e); Zul ran release + applied secret, pod Running, health UP.
- ICD: reprocess removed (internal only, same as Jumio); errors now section 3.5, no 409; 7 pages.
- 1.02 (cb6fe00, local, not pushed): lenderId -> projectId everywhere (metadata key sent to TrueIdentity + seen by client in postback, path var, logs) to match jumio-proxy; legacy metadata.lenderId still read as fallback for sessions created before 1.02. 61 tests pass. Postman var lender_id -> project_id; nginx comments + spec updated; ICD postback example uses projectId. gitops deployment.yaml comment still says <lenderId> (cosmetic, left alone).
- 1.02 pushed by Zul, deployed (image 1.02-cb6fe00c). 1.03 (local commit): request field idNumber REMOVED, userId = MyKad (12 digits, always required, -> TrueIdentity document_number + ekyc_proxy.user_id); require-user-details covers email+mobileNo only. 61 tests pass; spec/yml/secret comment/Postman/ICD updated.
- Test runs from `C:\Users\opera\ti-test` (cmd). Lender id on pilot = `adacash`. The adacash pilot X-Api-Key was pasted in chat twice -> rotate after the test.
- State check: app repo master `3bb89a6` = origin (clean). Pilot `secret.yaml` still the 12-10 template (placeholders, git-ignored) -> Zul has not filled/applied it yet. gitops local master ahead 3 (`33cbbbd`, `ad70bd3`, `eebbc7a`) and behind 16 (pkiauth, mytrustbiz, mytrustid, msctgra; no overlap with our files) -> rebase needed before any push. Docker repo master was reset to origin; the MTSS commit `37afffa` now lives only on local branch `backup/mtss-prod-37afffa`.

### 2026-12-10 -> 12-12 - Design, build 1.00, GitLab + gitops prep
- **Changes**: Brainstormed with Zul (proxy creates sessions; one TrueIdentity account per environment; lender in path; state in TrueIdentity metadata so it survives restarts; raw webhook postback like Jumio; MyKad only; IC not compared, stored only). Spec `docs/specs/2026-12-10-trueidentity-proxy-design.md` (`4878c7c`). Built 1.00 (`3bb89a6`): copied from jumio-proxy (API-key filter, project config, MTSS stubs, image compression, session log, CI, Dockerfile); new TrueIdentity REST client, webhook signature + de-dup, async MTSS + postback with real retries, error mapping (402 -> 503, 429 + Retry-After, 401/403 -> 502). CI release refuses an empty version/digest. 60 tests, local jar smoke test OK. Pushed to GitLab. gitops pilot/prod Deployment+Service+Argo apps (`b9d1b32`, local), Secret template + nginx conf in the docker folder.
- **Found in jumio-proxy**: `CALLBACK_RETRY_*` env vars are never read (postback tried once) - offered fix.
- **Time Spent**: ~5 hours

## Historical Summary
[No history yet]

## Technical Notes
- **Repository**: http://gitlab.msctrustgate.com/trustgate/trueidentity-proxy.git (local `C:\PROJECTS\DOCKER GITLAB\docker\trueidentity-proxy\app\trueidentity-proxy`)
- **Package**: `my.com.msctrustgate.trueidentity.proxy`, context path `/trueidentity-proxy`, VERSION 1.00
- **GitOps**: `apps/trueidentityproxy/{pilot,prod}`, Argo apps `trueidentityproxy-pilot` / `trueidentityproxy`, images `trueidentityproxy-pilot` / `trueidentityproxy`, NodePorts 30245 / 30246 (30243 taken by jumioproxy-test, 30242 by old jumioproxy-pilot-v2)
- **Secret** `trueidentityproxy-config` keys: application.yml (lenders), api-keys, truestack-api-key, truestack-webhook-secret, db-url, db-username, db-password
- **TrueIdentity API**: base `https://api.truestack.my`, Bearer `ti_test_`/`ti_live_`; sessions, GET session, documents (front_document/back_document/face_image); webhook at-least-once, must answer 2xx in 10 s; a session can only be read by the account that created it.
- **Tests**: MockRestServiceServer + full Spring context MockMvc; integration tests use a random session id per test (de-dup memory is shared in the context) and `verify(..., timeout(5000))` for the background worker.

---
**Last Updated**: 2026-12-17 | **Position**: #1/10 Active
