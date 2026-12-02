# ISO 22301:2019 clause by clause, with the DevOps evidence

Own-words summary. The wording of the standard itself wins; check the real copy before quoting it to an auditor. Clauses 1-3 have no requirements; 4-10 are auditable. PDCA: 4-7 Plan, 8 Do, 9 Check, 10 Act. Amendment 1:2024 adds climate change to 4.1 / 4.2 (is it a relevant issue? do interested parties ask for it?).

Guidance family: ISO 22313 (using 22301), ISO/TS 22317 (BIA), ISO/TS 22331 (strategy), ISO/TS 22332 (plans and procedures), ISO/TS 22318 (supply chain), ISO/TS 22330 (people), ISO 22300 (vocabulary), ISO 19011 (auditing).

## Contents
- [4 Context](#4-context) · [5 Leadership](#5-leadership) · [6 Planning](#6-planning) · [7 Support](#7-support)
- [8 Operation](#8-operation) · [9 Performance](#9-performance-evaluation) · [10 Improvement](#10-improvement)
- [Audit trail to rehearse](#audit-trail-to-rehearse) · [ISO 27001 link](#link-to-iso-270012022)

## 4 Context

| Clause | Output | DevOps contribution / evidence | Auditor will ask |
|---|---|---|---|
| 4.1 issues | Internal/external issues register (SWOT, PESTLE): issue, threat, impacted asset, opportunity, short action, long plan | Single points of failure, EOL software, one-person knowledge, disk/capacity limits, single provider, ransomware, flood at DC, power, climate | "How did this issue become a risk?" |
| 4.2 interested parties | Register + legal/regulatory register | SLA and contract uptime, licence conditions, CP/CPS duties, breach-notification duties, customers asking for DR evidence | "Which need is met by which control?" |
| 4.3 scope | Scope statement: products, sites, departments, dependency assets, justified exclusions | Name clusters, DC, DR, cloud, registries, HSM; say whether pilot is in or out | "Why is X excluded? Does a CBF depend on it?" |
| 4.4 BCMS | Manual, process map (owner, input, output, KPI) | Process owners for backup, DR sync, drill, change, monitoring | "Show how BIA output reaches the DRP" |

Dependency assets to list: hard copy, soft copy, hardware, software, infrastructure + utilities, people, process, services.

## 5 Leadership

| Clause | Output | DevOps contribution / evidence |
|---|---|---|
| 5.1 | Commitment checklist a-h, budget, sponsor | Costed options for DR (what RTO each buys) so management can decide |
| 5.2 | Signed BC policy, communicated, reviewed | Team has read it and can say what it means for them |
| 5.3 | RRA matrix, appointment letters, deputies | IT DR lead + deputy; who may invoke DR, fail back, accept data loss. Responsibility = does; authority = decides |

## 6 Planning

| Clause | Output | DevOps contribution / evidence |
|---|---|---|
| 6.1 | Risks and opportunities **to the BCMS itself** (no budget, no DR tester, docs stale). Disruption risks are 8.2.3 | Keep the two registers apart |
| 6.2 | SMART objectives + plan (what, resources, who, when, how evaluated) | e.g. "Restore signing at DR to MBCO within RTO x, proven in two drills a year" |
| 6.3 | Change request: purpose + consequences, integrity, resources, responsibilities | The *Change check* in SKILL.md, CRF with BCMS line |

## 7 Support

| Clause | Output | DevOps contribution / evidence |
|---|---|---|
| 7.1 | Resource plan | DR capacity vs MBCO, licences valid at DR, spare disks, bastion/VPN seats |
| 7.2 | Competence matrix, training and effectiveness | Two people able to do each recovery; evidence = drill record, not only a certificate |
| 7.3 | Awareness: policy, contribution, implication, own role | Any engineer can answer "what do you do when DC is gone?" |
| 7.4 | What / when / whom / how / who | On-call and escalation list, status templates, **a channel that survives DC loss** |
| 7.5 | Master list, versions, approval, retention | Runbook in Git **plus offline copy**; Git server may be inside the failed DC |

Document levels: L1 manual/policy/plan, L2 procedure, L3 record. Every record traces to a procedure and a clause.

## 8 Operation

### 8.1 Operational planning and control
Criteria for each process, control to them, keep information, control planned and unplanned changes, control outsourced processes and supply chain. Three ways (mix allowed): documented procedures, a risk champion per department, other controls (workflow, KPI, SLA).
*DevOps:* backup schedule with pass criteria, restore-test calendar, DR-sync criteria, change window rules, supplier list.

### 8.2 BIA and risk assessment
8.2.1 processes, reviewed at planned intervals and on significant change. 8.2.2 BIA: impact types and criteria, activities that support products/services, impact over time, time frame where impact becomes unacceptable (MTPD), prioritised time frame within it at minimum capacity (RTO/MBCO), prioritised activities, resources and dependencies. 8.2.3 RA: identify, analyse, evaluate which need treatment.
*Auditor:* "Who set this RTO? Show impact over time. Where are the supplier contacts?" Method in `bia-ra-bcss.md`.

### 8.3 Strategies and solutions
8.3.2 identify options before / during / after: protect, reduce likelihood, shorten, limit impact, provide resources. 8.3.3 select: meets time frame and capacity, risk appetite, cost vs benefit. 8.3.4 resources: people, information and data, premises and utilities, equipment, ICT, transport, finance, partners and suppliers. 8.3.5 implement **and maintain** so it can be activated.
*DevOps:* tech choice table with measured RTO/RPO, approval, owner, maintenance proof.

### 8.4 Plans and procedures
8.4.2 response structure (teams with roles, deputies, thresholds). 8.4.3 warning and communication (detect, alert, inform, record decisions, keep comms available). 8.4.4 plans: purpose, scope, objectives, activation criteria, roles, steps, resources, dependencies, communication, stand-down, reporting. 8.4.5 recovery: return from temporary measures to normal.
*DevOps:* DRP + runbooks, invocation trigger, call tree, **failback runbook** (8.4.5 is the one usually missing).

### 8.5 Exercise programme
Consistent with objectives, realistic scenarios, builds teamwork and competence, over time validates all strategies, formal post-exercise report, reviewed for improvement, at planned intervals and on significant change.
*DevOps:* yearly calendar: tabletop → component restore → single-app swing → full site. See playbook.

### 8.6 Evaluation
Suitability, adequacy, effectiveness of BIA, RA, strategies, plans; via review, exercise, tests, post-incident; suppliers and partners too; legal compliance; update in time. At planned intervals, after an incident or activation, on change.
*DevOps:* every incident review has a line "what in the BCMS changes?".

## 9 Performance evaluation

| Clause | Output | DevOps contribution |
|---|---|---|
| 9.1 | What, how, when, who, analysed by whom; records | KPI set in `templates.md`; monitoring export as source, not a typed number |
| 9.2 | Audit programme, plan, checklist, NC/OFI, report; auditors independent of the work | Never audit your own area. As auditee: show records, answer only what is asked |
| 9.3 | Inputs a-k, decisions with owner and due date | One page: KPI result, drills, incidents, open NCs, change needs, resource asks |

9.3.2 inputs: previous actions; issue changes; performance trends (NC, monitoring, audit); interested-party feedback; need for BCMS change; procedures/resources to improve; BIA + RA information; output of 8.6; risks not addressed before; lessons from near misses and disruptions; improvement opportunities. Common finding: minutes list the agenda with no decision, owner or date.

## 10 Improvement
10.1 react → evaluate cause (and similar cases) → act → review effectiveness → change the BCMS if needed; keep nature, actions, results. Close only after the **effectiveness check**. 10.2 continual improvement of suitability, adequacy, effectiveness (works even with no NC).
Good root cause = something you can change: "runbook written for a single site; no rule to review DR when RTO changes", not "human error".

## Audit trail to rehearse

Pick one prioritised service and walk it, document in hand, under 10 minutes:

1. BIA record → how was the RTO decided, who approved?
2. RA / RTP → which risk threatens it, which treatment, is it done?
3. BCSS → which solution meets the RTO; RPO it really gives?
4. DRP / call tree → who invokes, deputy, is the contact list current?
5. Exercise report → last date, target vs actual, what was not tested?
6. NCCA register → finding fixed and effectiveness checked?
7. Change record → last change to this service; was DR updated?

Break in the chain = likely finding. Frequent ones for IT: RTO equals MTPD; DR never carries users; restore test not recorded; contact list old; only one competent person; asset list misses Kubernetes / registry / CI; runbook stored only in the failed site; monitoring alerts on failure but not on silence; evidence text does not match the screenshot; failback not planned.

## Link to ISO 27001:2022
Reuse evidence, do not duplicate: A.5.29 security during disruption, **A.5.30 ICT readiness for business continuity**, A.8.13 backup, A.8.14 redundancy, A.5.24-5.28 incident management, A.5.9 asset inventory, A.5.19-5.23 suppliers and cloud, A.8.32 change management, A.8.6 capacity, A.8.15-8.16 logging and monitoring, A.8.17 clock sync, A.7.5/7.11/7.12 environment, utilities, cabling. Security controls (encryption, access, logging, WAF) must stay on at DR.
