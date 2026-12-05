<!-- AUTO-GENERATED FROM server/src/config/wardHealth.config.ts — DO NOT EDIT MANUALLY -->

| Input | Unit | Source | Normalisation | Weight | Why That Weight |
| --- | --- | --- | --- | --- | --- |
| Resolution Rate | % | `Complaint.countDocuments({ ward, status: { $in: ['resolved', 'verified_resolved'] } }) / totalComplaints` | `total > 0 ? round((resolved / total) * 100) : 100, clamped [0, 100]` | 0.30 | Primary municipal accountability outcome measuring share of reported civic issues closed. |
| SLA Compliance | % | `Complaint.countDocuments({ ward, 'sla.breached': true }) / totalComplaints` | `total > 0 ? max(0, round(((total - breached) / total) * 100)) : 100` | 0.25 | Enforces statutory Citizens Charter deadlines and deters stalled repair queues. |
| Resolution Speed | hours (mean) | `mean(resolvedAt - createdAt) across up to 100 resolved complaints in ward (default 24h when n=0)` | `max(10, min(100, round(100 - (avgHours / 72) * 40)))` | 0.15 | Benchmarks mean turnaround against a 72h target while clamping extreme tail delays at 10. |
| Backlog Control (Low Pending Ratio) | % | `Complaint.countDocuments({ ward, status: { $in: ['pending', 'resolution_submitted', 'awaiting_citizen_verification'] } }) / totalComplaints` | `total > 0 ? max(0, round(100 - (pending / total) * 100)) : 100` | 0.15 | Penalises unresolved intake backlog waiting in triage or verification queues. |
| Repair Quality (Low Reopening Ratio) | % | `Complaint.countDocuments({ ward, status: 'reopened' }) / totalComplaints` | `total > 0 ? max(0, round(100 - (reopened / total) * 100 * 5)) : 100` | 0.10 | Applies a 5x penalty multiplier to deter superficial or false closures rejected by citizens. |
| Hazard Load (Low Critical Ratio) | % | `Complaint.countDocuments({ ward, priority: 'critical' }) / totalComplaints` | `total > 0 ? max(0, round(100 - (critical / total) * 100 * 2)) : 100` | 0.05 | Applies a 2x penalty for high-severity public safety hazards without dominating routine volume. |
