# BIA, risk assessment and strategies (8.2 - 8.3)

## 1. BIA in six steps

1. **Register** the business function and its activities, with an owner from the business.
2. **Impact areas**: financial, operational, legal/regulatory, image, health and safety, environment. Add *trust* for a CA (relying parties cannot validate).
3. **Time points**: the same set for every function. Suggested for online services: 15 min, 30 min, 1 h, 2 h, 4 h, 8 h, 1 d, 2 d, 3 d, 1 wk.
4. **Score** each area 1 (minor) to 5 (unacceptable) at each point, as if the outage lasted that long. Scores never go down over time.
5. **Set** MTPD, RTO, MBCO, RPO. Rank.
6. **Carry** into RA and BCSS.

### Reading rule used in class
- **MTPD** = first time point where **any** area reaches 5.
- **RTO** = first time point where any area reaches 4.
- Use the single worst area, not the total. The total is for ranking only.

**Trap:** if a score jumps from 3 to 5, the "first 4" does not exist before MTPD. Take the last time point **before** MTPD as the ceiling, and add a time point between. If both land on the same point the RTO has no margin.

### Worked example (illustration, not real values)

Online certificate status service:

| Area | 15m | 30m | 1h | 2h | 4h | 8h |
|---|---|---|---|---|---|---|
| Financial | 1 | 1 | 2 | 2 | 3 | 4 |
| Legal | 1 | 2 | 2 | 3 | 4 | 5 |
| Image | 1 | 2 | 3 | 4 | **5** | 5 |
| Operational | 1 | 2 | 3 | 4 | 4 | 5 |
| Total | 4 | 7 | 10 | 13 | 16 | 19 |

MTPD = 4 h (image 5). RTO = 2 h (first 4). MBCO = status answers for already-issued certificates; new issuance may wait. RPO = 0 for revocations (a lost revocation is a trust failure), larger for logs.

### Questions that get honest answers
- "Nobody notices until...?" "Who phones first, and after how long?"
- "Can customers retry later, or is the transaction lost?"
- "Is there a date when it is worse?" (month end, filing deadline, tender closing) → give a peak and a normal value
- "What do you do by hand today if the system is down?"
- "If we came back with yesterday's data, what breaks?" → RPO
- "How long to clear the backlog?" → belongs inside MTPD

### RPO per data store (DevOps part)

| Data store | Question | Note |
|---|---|---|
| Transaction DB | Is replication sync, semi-sync or async? What lag at peak? | RPO 0 claims need sync proof, not only "a replica exists" |
| Files / NAS | Sync interval + transfer time | RPO = interval + duration, worst case just missed |
| Keys / HSM | Backup HSM, cloned partition, quorum | Generation without backup = infinite RPO |
| Secrets / config | Same version at DR? | Often copied by hand |
| Images | Same digest pullable at DR? | Also affects rollback |
| Git, CI variables | Mirror vs full backup | Repos alone are not an instance |
| Logs / audit trail | Legal retention | Loss can be a compliance failure |
| In-flight queue / jobs | Resume, replay, or lost? Duplicates? | Needs idempotency |

### Dependency map (do for each CBF)

```
user → DNS → LB/WAF → ingress → app → DB / cache
                          │       ├─ secrets, config, TLS certificates
                          │       ├─ HSM partition + activation quorum
                          │       ├─ NAS / object storage
                          │       ├─ IdP / OIDC, SMTP, SMS, TSA, NTP
                          │       └─ third party APIs, customer allow-lists
platform: Kubernetes API + etcd, storage class, registry, Git, CI, Argo CD, monitoring
people: who, deputy, remote access, quorum holders
site: power, cooling, link DC-DR, internet, physical access
```
Mark each: **hard** (stops the service) or **soft**; same site or both; owner; RTO; last tested. Customer firewall allow-lists and pinned certificates at the DR address are the classic surprise.

## 2. Risk assessment (8.2.3)

Assess the critical assets found by the BIA. Formula `T = L × I`. Class scale 3×3 (some slides show 5×5 — pick one, document it):

| | Likelihood | Impact: downtime | Impact: money (sample) | Impact: legal |
|---|---|---|---|---|
| 1 Low | > 5 years | < 1 day | < RM10k | none |
| 2 Medium | 1-5 years | 1-3 days | RM10k-100k | regulatory notice |
| 3 High | yearly or more | > 3 days | > RM100k | legal action / key customer lost |

