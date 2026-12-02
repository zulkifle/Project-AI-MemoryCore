# DevOps playbook for BCMS (8.3 - 8.6)

Jessy prepares; Dejul / infra executes. Replace `<...>`. Commands marked **[RO]** are read-only; **[CHANGE]** alters a system and needs an approved CRF and a rollback.

## Contents
1. [Layer by layer](#1-layer-by-layer) 2. [Backup and restore test](#2-backup-and-restore-test) 3. [DR readiness check](#3-dr-readiness-check) 4. [Failover](#4-failover) 5. [Failback](#5-failback) 6. [Exercises](#6-exercises) 7. [Monitoring](#7-monitoring) 8. [CA / PKI specifics](#8-ca--pki-specifics) 9. [CI/CD and GitOps](#9-cicd-and-gitops) 10. [People](#10-people) 11. [Failure patterns](#11-failure-patterns-to-design-against)

## 1. Layer by layer

| Layer | Continuity control | Proof to keep |
|---|---|---|
| Site / power | DC + DR, UPS, genset, dual feed, fire, flood | Provider test certificates |
| Network | Dual ISP, DC-DR link, firewall rules both ways, VPN/bastion to DR not through DC | Port matrix tested from both sides |
| DNS / LB / WAF | Low TTL on swing names, config mirrored, certificates at DR | `dig` TTL, config diff, curl via DR |
| Kubernetes | Odd etcd members, snapshots off node, node loss tolerated, requests/limits, PDB, anti-affinity | Node drain test, snapshot restore test |
| Storage | Replicated volumes, off-cluster backup, `Retain` on data PVs, prune protection | Restore test, replica health |
| Database | Cluster across failure domains, PITR (binlog), nightly dump, encrypted off-site | Lag graph, timed restore, row-count/checksum |
| Files / NAS | Sync + versioned backup | Checksum compare DC vs DR |
| Secrets / config | Same at DR, not in Git plaintext, sealed copy offline | Hash compare without printing values |
| Images | Digest pinned, mirrored to DR, referenced tags never pruned | Pull-by-digest at DR |
| Apps | Readiness/liveness, timeouts, retry, degrade, no hard-coded host | Smoke test at DR |
| Identity | IdP reachable when DC is down, break-glass account | Login test at DR |
| Observability | Alerts still reach people if DC dies; external probe | Test page at night |
| Time | NTP at both sites | Offset check (signatures and TSA depend on it) |

**Single replica is not automatically wrong.** It is a decision: if reschedule time + start time fits the RTO, write that down. A pod on node-local storage does not reschedule.

## 2. Backup and restore test

Policy per store: what, how often, type, encryption, retention, location, owner, **last restore test**. 3-2-1-1-0: 3 copies, 2 media, 1 off-site, 1 immutable/offline, 0 errors on restore.

**Restore test procedure**
1. Pick a **random** copy, not the newest.
2. Isolated target (separate namespace/host). Suspend CronJobs, scale senders to 0, block mail/SFTP/webhooks.
3. Start the clock. Fetch, decrypt, restore, start.
4. Verify: row counts, checksum, latest record time (gives **RPA**), app login, one business transaction, secrets decrypt.
5. Stop the clock (**RTA**). Record, compare with target.
6. Destroy the copy (it is production data), record that too.

| Store | Verify command idea | Watch for |
|---|---|---|
| MySQL/MariaDB | `SELECT COUNT(*)`, `MAX(created_at)`, `CHECK TABLE`; `SHOW REPLICA STATUS` **[RO]** | charset/collation differences break FKs on restore; user grants missing; a dump piped through `grep` hides errors (check `pipefail` and file size) |
| etcd | `etcdctl endpoint status --cluster -w table`, `snapshot status` **[RO]** | snapshot kept only on the same node; symlinked data dir after cluster reset |
| K8s objects (Velero) | `velero backup get`, `velero restore describe` **[RO]** | PV/PVC often excluded = objects only, no data; NodePort clash; CronJobs wake up at the standby |
| Longhorn / volumes | backup target list, last backup age **[RO]** | replica ≠ backup; hourly backups all at :00 compete with etcd |
| GitLab | project count, branch tips, `gitlab-rake gitlab:doctor:secrets` **[RO]** | restore "works" while the secrets file did not come along, so every CI variable is garbage; same version required |
| HSM | partition list, object count, test sign with a **test** key | backup never restored; quorum absent; firmware mismatch |
| Windows / desktop | installer, signing cert, update feed | code-signing certificate expiry |

## 3. DR readiness check

Run monthly and before any drill. All **[RO]**.

```bash
# same image digest at both sites
kubectl --context <dc> get deploy -A -o jsonpath='{range .items[*]}{.metadata.namespace}/{.metadata.name}{"\t"}{.spec.template.spec.containers[*].image}{"\n"}{end}' | sort > dc.txt
kubectl --context <dr> get deploy -A -o jsonpath='{range .items[*]}{.metadata.namespace}/{.metadata.name}{"\t"}{.spec.template.spec.containers[*].image}{"\n"}{end}' | sort > dr.txt
diff dc.txt dr.txt

# things that must run at one site only
kubectl --context <dr> get cronjob -A -o custom-columns=NS:.metadata.namespace,N:.metadata.name,SUSP:.spec.suspend,LAST:.status.lastScheduleTime

# not healthy at DR
kubectl --context <dr> get pods -A --field-selector=status.phase!=Running,status.phase!=Succeeded
kubectl --context <dr> get applications.argoproj.io -n argocd

# secret present on both sides, compare keys only, never values
kubectl --context <x> get secret <s> -n <ns> -o json | jq -r '.data|keys[]'

# certificate expiry at DR, by address, with the production name
echo | openssl s_client -connect <dr-ip>:443 -servername <fqdn> 2>/dev/null | openssl x509 -noout -dates -issuer

# user path through DR without touching DNS
curl -sS --resolve <fqdn>:443:<dr-ip> https://<fqdn>/<health> -o /dev/null -w '%{http_code} %{time_total}\n'
```

Checklist: images by digest ✓ secrets ✓ configmaps with site-specific values ✓ NFS mounts ✓ DB reachable + lag ✓ HSM ✓ outbound allow-lists (customers, SMS, SFTP) ✓ capacity ≥ MBCO ✓ monitoring ✓ access for **deputy** ✓.

## 4. Failover

| # | Step | Gate / evidence |
|---|---|---|
| 0 | T0 = first symptom. Open log. Scope | Time written |
| 1 | CMT decides; authority named | Decision time. Trigger = RTO − tested recovery time |
| 2 | Tell customers/regulator line via CCT | Message time |
| 3 | **Fence** primary: stop writers, suspend jobs, cut LB, disable one-way mirrors | No writes at DC |
| 4 | Note last replicated transaction / file | **RPA** |
| 5 | Promote DB / storage at DR | Quorum, read-write, no errant transactions |
| 6 | Platform: registry, secrets, IdP, HSM activation | Pull by digest OK, test sign OK |
| 7 | Start apps in dependency order; enable single-site jobs **now** | Ready, smoke test |
| 8 | Verify by real transaction, then switch DNS/LB | External probe green |
| 9 | T1 = MBCO reached. **RTA = T1 − T0** | Compare with RTO |
| 10 | Watch 30 min; status every 30 min | Error rate, latency |
| 11 | Set up protection at the new primary: backups running? | Not running = exposed |

Abort criteria before step 5: primary restored and stable, or DR fails readiness. After step 5 the way back is **failback**, not undo.

## 5. Failback

Treated as a new planned change with its own CRF, never "switch it back".
1. Root cause fixed, DC stable for an agreed time.
2. **Reverse replication** DR→DC and let it catch up. Keep one-way DC→DR mirrors **disabled**: an unconditional mirror overwrites what was done at DR.
3. Compare data: counts, checksums, serial/sequence numbers, file lists.
4. Freeze writes at DR, final sync, fence DR.
5. Promote DC, verify, switch traffic, suspend DR jobs.
6. Re-enable DC→DR replication and its alerts; prove one full cycle.
7. Stand-down by CMT. Report. Close temporary access and firewall openings.

## 6. Exercises

Each type answers a different question. State **what was not tested**.

| Level | Type | Proves | Frequency (proposal) |
|---|---|---|---|
| L1 | Call tree | People reachable | Quarterly |
| L2 | Tabletop | Decisions, roles, plan gaps | Twice a year |
| L3 | Component restore | Backup usable, RTA/RPA | Quarterly per data store |
| L4 | Replication check | Data reaches DR and back | Monthly |
| L5 | Single service swing, internal users | App + dependencies at DR | Twice a year per critical CBF |
| L6 | Full swing with real traffic + failback | End-to-end RTO | Yearly |
| L7 | Unannounced / deputy-led | Not one-person dependent | Yearly |

**Data at DR ≠ service at DR ≠ users on DR.** A file-sync test is L4, not a DR drill.

### Scenario bank
1. DC power gone at 02:00, primary engineer on leave
2. Git server and registry lost together with DC
3. Ransomware deletes volumes and replication copies it
4. HSM will not activate; quorum holder abroad
5. CRL job silent for a day; nextUpdate in 2 h
6. Bad release, rollback image already pruned
7. etcd loses quorum during a disk migration
8. Wildcard TLS certificate expired at DR only
9. Inter-site link cut: both sites think they are primary
10. Maintenance hardens TLS/HTTP handling and one customer's old client is cut off
11. Cron restored at DR sends the customer file twice
12. Cloud/eKYC/SMS provider down all day

Tabletop injects: T+0 alert, T+10 wrong first diagnosis, T+20 customer calls, T+40 key person unreachable, T+60 regulator asks, T+90 DR partially up, T+120 DC comes back by itself (dangerous: who stops it?).

### Evidence quality rules
- Objective, scope, CBF, scenario, participants + roles, target RTO/RPO, approval
- `date` before and after **on both hosts**, NTP offset noted, time zone in the header
- Typed text must match the screenshot (AM/PM, weekday)
- Checksum, not only `ls -l` (`sha256sum` at both ends)
- Real transaction result, masked
- RTA/RPA vs target, pass/fail, what failed, what was not covered
- Lessons, owner, due, retest; signed by participants' lead and BCM coordinator
- Dummy credentials only, removed afterwards and the removal recorded

## 7. Monitoring

| Alert | Why |
|---|---|
| **Age of last good backup / sync** > interval × 2 | Catches silence, host down, suspended CronJob |
| Backup failed / partial | Obvious, but not enough |
| Metrics target down | Otherwise alerts are blind |
| Replication lag > RPO | RPO breach before disaster |
| etcd fsync/commit p99, leader changes, DB size | Early quorum trouble |
| Certificate, licence, CRL `nextUpdate`, OCSP signer expiry | Dated outages |
| PVC / disk > 80 % | Backups fill volumes |
| Argo CD OutOfSync / Unhealthy at **DR** | Drift |
| DC image digest ≠ DR digest | Drift |
| Single-site job active at two sites | Duplicates |
| External synthetic transaction (from outside DC) | Real user view, starts T0 |
| Alert path heartbeat (dead-man) | Alerting itself died |

Log retention must survive the event: ship logs off the failing cluster. A log line that looks like an error on every normal start makes people ignore real ones: fix the label.

## 8. CA / PKI specifics

Priority order is usually **validation before issuance**: relying parties need OCSP/CRL every minute; new certificates can wait.

| Function | Typical continuity thinking | Watch |
|---|---|---|
| OCSP | Active-active, pre-signed responses, CDN | signer expiry, DNS TTL |
| CRL | Publish well before `nextUpdate`, two publication points | job at one site, file served stale by cache |
| Revocation | Manual channel if portal is down; deadline by policy | RPO 0 |
| Signing / DSP | HSM multi-partition, per-site keys | allow-lists of customers, certificate chain at DR |
| TSA | Accurate time, backup signer | NTP; nobody should silently fall back to server time |
| Issuance | Can queue | serial/sequence divergence at two sites |
| Key custodians | Quorum roster, deputies, safe at second site | leaver process updates roster |
| Root / offline CA | Ceremony script, second safe | scheduled CRL of offline CA |

Keys outside the HSM in a DB are recovered with the DB, which also means the DB backup is key material: classify and encrypt it as such. Check CP/CPS, audit scheme and licence conditions with Compliance for exact deadlines.

## 9. CI/CD and GitOps

- **Rebuild test**: from a clean cluster, can Git + registry + sealed secrets bring a service up? Time it.
- Pipeline without cluster credentials, desired state in Git, image by digest: good for 8.3 and for audit trail.
- Release gate for prod (approval or promote the same digest from pilot).
- Cleanup must never delete a digest referenced in Git, at DC or DR.
- Reverting Git does not bring back a deleted image or a migrated schema. Write the DB rollback.
- DR overlay: only site differences (repo URL, replicas, schedulers). Everything else from the same base.
- **One owner per object at DR.** Argo CD with self-heal, a restore tool and a config-sync script fighting over one object gives random results. Document who wins.
- Anything created by hand (Secrets, NFS, imagePullSecret) is the part that will be missing at DR: list it.
- Sites and emergency: how to deploy when Git/CI is down (break-glass, two people, recorded, reconciled after).

## 10. People

- Each recovery: primary + deputy, both have done it.
- Access for the deputy tested, not only granted. Break-glass sealed, rotated after use.
- Contact list: owner, review date, at least two channels, offline copy, joiner/leaver trigger.
- Long incident: shifts after 8 h, one scribe, one commander, hands-on people are not also answering phones.
- Quick card (one page) per service: symptom → first 5 checks → who decides → runbook link + offline location.

## 11. Failure patterns to design against

| Failure pattern | Rule |
|---|---|
| Standby was reachable and someone worked on it | Standby not writable, no user-facing name |
| `kubectl apply` recreated a deleted PVC empty under a running app | Storage manifests separate from workload manifests; `Retain` |
| Restore brought a DC-only CronJob to DR, unsuspended | Label to exclude from backup + suspend modifier + check after every restore |
| Two failed runs filled the volume with archives | Prune **before** creating, not only after |
| A node was off for months and jobs silently stopped | Staleness alerts |
| Secrets did not travel with the restore | Decrypt test is the critical check |
| HA member count even | Odd members; extra member slows writes, adds no tolerance |
| Maintenance changed how the edge treats old clients | Probe set before/after: HTTP/1.0, 1.1, 2, TLS versions, no Host, SOAP, OPTIONS |
| Config read left file handles open on every request | Soak test; resource leaks are availability risks |
| API key hard-coded in source | Cannot rotate in a crisis; externalise |
| First diagnosis came from one log line and was wrong | Reproduce before concluding |
| Docker `restart` served the old image | Rebuild/redeploy explicitly, verify version endpoint |
| Health probe hung on a mail check | Probe only what decides readiness |
