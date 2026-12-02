# Trustgate CI/CD Improvements — To-Do

Review of the GitOps CI/CD flow (template `argocd/README-ci.md` in trustgate/docker, maintained by Habib; reference apps tgnra + KASTAM `custom`).
Verdict 2026-11-19: the flow is correct for pilot. Items 1 and 2 must be done before any prod release job that shares an image repo with pilot.

Status: `[ ]` todo · `[~]` in discussion / in progress · `[x]` done · `[-]` dropped

| # | Status | Item | Why | Proposal | Owner | Notes / date |
|---|--------|------|-----|----------|-------|--------------|
| 1 | [ ] | Nexus cleanup keeps only the newest 3 tags per image repo | Pilot and prod share one repo (KASTAM `custom`), so pilot pushes can delete the image prod runs → ImagePullBackOff on reschedule | Never delete a tag still referenced in gitops, or separate repos per env | Habib + Zul | Prod blocker |
| 2 | [ ] | Push to the release branch deploys with no gate | Prod would go live on any push, with no approval | Prod: `when: manual` or promote the SAME digest from pilot (build once, promote) | Habib + Zul | Prod blocker |
| 3 | [ ] | SonarQube does not block the pipeline | No `-Dsonar.qualitygate.wait=true`; a failed Quality Gate still builds and releases | Add `qualitygate.wait=true` (start with `allow_failure: true`) | Habib | |
| 4 | [~] | No container image vulnerability scan | VAPT; old base images (WildFly 18 / JDK 8, PHP) carry CVEs | Trivy job after build (report only first), later Trivy Operator in-cluster | Habib + Zul | In discussion 2026-11-19 |
| 5 | [ ] | Every push deploys, even docs-only | Needless pod restart + uses one of the 3 kept Nexus tags | `rules: changes:` to skip `*.md` / `deploy/` | Zul (per app) | |
| 6 | [ ] | MyTrustMail uses its own flow (`kubectl set image` from CI) | CI holds cluster credentials; not GitOps | Move MyTrustMail to the gitops + Argo CD pattern | Fakrul + Zul | |
| 7 | [ ] | `yum update -y` in Dockerfiles | Builds not reproducible; a new digest every build | Pinned base image tag + scheduled base refresh | Zul (per app) | KASTAM build retry issue 2026-11-13 also involved this step |

## Log
- 2026-11-19 — list created from Jessy's review. Next: discuss #4 (image scanning).
