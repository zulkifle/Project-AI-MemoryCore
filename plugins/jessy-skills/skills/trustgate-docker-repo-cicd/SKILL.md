---
name: trustgate-docker-repo-cicd
description: "MUST use when moving a Trustgate app that ships PREBUILT WARs + config (no compile step, or source too stale to trust; e.g. MTSS, folders like docker/mtss/prod) from a hand-applied deployment to GitLab CI build → Nexus → trustgate/gitops → Argo CD, 'Argo CD style like ecourt/einvoice'. Trigger on 'setup argocd untuk [app]', 'macam ecourt einvoice', 'deployment yaml bawak ke gitops', 'war letak dalam artifact', 'build guna gitlab ci, image ke nexus', 'takde sonarqube just build and release', 'mtss argocd', 'mtss pilot/prod pipeline', 'faris update WAR', or when a folder holds a Dockerfile + deployments/*.war and a hand-applied deployment yaml. Not for apps compiled from source in their repo (use trustgate-gitops-cicd)."
---

# Trustgate Prebuilt-WAR App CI/CD — app repo `docker/<env>` → Nexus → gitops → Argo CD
*For apps deployed as a bundle of prebuilt WARs + config (WildFly/Tomcat), hand-applied with `kubectl` on the old registry. Result: the bundle lives in the **app's own GitLab repo** under `docker/<env>/`, that repo's CI builds the image, Nexus holds it, gitops holds the manifest, Argo CD deploys. First done for MTSS pilot (live 2026-12-17).*

## Activation

When this skill activates, output:

`📦 Trustgate prebuilt-WAR CI/CD — bundle in the app repo, image in Nexus, manifest in gitops...`

Then execute the protocol below.

## Context Guard

| Context | Status |
|---------|--------|
| **App runs prebuilt WARs/jars + config, no trustworthy compile step** (mtss and similar bundles) | ACTIVE — full protocol |
| **Adding the second env (prod after pilot) or a WAR update procedure** | ACTIVE — Steps 3, 5, 6 |
| **App compiled from source in its repo (tgnra, custom, jumio-proxy, trueidentity-proxy...)** | DORMANT — use `trustgate-gitops-cicd` |
| **tgekyc liveness vendor image** | DORMANT — use `tgekyc-liveness-deployment-checklist` |

---

## Where the build lives (Zul, 2026-12-17)

**Not in trustgate/docker.** The shared docker repo is infra (manifests, MariaDB, notes) touched by many people. A first attempt put MTSS's CI there and was reverted the same day. The build goes in the **app repo** (e.g. trustgate/MTSS), folder `docker/<env>/` = Dockerfile + `deployments/*.war` + config + startup script, plus the root `.gitlab-ci.yml`.

Prebuilt WARs are **committed in git**, like pkiws' legacy `pkiws.war`. A CI artifact (zip, `expire_in`) only hands a WAR **compiled in the same pipeline** from a `package` job to the `build` job — it is not storage. Phase 2 (optional, later): compile WARs from source with a package job, once the source matches what runs (MTSS source was older than several live WARs).

---

## Source of Truth (read before writing anything)

| File | Why |
|---|---|
| trustgate/MTSS `.gitlab-ci.yml` (`C:\PROJECTS\MTSS\Development\MTSS`) | **The working copy of this pattern** — copy jobs from here |
| trustgate/MTSS `docker/README.md` | Release procedure for the WAR owner (pull → replace WAR → commit → push → watch) |
| `git show origin/master:argocd/README-ci.md` (docker repo) | Official template: release wait loop, mount guard, Nexus cleanup, failure table |
| `C:\PROJECTS\PKIWS\Development\pkiws\.gitlab-ci.yml` | Reference only (never edit): templates + `extends`, package → build artifact hand-off |
| trustgate/gitops `apps/mtss/`, `argocd-config/base/app-mtss*.yaml`, `argocd-config/cluster-DR/kustomization.yaml` | Shape of the gitops folder, AppProject + Application, DR replica patch |
| skill `trustgate-gitops-cicd` | Concepts (digest pinning, wait for Healthy, rollback playbook, App of Apps) — not repeated here |

---

## Key facts (explain these in plain Malay when Dejul asks "kenapa")

