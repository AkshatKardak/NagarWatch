# NagarWatch Demo Seed

Populates MongoDB with **6 Indian municipal wards** and **200 realistic civic complaints** in one command:

```bash
npm run seed
```

### Seeded Distribution
- **6 Wards**: Ward A (Colaba & Fort), Ward H/West (Bandra West), Ward 4 (Kothrud), Ward K/West (Andheri West), Ward S (Bhandup & Powai), Ward M/East (Govandi & Mankhurd)
- **200 Complaints** with realistic timestamps (1–45 days ago, including RTI-eligible `> 30d` cases), covering:
  - `verified_resolved` and `resolved` closures
  - Breached SLA timers (`sla.breached: true`, Level 1 & Level 2 escalations)
  - Paused SLA timers (`awaiting_citizen_verification`, `sla.paused: true`)
  - Resolved-with-photo-rejected / reopened repairs (`status: "reopened"`, `verification.status: "REJECTED"`)
  - Active `in_progress` and `pending` complaints
- **CPWD Contractors & Demo Accounts**: Enlisted contractors and citizen/officer/admin demo records.
