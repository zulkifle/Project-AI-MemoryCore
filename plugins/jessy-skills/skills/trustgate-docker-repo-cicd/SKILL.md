---
name: trustgate-docker-repo-cicd
description: "MUST use when moving a Trustgate app that has NO app repo / no source to compile (prebuilt WARs + config kept in the trustgate/docker repo, e.g. docker/mtss/prod) to GitLab CI build → Nexus → trustgate/gitops → Argo CD, 'Argo CD style like ecourt/einvoice'. Trigger on 'setup argocd untuk [app] dalam docker repo', 'macam ecourt einvoice', 'deployment yaml bawak ke gitops', 'app folder kekal di repo docker', 'build guna gitlab ci, image ke nexus', 'takde sonarqube just build and release', 'mtss argocd', or when docker/<app>/<env> holds a Dockerfile + deployments/*.war and a hand-applied deployment yaml. Not for apps with their own source repo (use trustgate-gitops-cicd)."
---

# Trustgate Docker-Repo App CI/CD — prebuilt WARs in trustgate/docker → Nexus → gitops → Argo CD
*For apps that live only as a folder in trustgate/docker (Dockerfile + prebuilt WARs + config), deployed by hand with `kubectl apply` and an image on the old registry. Result: the folder stays in the docker repo, GitLab CI builds it, Nexus holds the image, gitops holds the manifest, Argo CD deploys. First done for MTSS prod (2026-12-16).*

## Activation

When this skill activates, output:

`📦 Trustgate docker-repo CI/CD — folder in docker repo, image in Nexus, manifest in gitops...`

Then execute the protocol below.

## Context Guard

| Context | Status |
|---------|--------|
| **App folder in trustgate/docker, prebuilt WARs/jars, no source repo** (mtss, and similar WildFly/Tomcat bundles) | ACTIVE — full protocol |
| **Adding a second env (pilot) or a second app to the docker repo's `.gitlab-ci.yml`** | ACTIVE — Steps 3, 4, 6 |
| **App with its own source repo (tgnra, pkiws, custom, jumio-proxy...)** | DORMANT — use `trustgate-gitops-cicd` |
| **tgekyc liveness vendor image** | DORMANT — use `tgekyc-liveness-deployment-checklist` |

---

## Source of Truth (read before writing anything)

| File | Why |
|---|---|
| `C:\PROJECTS\DOCKER GITLAB\docker\.gitlab-ci.yml` | **The working copy of this pattern** (mtss prod jobs). Copy jobs from here for a new app/env |
| `git show origin/master:argocd/README-ci.md` (docker repo) | Official template: release wait loop, mount guard, Nexus cleanup, failure table. If it changed, update the docker repo CI to match and tell Dejul |
| `C:\PROJECTS\PKIWS\Development\pkiws\.gitlab-ci.yml` | Fakrul's newer variant: pushes to **Nexus DC + DR** (`NEXUS_REGISTRY_DR`), prod release = manual ▶ |
| trustgate/gitops `apps/ecourt/`, `apps/einvoice/`, `argocd-config/base/app-ecourt.yaml` | Shape of the gitops folder and AppProject + Application |
| skill `trustgate-gitops-cicd` | Concepts (digest pinning, wait for Healthy, rollback playbook, App of Apps, DR overlay) — not repeated here |

---

## Key facts (explain these in plain Malay when Dejul asks "kenapa")

| Question | Answer |
|---|---|
| Does Argo CD build the image? | **No.** Argo CD only applies manifests from gitops. GitLab CI builds and pushes the image |
| Where do the WARs live? | In **git** (docker repo folder). CI checks out git, so anything git-ignored does not exist for CI |
| "pkiws keeps the WAR in artifacts?" | Only the WAR it **compiles** (`package` job → artifact, `expire_in: 1 week`) is passed to the `build` job of the same pipeline. pkiws' legacy prebuilt WARs (`pkiws.war`, `pkiws#v2.war`) are **committed in git** (`docker_config_prod/`). Artifacts are a hand-off between jobs, not storage. An app with no source has no package job → its WARs must be committed (or kept in a Nexus raw repo) |
| What does Nexus store? | The **image** (WARs + config inside). The release keeps the newest 3 tags (rollback reaches 2 releases back) |
| Repo size? | The docker repo pack was already ~3.7 GiB; mtss added 138 MB of WARs. Fakrul agreed to try (2026-12-16). Never commit `.bkp` copies |
| Why does the release need a manual ▶? | One shared infra repo, many people push to master; prod must not roll out on any push. Same as pkiws prod |
| Why push to the DR Nexus too? | `argocd-config/base` runs on DR as well; the DR cluster pulls `localhost:30453` from its own Nexus |