| Question | Answer |
|---|---|
| Does Argo CD build the image? | **No.** Argo CD only applies manifests from gitops. GitLab CI builds and pushes the image |
| Where do the WARs live? | In **git**, app repo `docker/<env>/deployments/`. CI only sees what is committed |
| What does Nexus store? | The **image** (WARs + config inside). Release keeps the newest 3 tags (rollback reaches 2 releases back) |
| Nexus DC or DC + DR? | **DC only.** `NEXUS_REGISTRY_DR` is not given to these projects; Nexus DC replicates to DR by itself |
| Image tag? | `<pipeline no>-<short sha>` (`$CI_PIPELINE_IID-$CI_COMMIT_SHORT_SHA`, e.g. `14-9ab3c7d1`). **No VERSION file** — nobody bumps anything by hand. Rollback/cleanup use digest + upload time, not the number |
| Huge repo? | MTSS pack is 6.5 GiB. The build job uses `GIT_STRATEGY: none` and fetches only `docker/<env>` at the commit (sparse + `--depth 1` + `--filter=blob:none` with `CI_JOB_TOKEN`): ~16 MB, ~14 s |
| Why does a push restart pilot? | Pilot release is automatic on any change under `docker/pilot/`. Prod release = manual ▶ |
| Manual `kubectl set image`? | Reverted by Argo CD selfHeal. Change git instead |
| Why is every build slow / downloads the same packages? | The runner is a fresh pod per job (no layer cache), and the old Dockerfile ran `yum update` + installs on every build (MTSS: ~2 min of 3). Fix = **base image** (see *Base image* below), not a cache |
| When is the base pushed to Nexus? | Only when a push changes `docker/base/`. Its tag = git tree id of that folder, so it never needs bumping and a `git revert` brings back the old tag without a rebuild. Keep-3 cleanup only touches `<app>-<env>` repos, never `<app>-base` |

---

## Protocol