Take the **highest** of the impact areas. 1-3 Low: accept + monitor. 4-6 Medium: treat, owner + date. 7-9 High: treat now, escalate. Thresholds are organisation decisions. For a service with an RTO in hours, "1-3 days = medium" hides real risk: propose an impact scale tied to RTO (Low < RTO, Medium RTO-MTPD, High > MTPD).

Likelihood comes from evidence: incident log, alert history, supplier record. If it happened this year, it is 3.

### DevOps risk library (starting list, score with local evidence)

| Threat | Vulnerability | Consequence | Typical treatment |
|---|---|---|---|
| DC loss (power, flood, fire, link) | Single active site | All CBFs down | Warm DR, tested swing |
| Storage latency / disk failure | etcd, DB and storage share a disk | API timeouts, lost quorum | Separate disk, latency alert, snapshots off node |
| etcd quorum loss | Even member count, members in one room | Cluster control lost | Odd count, off-node snapshot, restore drill |
| Ransomware / admin mistake | Replica follows the delete | Data gone at both sites | Immutable / offline copy, separate credentials |
| Bad release | No gate, no scan, rollback image pruned | Outage, cannot roll back | Approval, digest promotion, keep referenced images |
| Registry loss | Single replica, not mirrored | Pods cannot start at DR | Mirror, pre-pull, verify digests |
| Git / CI loss | Runbook and manifests inside it | Cannot rebuild | Mirror + full backup + offline copy |
| Certificate / licence expiry | No expiry alert | Instant outage | Alert at 60/30/14/7 days, DR included |
| HSM failure / quorum absent | One unit, few custodians | No signing, no CRL | Spare, backup HSM, quorum roster + deputies |
| CRL/OCSP not refreshed | Job runs at one site or silently fails | Validation fails for everyone | Freshness alert well before nextUpdate |
| Hard-coded host / IP / API key | Config in image | Cannot move site | Externalise, test at DR |
| Job runs twice | Cron active at both sites | Duplicate mail, SFTP, billing, serials | Single-active guard, suspend at standby |
| Silent sync failure | Alert on error only | Stale DR found during disaster | Staleness alert |
| Key person leaves | Undocumented steps | RTO missed | Two-person rule, runbook, drill by deputy |
| Provider / SaaS outage | Single provider | Feature down | Fallback path, SLA, degrade gracefully |
| Maintenance side effect | Client compatibility not tested (TLS, HTTP version, headers) | Some customers cut off | Pre/post probe set, customer notice, rollback |
| Capacity | DR smaller than DC, requests unset | DR comes up but falls over | Size to MBCO, load test |
| Split brain | No fencing | Divergent data | Fence step, quorum, runbook |
| Native / driver crash on client | No dump, no logs | Cannot diagnose | Dump collection, bitness checks |

### Treatment: 4T
**Terminate** (stop the activity) · **Transfer** (insurance, outsource; accountability stays) · **Treat** (control) · **Tolerate** (accept within criteria, signed). RTP columns: risk, 4T, control, owner, due, monitoring method + frequency, residual L×I, accepted by. Residual risk that happens = a disruption = why the plan exists.

## 3. Strategies and solutions (8.3)

Select with three tests: **activates inside the RTO?** **gives the RPO?** **capacity ≥ MBCO?** Then risk, cost, people needed at 3 a.m.

| Tier | Recovery idea | Typical RTO | Typical RPO | Notes |
|---|---|---|---|---|
| 0 | Active-active both sites | seconds-minutes | ~0 (sync) | Needs conflict-free design; best for read/validate paths |
| 1 | Hot standby, auto failover | minutes | ~0-seconds | Fencing essential |
| 2 | Warm standby, manual swing | 30 min-4 h | minutes | Common fit; the human decision is the slow part |
| 3 | Pilot light: data replicated, apps scaled to 0 | 1-8 h | minutes-hours | Needs image + secret + capacity proof |
| 4 | Backup + rebuild from Git | 4 h-2 d | backup interval | Only honest after a timed restore |
| 5 | Manual workaround | varies | n/a | Paper form, queue and replay; keep for every CBF |

Ranges are typical, **not** a claim for any system. Replace with RTA/RPA from a drill.

Alternatives for every resource: people (cross-train, contract), place (remote, DR, rental), power (UPS, genset, dual feed), tools (spare, rental, SaaS), information (off-site, offline copy), supplier (dual source), process (manual, reduced service), funds (emergency fund, insurance).

Decision record: options considered, RTO/RPO/capacity each, cost, chosen, rejected why, approved by, date, how maintained, next test. "To decide" with no owner is a finding.
