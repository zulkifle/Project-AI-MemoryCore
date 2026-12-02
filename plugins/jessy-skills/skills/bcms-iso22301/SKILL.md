---
name: bcms-iso22301
description: "MUST use for anything about BCMS / business continuity / ISO 22301, seen from the
             DevOps side: BIA, RTO, RPO, MTPD, MBCO, risk assessment + RTP, BC strategies (BCSS),
             BCP, DRP, ERP, CMT/ERT/BCT/DRT, DR drill or exercise, DC-DR failover and failback,
             backup/restore testing, DR runbook, post-exercise report, BC KPI, BCMS internal audit,
             NC/OFI/CAR answer, management review input. Triggers on 'BCMS', 'BCM', 'BCP', 'DRP',
             'business continuity', 'ISO 22301', 'BIA', 'RTO', 'RPO', 'MTPD', 'disaster recovery',
             'DR drill', 'DR test', 'failover', 'failback', 'DC to DR', 'DR to DC', 'swing',
             'restore test', 'tabletop', 'call tree', 'audit BCMS', 'BCM2026', 'BCMS training'."
---

# BCMS — ISO 22301:2019 for DevOps
*Turns the standard into things DevOps can build, run, test and prove.*

## Activation

When this skill activates, output:

`🛡️ BCMS (ISO 22301) — mapping this to the clause, the RTO and the evidence...`

Then execute the protocol below.

## Files in this skill

Read only what the task needs.

| File | Read it when |
|---|---|
| `references/clauses.md` | Any question about a clause, what an auditor asks, or the DevOps evidence for it |
| `references/bia-ra-bcss.md` | Doing a BIA, setting RTO/RPO/MTPD/MBCO, risk assessment, RTP, choosing a strategy |
| `references/devops-playbook.md` | Backup, replication, Kubernetes/GitOps/DB/HSM/CA recovery, failover + failback, drills, monitoring |
| `references/templates.md` | Writing a form: BIA, RA, DRP runbook, drill report, NCCA, KPI, MR input, CAR answer |
| `private/trustgate-context.md` | **Anything about Trustgate itself**: current documents, DC/DR estate, real drills, known gaps, project map. Local only (git-ignored); if it is missing, ask Dejul, do not invent |

Absolute base: `C:\PROJECTS\JESSY\Project-AI-MemoryCore\plugins\jessy-skills\skills\bcms-iso22301\`

## Context Guard

| Context | Status |
|---------|--------|
| **BIA, RA, BCP/DRP, drill, audit, management review** | ACTIVE — full protocol |
| **Designing or changing something that affects recovery** (backup, replica, DR overlay, cutover) | ACTIVE — run the *Change check* below |
| **A real outage is happening now** | ACTIVE — *Incident mode* first, paperwork after |
| **Plain Kubernetes/CI work with no continuity angle** | DORMANT — `certified-kubernetes-admin` / `trustgate-gitops-cicd` |
| **Writing the CRF for a maintenance activity** | Hand over to `infra-change-request-form`, add the BCMS impact line |
| **Security incident with no service disruption** | Security incident response plan leads; BCMS only if a prioritised activity is hit |

---

## The idea in plain words (explain in Malay, this version first)

A spare tyre. **BIA** = which car must keep moving and how long you can be stuck. **RA** = what can puncture it. **BCSS** = buy the spare tyre. **BCP/DRP** = the steps to change it. **Exercise** = change it once on a quiet day. **8.6/9/10** = the spare was flat, so fix it and check again.

```
8.2.2 BIA ─► 8.2.3 RA ─► 8.3 strategies ─► 8.4 plans ─► 8.5 exercise ─► 8.6 evaluate ─► 9/10
 what is      what can     how we keep       who does     prove it         still good     fix and
 critical     stop it      it running        what         works            enough?        improve