### Step 1: Inspect
- [ ] App repo: clone (or `--filter=blob:none --sparse` + `sparse-checkout set docker` for a huge repo); default/release branch; protected?
- [ ] Bundle source: the folder that built the live image (old docker repo folder, Faris' PC...). Compare WAR names/dates with the repo source to decide prebuilt (Phase 1) vs compile
- [ ] Sizes: only `deployments/*.war` is deployed — no `.bkp`, dated copies
- [ ] Live state (read-only, tunnel per `reference_pilot_cluster_logs`): `kubectl -n <ns> get deploy,svc,secret -o wide` — image, replicas, NodePort, `docker-registry-secret`
- [ ] Every `mountPath` of the container → `MOUNT_PATHS` (mount guard)
- [ ] `startup.sh`: anything that can **block before the app server starts** (network calls without timeout, e.g. a CRL download with `wget`) → run it in the background (`&`). MTSS pilot 1.70 CrashLooped on exactly this

### Step 2: App repo — the bundle folder
- [ ] Copy the bundle to `docker/<env>/` (from the source of truth, e.g. `git archive <sha> <path>`), verify byte-identical
- [ ] `.gitignore` (match the file's line endings): zips, DB dumps, `deployments/*` + `!deployments/*.war`, `**/logs/*` + `!**/logs/.gitkeep`, personal data (`mbsaData/*`, MyKad, eKYC exports) — personal data never goes in git
- [ ] **Git drops empty directories** → add `.gitkeep` to every dir the image needs (`logs`, `mykad`, CRL dirs); a Dockerfile `chmod` on a missing dir fails the build
- [ ] `docker/<env>/.dockerignore`: deployment yamls, notes, `deployments/*` + `!deployments/*.war`
- [ ] Tell Dejul which credentials the config carries (repo access must stay restricted) and flag possible personal-data files already in the repo (do not open them)

### Step 3: App repo — root `.gitlab-ci.yml`
Two templates, `.build-image` and `.release-gitops`; each env is a short job pair that sets variables.

| Item | Value |
|---|---|
| Jobs | `build:<app>:<env>`, `release:<app>:<env>` |
| Trigger | `if: $CI_COMMIT_BRANCH == $PIPELINE_BRANCH` **+ `changes: [docker/<env>/**/*]`** → code-only pushes build nothing |
| Build | `moby/buildkit:rootless`, `GIT_STRATEGY: none` + sparse fetch of `$APP_DIR`, check Dockerfile + WAR count, tag `$CI_PIPELINE_IID-$CI_COMMIT_SHORT_SHA`, push to `NEXUS_REGISTRY` only, digest → `build.env` |
| Release | README-ci release script: `GITOPS_PATH: apps/<app>/<env>`, `ARGOCD_APP` (prod `<app>`, pilot `<app>-pilot`), mount guard, Argo wait, keep-3 cleanup |
| `IMAGE_REPO` | prod `<app>`, pilot `<app>-pilot` (separate, so pilot cleanup never deletes prod tags) |
| Pilot vs prod | pilot automatic; prod `when: manual` + `allow_failure: true` |

- [ ] YAML parse check (`python -c "import yaml…"`)
- [ ] Local proof: simulate the CI sparse fetch of the commit → `docker build` → inspect with `docker run --rm --entrypoint sh` (WAR count, dirs). **Never start the app** (config points at real DBs/services). Remove the test image

### Step 3b: Base image (OS packages once, WARs on top)
Do this when the env Dockerfile installs packages (yum/apt, JDK, cron, tzdata) before or after copying WARs. MTSS proof: pipeline #7 log = `yum update` 78 s + java 20 s + tools 18 s of a 2:59 job.
- [ ] `docker/base/Dockerfile`: `FROM` the app server image + repo fixes (CentOS 7 → `vault.centos.org`) + all package installs in **one** `RUN` ending with `yum clean all && rm -rf /var/cache/yum` + timezone + anything that does not depend on the WARs (crontab line)
- [ ] `docker/<env>/Dockerfile`: `ARG BASE_IMAGE` / `FROM ${BASE_IMAGE}` + COPY + env + chmod + CMD only. Comment the local build: `docker build --build-arg BASE_IMAGE=<registry>/<app>-base:<tag> .`
- [ ] CI build template:
  - sparse set `"$APP_DIR" docker/base`; `BASE_TAG=$(git -C src rev-parse --short=12 HEAD:docker/base)`; `BASE_IMAGE=$REGISTRY/<app>-base:$BASE_TAG`
  - `APP_DIR = docker/base` → `TAG=$BASE_TAG` (skip the WAR check), else the usual `<pipeline no>-<sha>`
  - `--opt build-arg:BASE_IMAGE=$BASE_IMAGE`
  - **http Nexus pull**: `registry.insecure=true` in `--output` covers the push only. For the `FROM` pull write `~/.config/buildkit/buildkitd.toml` with `[registry."<host:port>"] http = true, insecure = true` and add `--config=$HOME/.config/buildkit/buildkitd.toml` to `BUILDKITD_FLAGS`
- [ ] Job `build:<app>:base` (`extends: .build-image`, `APP_DIR: docker/base`, `IMAGE_REPO: <app>-base`, `changes: [docker/base/**/*]`); env build jobs get `needs: [{job: "build:<app>:base", optional: true, artifacts: false}]` (no dotenv leak) and `docker/base/**/*` in their `changes`
- [ ] Local proof: build old and new env images from the same commit and compare `rpm -qa`, md5 + modes of every file under `/opt`, `/etc/crontab`, localtime, `java -version`, `docker inspect` Env/Cmd/ExposedPorts/User → identical except timestamps
- [ ] README: base section + failure row `<app>-base:<id>: not found` → change anything in `docker/base/` and push
- Changing the base (e.g. add a JDK): edit `docker/base/Dockerfile`, `docker build` it locally, push → base job then env job then release. An installed JDK is not used by WildFly unless `JAVA_HOME` changes too. Once prod shares the base, a base change hits both → pilot first

### Step 4: Gitops — adopt the running app (two commits, never one)
- [ ] `git pull --rebase origin master`
- [ ] Commit 1: `apps/<app>/<env>/deployment.yaml` = live manifest **unchanged** + `argocd-config/base/app-<app>[-pilot].yaml` + line in `base/kustomization.yaml`. Prove: `kubectl -n <ns> diff -f` exit 0, `kubectl kustomize argocd-config/cluster-DC` and `cluster-DR` build
- [ ] Commit 2: `imagePullSecrets: [{name: docker-registry-secret}]` (Nexus needs auth) → pods roll once on the same image
- [ ] **DR differences** (e.g. fewer replicas): patch in `cluster-DR/kustomization.yaml` via `/spec/source/kustomize` patches on the Application. This only works if the app folder has a `kustomization.yaml` listing every manifest — add one. Verify the DC render is unchanged
- [ ] Never copy plaintext Secret manifests other gitops folders carry

### Step 5: Hand-over (Jessy never pushes/applies)
- [ ] Give **sha-scoped** pushes: `git push origin <sha>:master`. A plain `git push` sends every local commit — Zul once pushed all MTSS gitops commits that way and both envs restarted. Warn when other commits sit on top
- [ ] Re-check drift right before the push (`kubectl diff`) — prod had been hand-changed overnight once
- Order: (1) kvm7: copy `docker-registry-secret` into `<ns>` (from tgnra, credentials never shown) → (2) gitops commit 1 → Synced + Healthy → (3) commit 2 → (4) app repo push → build → release (pilot automatic / prod ▶)
- Done only when the release prints `<app> is running localhost:30453/<app>:<tag>@sha256:…`; then check pod Ready, restarts, deployed WAR count (filter logs, never quote them — MTSS logs print the DB password)
- DR runs `argocd-config/base` too: it needs `docker-registry-secret` + hostPath dirs on DR (Fakrul)

### Step 6: Day to day (procedure for the WAR owner — write it in the repo README, Malay copy for Faris)
1. `git pull`
2. Replace `docker/<env>/deployments/X.war`
3. `git status` → only the expected files
4. `git add docker/<env>` → `git commit -m "..."` → `git push origin master`
5. Watch the pipeline: build, then release prints `... is running ...:<pipeline no>-<sha>`
- Transient `failed to unmount ... device or resource busy` in the build = runner hiccup → Retry
- Config baked in the image: same as a WAR. Config on hostPath mounts: edited on the node (DevOps), no build
- Rollback: `git revert` the bad commit + push (rebuild), or DevOps reverts the gitops release commit (newest 3 tags kept)

---

## Mandatory Rules

1. **The bundle lives in the app repo**, not trustgate/docker; only the deployment yaml goes to gitops.
2. **Only `*.war` from `deployments/` + needed config go into git** — no backups, runtime data or personal data.
3. **Adoption = two gitops commits**, the first proven by an empty `kubectl diff`.
4. **Sha-scoped pushes only**, given to Dejul; Jessy never pushes app repos or gitops.
5. **Prod release is manual (▶)**; pilot may release on every push of `docker/pilot`.
6. **No credentials in chat, skill, gitops or logs.** This plugin repo is public — keep IPs, hostnames and passwords out of this file.
7. **Read-only on the cluster** (get/diff/logs).
8. Never claim it works until the release job prints `<app> is running …` and the pod is Ready (`verification-before-completion`).

---

## Skill Level

**Lv.3** (2026-12-29) — MTSS base image: `docker/base` → `mtss-base:<tree id>` built only on base changes, pilot = FROM base + COPY; buildkitd.toml for the http Nexus pull; old vs new image proven identical (267 rpm, 3128 files), 3.04 → 2.59 GB. Live: pipeline #8 built base + released, then the WAR owner (Faris) released #9 and #10 on it by himself.
**Lv.2** (2026-12-18) — first real releases (MTSS pilot): build moved from trustgate/docker to the app repo (docker repo push reverted); sparse/shallow/blobless fetch for a 6.5 GiB repo; Nexus DC only; 1.70 CrashLoop from a foreground CRL `wget` without timeout → background fix → **1.71 live, 67/68 WARs**; tag `<pipeline no>-<sha>`, VERSION file dropped; DR replica patch needs a `kustomization.yaml` in the app folder; lesson on sha-scoped pushes. Prod not moved yet.
**Lv.1+** (2026-12-17) — pilot first: CI templates, pilot/prod commit ordering, `.gitkeep` for empty dirs, runtime/personal-data exclusions, live-drift re-check.
**Lv.1** (2026-12-16) — from MTSS prod in the docker repo: `.gitignore` whitelist, root CI (DC + DR, manual release), gitops adoption with clean `kubectl diff`, local `docker build` of the committed tree.
