# BCMS templates (English output)

Header for every document: `Doc no | Title | Version | Owner | Prepared / Reviewed / Approved + date | Next review | Classification`. Unknown = `TBC — owner`.

## 1. BIA register (one per function)

| Field | Value |
|---|---|
| Function / CBF | |
| Business owner (approves RTO) | |
| Products/services supported, customers, SLA | |
| Peak dates | |
| MTPD / RTO / MBCO / RPO | |
| Workaround + how long it holds | |
| Backlog clearing time | |
| Priority | |

| Impact area | 15m | 30m | 1h | 2h | 4h | 8h | 1d | 2d | 3d | 1w |
|---|---|---|---|---|---|---|---|---|---|---|
| Financial | | | | | | | | | | |
| Operational | | | | | | | | | | |
| Legal / regulatory | | | | | | | | | | |
| Image / trust | | | | | | | | | | |
| Safety / environment | | | | | | | | | | |

Dependencies: `resource | type (people/ICT/site/supplier/data) | hard/soft | owner | RTO | RPO | site | contact | last tested`
Check: scores rise only; RTO < MTPD; RTO ≥ slowest hard dependency; owner signed.

## 2. Risk assessment + treatment

`ID | CBF/asset | threat | vulnerability | consequence | existing control | L | I | T | rating | 4T | action | owner | due | monitor method/frequency | residual T | accepted by`

## 3. Strategy decision record (BCSS)

```
CBF: ____  MTPD __ RTO __ RPO __ MBCO __
Option | time to activate | RPO given | capacity | cost | people needed | risk | decision + why
Chosen: ____ approved by ____ date ____   Maintained by ____ how ____   Next test ____
```

## 4. DRP / service recovery card (keep to 2 pages)

```
Service ____  Version ____  Owner ____  Deputy ____  Offline copy at ____
RTO __ RPO __ MBCO __ | Last RTA __ RPA __ (date, drill no.)
Invoke when: ______ (RTO minus tested recovery time)   Authority: ____ / deputy ____
Dependencies in start order: 1__ 2__ 3__
Access needed: ____ (deputy tested on ____)
FENCE:    step | command | check | rollback
RECOVER:  step | command | expected output | max time | rollback
VERIFY:   technical ____  business transaction ____
CUTOVER:  DNS/LB ____ TTL ____
SINGLE-SITE JOBS to enable/suspend: ____
COMMS: template ____ who sends ____
FAILBACK: link   STAND-DOWN: who ____
Known traps: ____
```

## 5. Call tree

`Order | Role | Primary | Deputy | Channel 1 | Channel 2 | Call by (min) | Reached at`
Store real numbers only in the controlled document. Never in this skill or the repo.

## 6. CMT status report (4 lines, every 30 min)

```
[hh:mm MYT] Incident no ____ | Elapsed __ of RTO __ / MTPD __
Down: ____ (CBF, customers affected)   Working: ____
Options: A ____ (time, data loss)  B ____ (time, data loss)
Recommend: ____   Decision needed by hh:mm   Next update hh:mm
```

## 7. Exercise programme

`No | Level | Scenario | CBFs | Objectives | Teams | Month plan | Actual | Report no | Result | Open actions`
Over the cycle every strategy and every critical CBF must appear at least once, and one drill led by a deputy.

## 8. Exercise plan

Objectives (measurable) · scope and **out of scope** · scenario + injects · roles (controller, observer, scribe, players) · targets · safety: abort criteria, production impact, rollback, customer notice, CRF no · data: dummy only, clean-up · evidence list · approval.

## 9. Post-exercise report

```
EX-____  Title ____  Type L__  Date ____ (MYT)  Environment ____
Objective | Target | Actual | Met?
CBF | RTO | RTA | RPO | RPA | MBCO reached?

Timeline (DC host time / DR host time / NTP offset)
T0 disruption | detected | decided | fenced | data promoted | apps up | verified | traffic moved = T1
Detect __ + Decide __ + Recover __ + Verify __ + Cutover __ = RTA __

What was tested: ____     What was NOT tested: ____
Worked: ____   Did not work: ____   Surprises: ____
Data check: method ____ (sha256/rowcount) result ____
Clean-up done: ____ (dummy accounts/files removed, access closed)
Findings: no | NC/OFI | description | root cause | action | owner | due | retest
Conclusion: plan suitable / adequate / effective? ____
Participants ____ Prepared ____ Reviewed (BCM coordinator) ____ Approved ____
Attachments: list, masked, file hash
```

## 10. Restore test record

`RT-__ | store | copy date (random) | size | start | end | RTA | newest record time → RPA | checks | result | tester | copy destroyed at | reviewer`

## 11. KPI sheet (9.1)

| KPI | Formula | Source | Target (proposal) |
|---|---|---|---|
| Service availability | uptime / total | external probe | per SLA |
| RTA vs RTO | RTA ≤ RTO drills / all drills | drill reports | 100 % |
| RPA vs RPO | same | drill / restore tests | 100 % |
| Backup success | good / scheduled | job metrics | ≥ 99 % |
| Last-good-backup age breaches | count | staleness alert | 0 |
| Restore tests on plan | done / planned | RT records | 100 % |
| DR drift | services with different digest | readiness check | 0 |
| Exercises on plan | done / planned | programme | 100 % |
| Call tree reach in 30 min | reached / total | call log | ≥ 95 % |
| Deputy-capable recoveries | with 2 proven people / all | competence matrix | 100 % |
| NC closed on time | closed by due / due | NCCA | ≥ 90 % |
| CRL published before nextUpdate | on time / due | CRL log | 100 % |
| Changes with DR check done | yes / all prod changes | CRF | 100 % |

Every "not achieved" needs a reason and an action.

## 12. NC / corrective action and CAR answer

```
Finding: ____ Clause ____ Evidence ____ Grade ____
1 Correction (now): ____ date
2 Extent: other systems with the same issue? ____
3 Root cause (5 whys, end at something we control): ____
4 Corrective action: ____ owner ____ due ____
5 BCMS change (BIA/RA/DRP/monitoring/procedure): ____
6 Effectiveness check: how ____ when ____ result ____
Closed by ____ (after 6, not after 4)
```
Writing a finding as auditor: requirement + what was found + objective evidence, one line each, no opinion. NC = requirement not met. OFI = met, could be better, no corrective action required.

## 13. Change request BCMS block (add to the CRF "Impact"/"Note")

```
CBF affected: ____   RTO/RPO impact: none / ____
Fault tolerance during window: ____   Abort criteria + who: ____
DR updated the same way: yes / no (by ____)   Rollback tested: ____
Documents to update: BIA [] RA [] DRP [] diagram [] asset list [] call tree []
Retest: ____
```

## 14. Supplier / partner evaluation

`Supplier | service | CBF | hard/soft | their RTO/RPO | SLA | BC plan seen? | last test evidence | 24/7 contact | alternative | exit plan | score | next review`

## 15. Management review one-pager (DevOps input)

KPI table (trend) · drills done/planned + RTA vs RTO · incidents and near misses · open NC/OFI with age · risks not assessed before · changes since last review that touch DR · supplier results · resource ask (option, cost, what RTO it buys) · decision wanted.

## 16. Evidence index

`Clause | Evidence | Doc/record no | Date | Owner | Location | Offline copy | Retention | Masked?`
Prepare this before any audit; it is the fastest way to find a gap.

## 17. Customer / regulator line (CCT sends, DevOps supplies facts)

*We are experiencing a disruption affecting [service] since [time MYT]. [What still works]. We have activated our continuity plan. Next update at [time].* No cause until confirmed, no blame, no promise of time without CMT approval.
