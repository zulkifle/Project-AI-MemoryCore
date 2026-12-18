# MTSS GitOps - MTSS pilot + prod to GitLab CI + Nexus + Argo CD
*Move MyTrustSigner Service (MTSS) from hand-applied deployments on the old registry to the Trustgate GitOps flow. The image is built by the CI of the MTSS app repo (trustgate/MTSS), not the shared docker repo.*

## Project Overview
- **Type**: Integration (DevOps / CI-CD)
- **Client**: Internal (Trustgate)
- **Period**: 2026-12-16 - Active
- **Tech Stack**: WildFly 18 + Java 8, prebuilt WARs (pilot 68, prod 44) + GitLab CI (buildkit rootless) + Nexus + trustgate/gitops + Argo CD
- **Completion**: 75% (pilot live on Nexus via the MTSS repo CI; prod not moved yet)
- **Duration**: ~10 hours
- **Due Date**: TBD

## Current Status
- **Last Session**: 2026-12-17 -> 12-18 - pilot LIVE on Nexus (`mtss-pilot:1.71-42fbf129`); VERSION file dropped, tag = `<pipeline no>-<short sha>`; DR replicas commit ready
- **Next Steps** (Zul pushes, Jessy verifies read-only):
  1. gitops: `git push origin 5025ac4:master` (mtss prod 1 replica on DR; DC unchanged, no restart)
  2. MTSS repo: `git push origin b6b4343:master` (pushes `4009597` README, `befa5e1`, `b6b4343` drop VERSION). Triggers a pipeline: pilot redeploys once with the same WARs, tag like `15-<sha>`
  3. Jessy checks pipeline, pod 1/1, Argo Synced + Healthy, 67/68 WARs (needs the 6443 tunnel), then sends Faris the 4-step WAR update procedure in Malay (pull, replace WAR, add + commit, push)
  4. Uncommitted edit in MTSS `docker/README.md` (line "There is no version file to edit." removed) - ask Zul if it is his
  5. Prod (when Zul is ready): `docker/prod` + prod jobs in the MTSS repo (`when: manual`, IMAGE_REPO `mtss`, ARGOCD_APP `mtss`, GITOPS_PATH `apps/mtss/prod`, 5 mount paths), Faris confirms prod WARs
- **Known Issues**:
  - The test CRL server is down (pilot updater now runs in the background; infra to restore it)
  - `mobilePKIpilotEcc256v2.war` fails to deploy (JBWS024109, Metro WS-TX vs JBossWS) - likely pre-existing, ask Faris
  - MTSS repo source is stale vs live WARs (some WARs newer than the code) -> Phase 1 = prebuilt WARs in git
  - MTSS repo holds possible personal data (`Pilot/ekycBatchTest/testdata/kyc-export-1000.zip`, `New folder/mykad failed ekyc.*`) - flagged, not opened (PDPA)
  - `docker/pilot` config carries credentials -> keep MTSS repo access restricted
  - DR needs `docker-registry-secret` in ns `mtss` + `mtss-pilot` and the hostPath dirs (Fakrul)
  - MTSS pod logs print the DB password in plaintext - never quote logs

## Session History (Last 5)

### 2026-12-17 -> 12-18 - Pilot live on Nexus via the MTSS repo CI (session 67)
- **Changes**:
  - Zul pushed all gitops commits with a plain push (meant one): Argo apps `mtss` + `mtss-pilot` created, Synced + Healthy; both rolled once on the same old images (imagePullSecrets added). Lesson: always give sha-scoped pushes and warn when other commits sit on top.
  - Fakrul: `NEXUS_REGISTRY_DR` not available -> build pushes to Nexus DC only (DC replicates to DR).
  - Change of plan (Zul): the build belongs in the MTSS app repo, not trustgate/docker. Docker repo push reverted (`8e87372`, plumbing so WARs on disk survive); old work on local branch `backup/mtss-docker-ci`. `docker\mtss` left as is (MariaDB manifest; old deployment yamls are stale copies).
  - MTSS repo (6.5 GiB): `fabce3f` = `docker/pilot/` (68 WARs) + root `.gitlab-ci.yml` (build job `GIT_STRATEGY: none` + sparse/shallow/blobless fetch of only `docker/pilot` at the commit, 14 s / 16 MB) + `.gitignore` for runtime/personal data. MTSS master protected by Zul.
  - First release 1.70 CrashLoop: `startup.sh` ran the CRL updater in the foreground; `wget` without timeout hung on the down test CRL server -> WildFly never started. Fix `42fbf12` = updater in the background -> **1.71-42fbf129 LIVE** (gitops `387ac89`), pod 1/1, 67/68 WARs.
  - Gitops `5025ac4` (local): `apps/mtss/prod/kustomization.yaml` + `cluster-DR` patch -> mtss prod 1 replica on DR (DC stays 2); pilot already 1.
  - MTSS `4009597` `docker/README.md` release procedure; `befa5e1` + `b6b4343`: no VERSION file, tag = `$CI_PIPELINE_IID-$CI_COMMIT_SHORT_SHA` (Zul kept current history, only stopped manual bumps, then dropped the file).
- **Time Spent**: ~420 min

### 2026-12-16 - Pipeline + gitops adoption prepared (session 65)
- **Changes**:
  - Fakrul's rules: deployment yaml goes to gitops, no SonarQube, image to Nexus. Checked pkiws: compiled WAR travels as a 1-week job artifact only inside one pipeline; its prebuilt WARs are committed in git.
  - docker repo CI for `mtss/prod` + gitops adoption commits (`kubectl diff` clean) + imagePullSecrets prepared locally. (Superseded 2026-12-17: gitops pushed, docker repo approach reverted.)
  - New skill `trustgate-docker-repo-cicd` Lv.1. Zul: never change the pkiws repo.
- **Time Spent**: ~180 min

## Historical Summary
[No history yet -- this section is populated when session count exceeds 5]

## Technical Notes
- **Repositories**: trustgate/MTSS (`C:\PROJECTS\MTSS\Development\MTSS`, master; `docker/pilot` = build context, root `.gitlab-ci.yml`, `docker/README.md`), trustgate/gitops (`C:\PROJECTS\DOCKER GITLAB\gitops`, `apps/mtss/{pilot,prod}`, `argocd-config/base/app-mtss*.yaml`, `cluster-DR` patch), trustgate/docker (`docker\mtss` kept for MariaDB; CI reverted)
- **Pipeline**: build (sparse fetch -> buildkit -> Nexus DC `mtss-pilot:<pipeline no>-<sha>`) -> release (sed gitops image line with digest, wait Argo Synced + Healthy, keep newest 3 tags). Trigger: master + `changes: docker/pilot/**/*`, pilot release automatic
- **Live**: pilot ns `mtss-pilot` on Nexus 1.71-42fbf129 (replicas 1); prod ns `mtss` on the old registry image 1.3 (replicas 2, 5 hostPath mounts)
- **Reference (read only)**: pkiws repo `.gitlab-ci.yml`; gitops `apps/ecourt`, `apps/einvoice`
- **Skill**: `trustgate-docker-repo-cicd` (Lv.2); concepts in `trustgate-gitops-cicd`

---
**Last Updated**: 2026-12-18 | **Position**: #1/10 Active
