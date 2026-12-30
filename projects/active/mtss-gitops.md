# MTSS GitOps - MTSS pilot + prod to GitLab CI + Nexus + Argo CD
*Move MyTrustSigner Service (MTSS) from hand-applied deployments on the old registry to the Trustgate GitOps flow. The image is built by the CI of the MTSS app repo (trustgate/MTSS), not the shared docker repo.*

## Project Overview
- **Type**: Integration (DevOps / CI-CD)
- **Client**: Internal (Trustgate)
- **Period**: 2026-12-16 - Active
- **Tech Stack**: WildFly 18 + Java 8, prebuilt WARs (pilot 68, prod 44) + GitLab CI (buildkit rootless) + Nexus + trustgate/gitops + Argo CD; base image `mtss-base` (OS packages) + thin pilot image (COPY only)
- **Completion**: 80% (pilot live on Nexus via the MTSS repo CI, Faris releases WARs himself, mtss-base speeds up builds; prod not moved yet)
- **Duration**: ~13 hours
- **Due Date**: TBD

## Current Status
- **Last Session**: 2026-12-28 -> 12-29 - **mtss-base live**: `a46c2f4` pushed by Zul -> pipeline #8 built `mtss-base:e6aa446dbb9a` + pilot `8-a46c2f4a`; Faris then released #9 `9-7145e4bf` and #10 `10-6d326b69` (Generic_ekycApi_V4.war) on the new base. Pilot now `mtss-pilot:10-6d326b69`. Gitops `5025ac4` (DR prod 1 replica) on origin.
- **Next Steps**:
  1. Zul: check the `build:mtss:pilot` duration in pipeline #10 (expected ~1 min vs ~3 min before) -> record the real number
  2. Jessy (optional, needs the 6443 tunnel): pod 1/1, Argo Synced + Healthy, WAR count on `10-6d326b69`
  3. Zul's MTSS clone is behind 3 -> `git pull --ff-only` before any edit
  4. Prod (when Zul is ready): `docker/prod` FROM the same `mtss-base` + prod jobs in the MTSS repo (`when: manual`, IMAGE_REPO `mtss`, ARGOCD_APP `mtss`, GITOPS_PATH `apps/mtss/prod`, 5 mount paths), Faris confirms prod WARs. A base change then hits pilot and prod -> always via pilot first
  5. Jumio ICD v1.2 done 2026-12-30 (separate v1.2 files, v1.1 restored to the issued originals): Zul checks in Word, encrypts the ATX copy before sending
- **Known Issues**:
  - The test CRL server is down (pilot updater now runs in the background; infra to restore it)
  - `mobilePKIpilotEcc256v2.war` fails to deploy (JBWS024109, Metro WS-TX vs JBossWS) - likely pre-existing, ask Faris
  - MTSS repo source is stale vs live WARs (some WARs newer than the code) -> Phase 1 = prebuilt WARs in git
  - MTSS repo holds possible personal data (`Pilot/ekycBatchTest/testdata/kyc-export-1000.zip`, `New folder/mykad failed ekyc.*`) - flagged, not opened (PDPA)
  - `docker/pilot` config carries credentials -> keep MTSS repo access restricted
  - DR needs `docker-registry-secret` in ns `mtss` + `mtss-pilot` and the hostPath dirs (Fakrul)
  - MTSS pod logs print the DB password in plaintext - never quote logs

## Session History (Last 5)

### 2026-12-18 -> 12-29 - Faris releases himself; mtss-base image makes WAR builds fast (session 67 continued)
- **Changes**:
  - Zul pushed MTSS `b6b4343` (no VERSION, pilot `6-b6b4343a`) and gitops `5025ac4` (via merge `cd4d768`; DC/DR kustomize verified). Faris released `7-6021e040` himself with the README procedure.
  - Pasted build failure `failed to unmount ... device or resource busy` = transient buildkit runner issue -> Retry (now a README row).
  - Jumio proxy ICD (docx, ATX docx, md): `userId` description -> "Applicant's MyKad number, e.g. 900101-14-5678.", example updated; still v1.1.
  - Zul: builds slow, same packages downloaded every time. Confirmed from the pipeline #7 log: `yum update` + tzdata 77.6 s, java 19.9 s, cronie/wget/vim 18 s, push 25 s (job 2:59); COPY ran before yum, so every WAR change re-ran all yum layers; fresh runner pod = no layer cache. Option A chosen over a Nexus yum/Docker Hub proxy (option C, needs DevOps, saves only download time).
  - `a46c2f4`: `docker/base/Dockerfile` (WildFly 18 + vault.centos.org repos + yum + java 8 + cron line), `docker/pilot/Dockerfile` = `ARG BASE_IMAGE` / `FROM ${BASE_IMAGE}` + COPY only; CI job `build:mtss:base` (only on `docker/base/**` changes), tag = git tree id of `docker/base` (`rev-parse --short=12 HEAD:docker/base`, no bumping), buildkitd.toml `http/insecure` for the http Nexus pull, `--opt build-arg:BASE_IMAGE`, pilot `needs` base `optional: true, artifacts: false`; README section. Local proof: old vs new pilot image identical (267 rpm, 3128 `/opt` md5+modes, crontab, env, CMD), 3.04 GB -> 2.59 GB.
  - Zul pushed it: pipeline #8 built `mtss-base:e6aa446dbb9a` and released `8-a46c2f4a` (proves the buildkit http pull); Faris #9 + #10 released within a minute of his commits on the same base.
  - Explained: base is pushed only when `docker/base` changes; keep-3 cleanup never touches `mtss-base`; adding a JDK = edit `docker/base/Dockerfile`, local `docker build` test, push -> new base tag + pilot rebuild; WildFly follows `JAVA_HOME`, not just an installed JDK; revert brings back the old tag without a rebuild.
- **Time Spent**: ~180 min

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
- **Pipeline**: `build:mtss:base` (only when `docker/base/**` changes; tag = git tree id of `docker/base`, now `e6aa446dbb9a`) -> `build:mtss:pilot` (sparse fetch of `docker/pilot` + `docker/base` -> buildkit FROM `mtss-base:<tree id>` -> Nexus DC `mtss-pilot:<pipeline no>-<sha>`) -> release (sed gitops image line with digest, wait Argo Synced + Healthy, keep newest 3 `mtss-pilot` tags). Trigger: master + `changes: docker/pilot/**/*` or `docker/base/**/*`, pilot release automatic
- **Live**: pilot ns `mtss-pilot` on Nexus `10-6d326b69` (replicas 1, 2026-12-29); prod ns `mtss` on the old registry image 1.3 (replicas 2 DC / 1 DR, 5 hostPath mounts)
- **Reference (read only)**: pkiws repo `.gitlab-ci.yml`; gitops `apps/ecourt`, `apps/einvoice`
- **Skill**: `trustgate-docker-repo-cicd` (Lv.3); concepts in `trustgate-gitops-cicd`

---
**Last Updated**: 2026-12-29 | **Position**: #1/10 Active