---

## Protocol

### Step 1: Inspect
- [ ] `git -C "C:\PROJECTS\DOCKER GITLAB\docker" fetch` + `pull --ff-only` (leave Dejul's unrelated local changes alone; stage only your paths)
- [ ] Folder layout: `docker/<app>/<env>/` must hold Dockerfile, `deployments/`, config dirs, startup script. Watch for an accidental nested copy (`<env>/<env>/`) — the newest files (live image tag, JAVA_OPTS) win
- [ ] `.gitignore` in the docker repo is **whitelist style** (`*` first, then `!` lines, then `*.war`, then `/mtss/prod` etc.). Find every rule that hides the folder
- [ ] Sizes: `du -ch deployments/*.war` vs everything else (`.bkp`, `.backup`, dated copies) — only `*.war` is deployed by WildFly
- [ ] Live state (read-only, tunnel per `reference_pilot_cluster_logs`): `kubectl -n <ns> get deploy,svc,secret -o wide` — image, replicas, NodePort, whether `docker-registry-secret` exists
- [ ] Every `mountPath` of the container → mount guard list

### Step 2: Docker repo — make the folder visible to CI
- [ ] Append to `.gitignore` (CRLF file; append with `printf '%s\r\n'`):
  ```
  !/<app>/
  !/<app>/<env>/
  !/<app>/<env>/**
  /<app>/<env>/deployments/*
  !/<app>/<env>/deployments/*.war
  !/.gitlab-ci.yml          # once, for the repo-wide CI file
  ```
- [ ] Verify: `git status --porcelain -uall` shows only `<app>/<env>/**` new (count the WARs) and nothing else un-ignored; `git check-ignore -v` on a `.bkp` must name the `deployments/*` rule
- [ ] `<app>/<env>/VERSION` (one line, next after the live tag, e.g. live `1.2` → `1.3`)
- [ ] `<app>/<env>/.dockerignore`: `deployment*.yaml`, notes, `VERSION`, `deployments/*` + `!deployments/*.war`
- [ ] `git rm` the old `deployment*.yaml` from the docker repo once it is in gitops (one source of truth)
- [ ] Scan config for things that must never be in git history beyond what the docker repo already holds (keys, `.p12`); tell Dejul what credentials the folder carries

### Step 3: Docker repo — `.gitlab-ci.yml` at the repo root
Copy the existing mtss jobs and rename. Per app/env:

| Item | Value |
|---|---|
| Jobs | `build:<app>:<env>`, `release:<app>:<env>` |
| Trigger | `if: $CI_COMMIT_BRANCH == $PIPELINE_BRANCH` (master) **+ `changes: [<app>/<env>/**/*]`** on both jobs → other pushes to the docker repo start no pipeline |
| Build | buildkit rootless, `--local context=<app>/<env>` and `dockerfile=<app>/<env>`, VERSION from `<app>/<env>/VERSION`, tag `<VERSION>-<short sha>`, push to `NEXUS_REGISTRY` **and** `NEXUS_REGISTRY_DR` in one `--output`, fail if no `*.war` |
| Release | README-ci release script: `GITOPS_PATH: apps/<app>/<env>`, `ARGOCD_APP` = Application name (prod `<app>`, pilot `<app>-pilot`), mount guard `for p in …`, Argo wait, Nexus keep-3 cleanup; prod: `when: manual` + `allow_failure: true` |
| `IMAGE_REPO` | prod `<app>`, pilot `<app>-pilot` (separate repos, so pilot pushes never clean prod's tags) |

- [ ] `python -c "import yaml…"` parse check
- [ ] Local proof (Docker on Dejul's PC): `git archive HEAD <app>/<env> | tar -x -C <scratch>` → `docker build` there → inspect with `docker run --rm --entrypoint sh` (count WARs, no `.bkp`). **Do not start the app** — its config points at production DBs/services. Remove the test image after

### Step 4: Gitops — adopt the running app (two commits, never one)
- [ ] `git -C gitops pull --rebase origin master`
- [ ] Commit 1: `apps/<app>/<env>/deployment.yaml` = the live manifest **unchanged** (strip CR + trailing spaces only) + `argocd-config/base/app-<app>.yaml` (copy `app-ecourt.yaml`: AppProject + Application, `path: apps/<app>/<env>`, namespace = live namespace, whitelist Deployment + Service) + one line in `base/kustomization.yaml`
- [ ] Prove it: `kubectl -n <ns> diff -f apps/<app>/<env>/deployment.yaml` → exit 0 (no diff), and `kubectl kustomize argocd-config/cluster-DC` / `cluster-DR` both build
- [ ] Commit 2: add `imagePullSecrets: [{name: docker-registry-secret}]` (Nexus needs auth; the old registry did not)
- [ ] If other unpushed local commits exist (e.g. awaiting Dejul's "go"), reorder so the app's commits sit directly on origin/master (`cherry-pick` onto a temp branch) — then commit 1 can be pushed alone with `git push origin <sha>:master`
- [ ] **Never copy the plaintext `docker-registry-secret` manifest some gitops folders carry** — the Secret is created by hand (Step 5)

### Step 5: Hand-over to Dejul (Jessy never pushes/applies without his go)
Order matters:
1. kvm7: copy `docker-registry-secret` into `<ns>` (command in README-ci step 2 — copy from tgnra, credentials never shown)
2. Push gitops **commit 1 only** → wait `kubectl -n argocd get applications.argoproj.io <app>` = Synced + Healthy, pods untouched
3. Push gitops commit 2 → pods roll on the **same** image with the pull secret; wait Healthy
4. Push the docker repo commit → pipeline: `build:<app>:<env>` runs by itself (watch the digest line); press ▶ on `release:<app>:<env>`
5. Release prints `<app> is running localhost:30453/<app>:<tag>@sha256:…` = done. Anything else → README-ci *When it fails*
- [ ] Remind: DR cluster runs `argocd-config/base` too — it needs the hostPath dirs and gets the image from the DR Nexus; patch `cluster-DR` (e.g. `replicas: 0`) if the app must run in DC only — ask Fakrul

### Step 6: Day to day (tell Dejul)
- **Update a WAR**: replace `<app>/<env>/deployments/X.war` (keep the `.bkp` locally, it is ignored), bump `VERSION`, commit + push master → build runs → press ▶ release
- **Config change baked in the image** (`MyTrustSigner/config/...`): same as a WAR update. Config on hostPath mounts (e.g. `ekycv4/config`) is edited on the node, no build
- **Rollback**: `git revert` the release commit in gitops (newest 3 tags kept)
- **Never** `kubectl edit/set image` — selfHeal reverts it

---

## Mandatory Rules

1. **Folder stays in the docker repo**; only the deployment yaml moves to gitops (Fakrul, 2026-12-16).
2. **Only `*.war` from `deployments/` goes into git** — no `.bkp`, `.backup`, dated copies.
3. **Adoption = two gitops commits**, the first proven by an empty `kubectl diff`.
4. **Prod release is manual (▶)**, the build may run on every push of the folder.
5. **No credentials in chat, skill, gitops or pipeline logs**; Secrets by hand on kvm7. This plugin repo is public — keep IPs, hostnames and passwords out of this file.
6. **Read-only on the cluster** (get/diff/logs). Pushes and applies are Dejul's, after his explicit go.
7. Never claim it works until the release job prints `<app> is running …` (`verification-before-completion`).

---

## Skill Level

**Lv.1** (2026-12-16) — from MTSS prod (namespace `mtss`, WildFly 18, 44 prebuilt WARs, 5 hostPath mounts, replicas 2): docker repo `.gitignore` whitelist + root `.gitlab-ci.yml` (build DC+DR, manual release), gitops `apps/mtss/prod` + `argocd-config/base/app-mtss.yaml`; `kubectl diff` clean, local `docker build` of the committed tree OK. **Not yet pushed or released** — update this level with the first real pipeline result.
