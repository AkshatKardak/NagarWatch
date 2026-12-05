# Worked RTI Application Example (Test-Generated)

Generated automatically by `server/src/__tests__/rtiGeneration.test.ts` using the **Maharashtra RTI Rules, 2005 — Form 'A' [See Rule 3(1)]** schema validator.

## Verified Petition Text

```text
FORM 'A'
[See Rule 3(1)]
FORM OF APPLICATION FOR SEEKING INFORMATION UNDER THE RIGHT TO INFORMATION ACT, 2005
(Maharashtra Right to Information Rules, 2005)

To:
The Public Information Officer (PIO)
Municipal Corporation (Mumbai) — Ward A (Colaba & Fort)

Subject: Application under Section 6(1) of the Right to Information Act, 2005 — Civic Grievance Reference #6b144d2be77fea5e82845d38

1. Full Name of the Applicant: Smt. Sunita Patil
2. Address of the Applicant: B-404, Shanti Nagar, Colaba, Mumbai 400005
   Contact Telephone No.: +91-9876543210

3. Particulars of Information Required:
   (i) Subject matter of information: Unresolved civic grievance (water): "Contaminated drinking water pipeline in Ward A" at Shahid Bhagat Singh Road, Colaba, Mumbai 400005 (Status: pending, Pending: 45 days).
   (ii) The period to which the information relates: From complaint registration date (2026-10-21) to application date (2026-12-05) [45 days pending].
   (iii) Description of the information required:
         (a) Daily progress report and official inspection notes recorded on Grievance #6b144d2be77fea5e82845d38.
         (b) Name, designation, and contact office of the Ward Engineer / officer accountable under the Citizens Charter SLA.
         (c) Recorded written reasons for non-resolution beyond prescribed statutory SLA limits.
         (d) Copy of work order, contractor assignment, and resolution verification records (if any).
   (iv) Whether information is required by post or in person: By Registered Post & Electronic Copy via NagarWatch

4. Below Poverty Line (BPL) Status & Application Fee Details (Rule 3):
   BPL Category: No (Non-BPL applicant)
   Fee Details: Rs. 10/- Statutory Application Fee (Court Fee Stamp / Indian Postal Order / Online Challan under Rule 3).

5. Statutory Notice & Appellate Authority Rights:
   - Under Section 7(1) of the Right to Information Act, 2005, the Public Information Officer is
     mandated to furnish the requested information within thirty (30) days of receipt of this application.
   - In case of non-receipt of information within 30 days or dissatisfaction with the decision,
     the applicant reserves the right to prefer an appeal to the First Appellate Authority under Section 19(1).

Place: Mumbai
Date: 2026-12-05

Yours faithfully,
Smt. Sunita Patil
(Signature of the Applicant)
```

## Validated Schema Payload

```json
{
  "complaintId": "6b144d2be77fea5e82845d38",
  "publicAuthority": "Municipal Corporation (Mumbai) — Ward A (Colaba & Fort)",
  "applicantName": "Smt. Sunita Patil",
  "applicantAddress": "B-404, Shanti Nagar, Colaba, Mumbai 400005",
  "applicantPhone": "+91-9876543210",
  "subjectMatter": "Unresolved civic grievance (water): \"Contaminated drinking water pipeline in Ward A\" at Shahid Bhagat Singh Road, Colaba, Mumbai 400005 (Status: pending, Pending: 45 days).",
  "informationPeriod": "From complaint registration date (2026-10-21) to application date (2026-12-05) [45 days pending].",
  "informationDescription": "(a) Daily progress report and official inspection notes recorded on Grievance #6b144d2be77fea5e82845d38.\n         (b) Name, designation, and contact office of the Ward Engineer / officer accountable under the Citizens Charter SLA.\n         (c) Recorded written reasons for non-resolution beyond prescribed statutory SLA limits.\n         (d) Copy of work order, contractor assignment, and resolution verification records (if any).",
  "deliveryMode": "By Registered Post & Electronic Copy via NagarWatch",
  "feeDetails": "Rs. 10/- Statutory Application Fee (Court Fee Stamp / Indian Postal Order / Online Challan under Rule 3).",
  "isBpl": false,
  "place": "Mumbai",
  "applicationDate": "2026-12-05",
  "daysPending": 45
}
```