```

**DevOps owns the proof.** Management sets the RTO; DevOps is the only team that can show, with timestamps, whether it is met.

## Terms (use these words the same way everywhere)

| Term | Plain meaning | DevOps reading |
|---|---|---|
| **Prioritised activity / CBF** | The few things that must not stop. "CBF" is the trainer's word, "prioritized activity" is the standard's | A service with its dependencies, not a pod |
| **MTPD** (a.k.a. MTD) | After this, the damage is unacceptable | Hard wall. Comes from the business, never from what our tools can do |
| **RTO** | Service back at the minimum level | Clock starts at **disruption**, not when someone logs in. Includes detect + decide + recover + verify |
| **MBCO** | Minimum acceptable level during the disruption | e.g. sign + validate works, reports wait |
| **RPO** | How much data may be lost | Set by replication/backup interval + lag. **Not mentioned anywhere in the training slides**; still needed for every data store |
| **BCO** | Objective of 6.2. The trainer also uses it as the "minimum level" line on the timeline (= MBCO) | Ask which one is meant |
| **RTA / RPA** | Actual recovery time / actual data loss, measured in a drill | The number that goes in the evidence |
| **Disruption** | Unplanned negative deviation from expected delivery | A planned maintenance window is not one; an overrun is |
| **Correction vs corrective action** | Fix now vs remove the cause | Restarting the pod is only a correction |

**Two hard rules**
1. `RTO < MTPD`. The standard asks for a time frame *within* the MTPD; the training treats equal values as a minor NC because there is no margin left.
2. `RTA ≤ RTO` and `RPA ≤ RPO`, **measured**. A target without a measurement is a wish.

### The RTO budget (the sum people forget)

```
RTO ≥ detect + escalate/decide + access + recover + verify + cutover (DNS TTL / LB / client caches)
```

A 4 h RTO with 1 h to notice, 1 h to find the decision maker and 30 min of DNS leaves 1.5 h of real work. If any term is unknown, the RTO is unproven.

### Chain rule
A service is only as recoverable as its slowest **hard** dependency: `RTO(service) ≥ max(RTO(dependency))`, or the sum if they must come up in order. Typical hidden ones: image registry, DNS, NTP, secrets, HSM partition, certificates, VPN/bastion, the Git server that holds the runbook.

---

## Protocol

### Step 1: Place the request
- [ ] Which clause (4-10), which CBF, which environment (prod / pilot / DR)
- [ ] For Trustgate work read `private/trustgate-context.md` first, then **check the live source** (manifest, document, log) before quoting it
- [ ] Ask two questions for every clause: *what does it require?* and *how do we do it here, and what evidence shows it?*

### Step 2: Work the chain, do not jump
- [ ] No DRP without a BIA. If the RTO is unknown, write `TBC — owner: business` and continue; never make up a number
- [ ] No strategy without checking `time to activate < RTO` and the RPO it really gives
- [ ] No plan without a named role, a deputy, and an offline copy
- [ ] No "tested" without a dated record

### Step 3: Produce the output
- [ ] Use the form in `references/templates.md`; keep it to one page where possible (a thick plan is not used in a crisis)
- [ ] Separate **Fact** (source + date), **Measured** (drill/log) and **Assumption**
- [ ] Documents in English; explain to Dejul in Malay

### Step 4: Evidence check (before saying "done")
- [ ] Timestamped, time zone stated, text matches the screenshot
- [ ] Shows start **and** end, both sites, target vs actual
- [ ] No credentials, MyKad numbers, customer data or private keys visible
- [ ] Approved, versioned, stored where it can be reached when the DC is down
- [ ] `verification-before-completion` applies: no evidence, no claim

### Step 5: Close the loop
- [ ] Each gap → NC (requirement not met) or OFI (could be better), with owner and due date
- [ ] Update BIA / RA / DRP / monitoring if the result changes them
- [ ] Offer the next drill date

---

## Where DevOps sits in the structure

| Team | Job | DevOps role |
|---|---|---|
| **Notifier** | Reports what / where / when / who is affected | Monitoring is the first notifier; on-call is the second |
| **CMT** crisis management | Assess, declare, activate, communicate | Feed facts every 30 min. **Does not declare a disaster on its own** |
| **CCT** crisis communication | Staff, customers, regulator, media | Supply a technical line; never message customers directly |
| **ERT** emergency response | People and site safety first | Follow; DC entry only after ERT clears it |
| **DRT** disaster recovery | Restore site, IT, data | **Main home of DevOps** |
| **BCT** business continuity | Run the CBF at MBCO within RTO | Provide alternate platform / manual workaround |
| **BRT** business resumption | Return to normal | Failback, reconciliation, stand-down |

Order: notifier → CMT activates only the teams needed → ERT makes it safe → DRT/BCT recover → BRT returns to normal → CMT stands down.

**Authority to settle in advance (5.3):** who may invoke DR, who may fail back, who may spend, who may accept data loss. Name a deputy for each. Without it the RTO is spent looking for a person.

## Incident mode (real disruption)

1. **Write the time** of first symptom. Start a log: time, who, action, result.
2. Safety first; then scope: which CBF, which site, data at risk?
3. Compare elapsed time with the invoke trigger in the DRP (**set it as RTO minus recovery time**, not "when we give up").
4. Give CMT a 4-line report: *what is down / since when / options with time + data loss / recommendation*.
5. **Fence before you fail over**: be sure the old primary cannot still write (split-brain, jobs running twice, two sites issuing from one serial sequence).
6. Recover in dependency order, verify with a real transaction, then cut traffic.
7. Read-only by default for Jessy. Dejul or the infra owner runs every changing command, each with a rollback line.
8. After: restore replication **in the new direction first**, reconcile data, then plan failback as its own change.
9. Post-incident report → 8.6 → 10.1. Check the notification duties with Compliance (regulator, customers, PDPA) while the clock is running, not afterwards.

## Change check (6.3 / 8.1) — run on every infra or CI/CD change

Planned changes are the commonest way a working DR stops working.

- [ ] Does it change an RTO, RPO, dependency, node, port, host name, certificate or login?
- [ ] Does DR get the same change (manifest, secret, image, schema, firewall, cron)? How is that checked?
- [ ] Does anything now run at **both** sites that must run at one (scheduler, CRL job, report sender, sync job)?
- [ ] Does rollback still work (image kept, schema reversible, snapshot off the node)?
- [ ] Fault tolerance **during** the window stated (e.g. etcd 4→3 is briefly 3 of 4)?
- [ ] Runbook, diagram, asset list, call tree updated? Retest needed?
- [ ] CRF has a BCMS line: *CBF affected / RTO impact / fallback / who can abort*

---

## Skill map (who does the real work)

| BCMS need | Skill |
|---|---|
| Cluster, etcd, PV, drain, node recovery (8.3/8.4) | `certified-kubernetes-admin` |
| Rebuild apps from Git, image digest, rollback, DC/DR overlays (8.3/8.4) | `trustgate-gitops-cicd` |
| Change request + approval record (6.3/8.1) | `infra-change-request-form` |
| Rebuild an MTSA service from a package (8.3) | `mtsa-container-packaging` |
| Version check, secret check, redeploy of a vendor image (8.4/8.6) | `tgekyc-liveness-deployment-checklist` |
| Architecture + failover sequence diagrams (4.4/8.4) | `mermaid-diagrams` |
| Post-recovery functional tests: signing | `mygpki-signing`, `signing-labs`, `xml-signing` |
| Post-recovery functional tests: SOAP / REST | `soap-ws-integration`, `wildfly-soap-ws`, `springboot-restful` |
| Health endpoints, timeouts, graceful degradation, automated smoke tests (8.3/8.5) | `springboot-restful`, `laravel-php-skills`, `pest-testing` |
| Desktop app hang / crash evidence: dumps, async calls (8.6/10.1) | `dotnet-native-crash-diagnosis`, `async-wpf-patterns` |
| Design a new strategy before building (8.3) | `brainstorming` |
| Drill status page / KPI dashboard (9.1) | `frontend-design`, `tailwindcss-development`, `dataviz` |
| Evidence before claims (7.5/9.1) | `verification-before-completion` |
| Track actions to closure (10) | `manage-project`, `save-memory` |
| Not related to BCMS | `hedge-fund-analysis`, `position-size-calculator`, `moomoo-api-trading`, `image-compression` |

---

## Mandatory Rules

1. **Never invent** an RTO, RPO, date, drill result, approval or name. Use `TBC` + owner.
2. **Never run** failover, failback, restore, delete, scale or `kubectl apply`. Prepare the command, its check and its rollback; Dejul / infra runs it.
3. **Never restore over a live system** to test a backup. Restore to an isolated namespace / host with jobs suspended and outbound mail, SFTP and callbacks blocked.
4. **Replication is not backup.** A delete or ransomware replicates too. Every critical store needs a point-in-time copy that the production credentials cannot delete.
5. **A backup without a restore test is not a backup.** A backup job without a *staleness* alert is not monitored.
6. **No secrets or personal data** in BCMS evidence; mask before saving. Never repeat a credential found in a file: report its location only.
7. **The memory repo is public.** Company documents, IPs, gaps and drill details stay in `private/`. Never move them into `references/`, `projects/`, session memory or a commit. Training slides are copyrighted: paraphrase only.
8. Say *conforms*, *gap* or *not verified*. Only a certification body can say *certified*.
9. Legal and regulatory deadlines: flag them, then Compliance confirms. Do not state them as settled.

## Edge Cases

| Situation | Behaviour |
|---|---|
| Asked for RTO of an app with no BIA | Draft from the BIA form with Dejul as *proposal*, owner must approve |
| RTO shorter than what the tools deliver | Report the gap with both numbers; options = better strategy, or business changes the RTO. Never quietly lower the target |
| Drill "passed" but only replication was tested | Say so: data reached DR ≠ service ran at DR ≠ users reached DR |
| Drill failed | Good evidence if recorded. Raise the NC, fix, **retest**, keep both records |
| Vendor / customer-hosted service | Outsourced process (8.1) + supplier evaluation (8.6): SLA, contact, their drill evidence |
| Pilot environment | Normally out of scope unless a CBF depends on it (e.g. a shared IdP or DB) — check |
| Auditor asks something unknown | "I will show you the record", never guess; note it as an action |
| `private/` missing (new PC) | Continue with the generic method, tell Dejul the context file is not here |

## Level History

- **Lv.1** (2026-11-24) — Built from the ISO 22301:2019 BCMS Understanding & Implementing course (25-26 Nov 2026) and general DevOps practice; organisation details live in `private/`. Update after the class with the trainer's answers and the group-work templates.
