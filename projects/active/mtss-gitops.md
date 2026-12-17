# MTSS GitOps - MTSS prod to GitLab CI + Nexus + Argo CD
*Move MyTrustSigner Service (MTSS) prod from a hand-applied deployment on the old registry to the Trustgate GitOps flow, keeping its app folder in the docker repo.*

## Project Overview
- **Type**: Integration (DevOps / CI-CD)
- **Client**: Internal (Trustgate)
- **Period**: 2026-12-16 - Active
- **Tech Stack**: WildFly 18 + Java 8, 44 prebuilt WARs (no source repo) + GitLab CI (buildkit) + Nexus + trustgate/gitops + Argo CD
- **Completion**: 70% (all files prepared and committed locally; push + first release on hold)
- **Duration**: ~3 hours
- **Due Date**: TBD

## Current Status
- **Last Session**: 2026-12-16 - pipeline, gitops adoption and skill prepared; Zul said HOLD before pushing
- **Next Steps** (in this order, Zul runs them):
  1. Copy `docker-registry-secret` into namespace `mtss` (README-ci step 2) - no impact on live
  2. gitops: `git push origin 33cbbbd:master` (adopt, kubectl diff was clean -> no restart), wait Synced + Healthy
  3. gitops: `git push origin ad70bd3:master` (imagePullSecrets -> rolling restart, same image 1.2) - low-traffic window
  4. docker repo: `git push origin master` (`37afffa`) -> `build:mtss:prod` runs by itself, release does not
  5. Before pressing play on `release:mtss:prod`: compare WAR md5 of the live pod with git (Zul runs `kubectl exec ... md5sum`, Jessy compares). Release = new image `mtss:1.3-<sha>`, low-traffic window. Rollback = `git revert` the release commit in gitops
- **Known Issues / open questions for Fakrul**:
  - Does `NEXUS_REGISTRY_DR` reach trustgate/docker (group variable?) and is docker repo `master` protected (else `GITOPS_TOKEN` missing)?
  - `argocd-config/base` also runs on DR: mtss there needs the hostPath dirs, or a `cluster-DR` patch (replicas 0)
  - pkiws gitops folder carries a plaintext registry Secret - tell Fakrul (not copied)
  - Rebuilt image is not byte-identical to 1.2 (`yum update` in Dockerfile, TCP-only probe)
  - mtss pilot not done yet

## Session History (Last 5)

### 2026-12-16 - Pipeline + gitops adoption prepared (session 65)
- **Changes**:
  - Fakrul's rules: deployment yaml goes to gitops, app folder stays in the docker repo, no SonarQube, image to Nexus. Checked pkiws: its compiled WAR travels as a 1-week job artifact only inside one pipeline; its prebuilt WARs are committed in git. MTSS has no source, so its 44 WARs (138 MB, no `.bkp`) are committed; Fakrul: "boleh try" (docker repo pack already ~3.7 GiB).
  - docker repo `37afffa` (local): `.gitignore` whitelist for `mtss/prod` (only `deployments/*.war`), root `.gitlab-ci.yml` (`build:mtss:prod` on `changes: mtss/prod/**` -> Nexus DC + DR `mtss:<VERSION>-<sha>`; manual `release:mtss:prod` -> gitops `apps/mtss/prod`, Argo CD wait, mount guard for 5 hostPaths, keep newest 3 tags), `VERSION` 1.3, `.dockerignore`, `deployment-prod.yaml` removed (moved to gitops). Zul flattened the nested `mtss/prod/prod` folder himself.
  - gitops (local, rebased on origin): `33cbbbd` live manifest unchanged + `argocd-config/base/app-mtss.yaml` + kustomization line (kubectl diff exit 0, kustomize DC + DR build); `ad70bd3` imagePullSecrets. Unpushed trueidentityproxy commit moved on top (`eebbc7a`) so mtss commits can be pushed by sha.
  - Verified: `docker build` of the committed tree OK (44 WARs, no `.bkp`, JAVA_OPTS, CRL cron); app not started (prod config).
  - New skill `trustgate-docker-repo-cicd` Lv.1.
  - Zul: do not change anything in the pkiws repo; HOLD the push.
- **Time Spent**: ~180 min

## Historical Summary
[No history yet -- this section is populated when session count exceeds 5]

## Technical Notes
- **Repositories**: trustgate/docker (`C:\PROJECTS\DOCKER GITLAB\docker`, folder `mtss/prod` + root `.gitlab-ci.yml`), trustgate/gitops (`C:\PROJECTS\DOCKER GITLAB\gitops`, `apps/mtss/prod`, `argocd-config/base/app-mtss.yaml`)
- **Live**: namespace `mtss`, Deployment + NodePort Service `mtss`, replicas 2, image on the old registry tag 1.2, 5 hostPath mounts (ekycv4/ekycv2 config, mykad, logs, CLCV2 mykad)
- **Reference (read only)**: pkiws repo `.gitlab-ci.yml` (Nexus DC + DR push, manual prod release); gitops `apps/ecourt`, `apps/einvoice`
- **Skill**: `trustgate-docker-repo-cicd` (Lv.1); concepts in `trustgate-gitops-cicd`

---
**Last Updated**: 2026-12-17 | **Position**: #1/10 Active
