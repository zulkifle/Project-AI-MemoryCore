# trueidentity-proxy - TrueIdentity (TrueStack) eKYC proxy
*Spring Boot proxy between lenders on the TrueStack e-lending platform and TrueIdentity eKYC, pushing approved eKYC images to MTSS - the jumio-proxy pattern for a second eKYC vendor*

## Project Overview
- **Type**: Web Service / Proxy API (Spring Boot)
- **Client**: TrueStack x MSCTG (Multi Lender - DS e-lending); first lender not named yet
- **Period**: 2026-12-10 - Active
- **Tech Stack**: Java 17 + Spring Boot 3.3.5 + RestTemplate + JAX-WS (MTSS SOAP) + Maven + Docker + Kubernetes (GitOps / Argo CD)
- **Completion**: 60% (code + CI + gitops done; pilot rollout pending)
- **Last Accessed**: 2026-12-12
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
  1. Zul fills `docker\trueidentity-proxy\pilot\secret.yaml` (ti_test_, whsec_, Trustgate api-keys, db-* copied from Jumio pilot, one test lender + pilot MTSS profile), creates namespace `trueidentityproxy-pilot`, applies the Secret, copies `docker-registry-secret` (certutil commands given), adds nginx (`pilot\nginx\nginx-trueidentityproxy.conf`, upstream NodePort 30243 pilot / 30242 prod).
  2. Zul says "go" -> Jessy pushes gitops `eebbc7a` (was `b9d1b32`; rebased 2026-12-16, now on top of the mtss commits), adds `app-trueidentityproxy-pilot.yaml` to `argocd-config/base/kustomization.yaml`, Zul retries `release:trueidentityproxy-pilot`.
     - CAUTION: `eebbc7a` sits on the unpushed mtss commits `33cbbbd` + `ad70bd3`; pushing it pushes them too. Finish the mtss hand-over first (projects/active/mtss-gitops.md) or reorder again.
  3. Real pilot test (test key limit 20 sessions/day): create session, complete eKYC, check MTSS push, postback, ekyc_proxy row.
  4. Prod: ti_live_ key + prod whsec_, prod Secret, add `app-trueidentityproxy.yaml`, manual build.
- **Open (Zul / business)**: who pays TrueIdentity credits (ask Encik Fadzil); first lender id, postback URL, MTSS credentials; MTSS team to confirm `checkEKYCresultJumio` accepts TrueIdentity images.
- **Known Issues**: none in code. The first pilot pipeline's release job failed as expected (master was not protected yet, gitops not ready).

## Session History (Last 5)

### 2026-12-10 -> 12-12 - Design, build 1.00, GitLab + gitops prep
- **Changes**: Brainstormed with Zul (proxy creates sessions; one TrueIdentity account per environment; lender in path; state in TrueIdentity metadata so it survives restarts; raw webhook postback like Jumio; MyKad only; IC not compared, stored only). Spec `docs/specs/2026-12-10-trueidentity-proxy-design.md` (`4878c7c`). Built 1.00 (`3bb89a6`): copied from jumio-proxy (API-key filter, project config, MTSS stubs, image compression, session log, CI, Dockerfile); new TrueIdentity REST client, webhook signature + de-dup, async MTSS + postback with real retries, error mapping (402 -> 503, 429 + Retry-After, 401/403 -> 502). CI release refuses an empty version/digest. 60 tests, local jar smoke test OK. Pushed to GitLab. gitops pilot/prod Deployment+Service+Argo apps (`b9d1b32`, local), Secret template + nginx conf in the docker folder.
- **Found in jumio-proxy**: `CALLBACK_RETRY_*` env vars are never read (postback tried once) - offered fix.
- **Time Spent**: ~5 hours

## Historical Summary
[No history yet]

## Technical Notes
- **Repository**: http://gitlab.msctrustgate.com/trustgate/trueidentity-proxy.git (local `C:\PROJECTS\DOCKER GITLAB\docker\trueidentity-proxy\app\trueidentity-proxy`)
- **Package**: `my.com.msctrustgate.trueidentity.proxy`, context path `/trueidentity-proxy`, VERSION 1.00
- **GitOps**: `apps/trueidentityproxy/{pilot,prod}`, Argo apps `trueidentityproxy-pilot` / `trueidentityproxy`, images `trueidentityproxy-pilot` / `trueidentityproxy`, NodePorts 30243 / 30242
- **Secret** `trueidentityproxy-config` keys: application.yml (lenders), api-keys, truestack-api-key, truestack-webhook-secret, db-url, db-username, db-password
- **TrueIdentity API**: base `https://api.truestack.my`, Bearer `ti_test_`/`ti_live_`; sessions, GET session, documents (front_document/back_document/face_image); webhook at-least-once, must answer 2xx in 10 s; a session can only be read by the account that created it.
- **Tests**: MockRestServiceServer + full Spring context MockMvc; integration tests use a random session id per test (de-dup memory is shared in the context) and `verify(..., timeout(5000))` for the background worker.

---
**Last Updated**: 2026-12-12 | **Position**: #1/10 Active
