export const FORM_A_MANDATORY_FIELDS = [
  "complaintId",
  "publicAuthority",
  "applicantName",
  "applicantAddress",
  "subjectMatter",
  "informationPeriod",
  "informationDescription",
  "deliveryMode",
  "feeDetails",
  "place",
  "applicationDate",
] as const;

export type FormAMandatoryField = (typeof FORM_A_MANDATORY_FIELDS)[number];

export interface MaharashtraFormAInput {
  complaintId: string;
  publicAuthority: string;
  applicantName: string;
  applicantAddress: string;
  applicantPhone?: string;
  subjectMatter: string;
  informationPeriod: string;
  informationDescription: string;
  deliveryMode: string;
  feeDetails: string;
  isBpl?: boolean;
  place: string;
  applicationDate: string;
  daysPending?: number;
}

export interface RenderedMaharashtraFormAPetition {
  formCode: "Maharashtra RTI Rules, 2005 — Form 'A' [See Rule 3(1)]";
  letter: string;
  fields: MaharashtraFormAInput;
  schemaValid: true;
  validatedAt: string;
}

export class RTIValidationError extends Error {
  public readonly missingFields: string[];

  constructor(message: string, missingFields: string[] = []) {
    super(message);
    this.name = "RTIValidationError";
    this.missingFields = missingFields;
  }
}

export function validateFormAInput(input: Partial<MaharashtraFormAInput>): MaharashtraFormAInput {
  const missingFields: string[] = [];

  for (const field of FORM_A_MANDATORY_FIELDS) {
    const val = input[field];
    if (typeof val !== "string" || val.trim().length === 0) {
      missingFields.push(field);
    }
  }

  if (missingFields.length > 0) {
    throw new RTIValidationError(
      `Missing mandatory Maharashtra Form 'A' RTI field(s): ${missingFields.join(", ")}`,
      missingFields
    );
  }

  return {
    complaintId: input.complaintId!.trim(),
    publicAuthority: input.publicAuthority!.trim(),
    applicantName: input.applicantName!.trim(),
    applicantAddress: input.applicantAddress!.trim(),
    applicantPhone: input.applicantPhone?.trim() || "Not Provided",
    subjectMatter: input.subjectMatter!.trim(),
    informationPeriod: input.informationPeriod!.trim(),
    informationDescription: input.informationDescription!.trim(),
    deliveryMode: input.deliveryMode!.trim(),
    feeDetails: input.feeDetails!.trim(),
    isBpl: Boolean(input.isBpl),
    place: input.place!.trim(),
    applicationDate: input.applicationDate!.trim(),
    daysPending: input.daysPending,
  };
}

const REQUIRED_LEGAL_MARKERS = [
  "FORM 'A'",
  "[See Rule 3(1)]",
  "RIGHT TO INFORMATION ACT, 2005",
  "The Public Information Officer (PIO)",
  "Section 6(1)",
  "Section 7(1)",
  "Section 19(1)",
  "1. Full Name of the Applicant:",
  "2. Address of the Applicant:",
  "3. Particulars of Information Required:",
  "(i) Subject matter of information:",
  "(ii) The period to which the information relates:",
  "(iii) Description of the information required:",
  "(iv) Whether information is required by post or in person:",
  "4. Below Poverty Line (BPL) Status & Application Fee Details (Rule 3):",
  "Place:",
  "Date:",
] as const;

export function validateRenderedFormAPetition(
  letter: string,
  expectedFields: Partial<MaharashtraFormAInput>
): void {
  const missing: string[] = [];

  if (typeof letter !== "string" || letter.trim().length === 0) {
    throw new RTIValidationError("Rendered RTI petition letter is empty", ["letter"]);
  }

  for (const marker of REQUIRED_LEGAL_MARKERS) {
    if (!letter.includes(marker)) {
      missing.push(`marker:${marker}`);
    }
  }

  const normalized = validateFormAInput(expectedFields);
  for (const field of FORM_A_MANDATORY_FIELDS) {
    const val = normalized[field];
    if (!letter.includes(val)) {
      missing.push(`value:${field}`);
    }
  }

  if (missing.length > 0) {
    throw new RTIValidationError(
      `Rendered RTI petition failed Maharashtra Form 'A' schema verification. Missing: ${missing.join(", ")}`,
      missing
    );
  }
}

export function renderMaharashtraFormA(
  rawInput: Partial<MaharashtraFormAInput>
): RenderedMaharashtraFormAPetition {
  const f = validateFormAInput(rawInput);

  const bplText = f.isBpl
    ? "Yes (Below Poverty Line exemption claimed under proviso to Section 7(5))"
    : "No (Non-BPL applicant)";

  const letter = [
    "FORM 'A'",
    "[See Rule 3(1)]",
    "FORM OF APPLICATION FOR SEEKING INFORMATION UNDER THE RIGHT TO INFORMATION ACT, 2005",
    "(Maharashtra Right to Information Rules, 2005)",
    "",
    "To:",
    "The Public Information Officer (PIO)",
    f.publicAuthority,
    "",
    `Subject: Application under Section 6(1) of the Right to Information Act, 2005 — Civic Grievance Reference #${f.complaintId}`,
    "",
    `1. Full Name of the Applicant: ${f.applicantName}`,
    `2. Address of the Applicant: ${f.applicantAddress}`,
    `   Contact Telephone No.: ${f.applicantPhone}`,
    "",
    "3. Particulars of Information Required:",
    `   (i) Subject matter of information: ${f.subjectMatter}`,
    `   (ii) The period to which the information relates: ${f.informationPeriod}`,
    `   (iii) Description of the information required:`,
    `         ${f.informationDescription}`,
    `   (iv) Whether information is required by post or in person: ${f.deliveryMode}`,
    "",
    "4. Below Poverty Line (BPL) Status & Application Fee Details (Rule 3):",
    `   BPL Category: ${bplText}`,
    `   Fee Details: ${f.feeDetails}`,
    "",
    "5. Statutory Notice & Appellate Authority Rights:",
    "   - Under Section 7(1) of the Right to Information Act, 2005, the Public Information Officer is",
    "     mandated to furnish the requested information within thirty (30) days of receipt of this application.",
    "   - In case of non-receipt of information within 30 days or dissatisfaction with the decision,",
    "     the applicant reserves the right to prefer an appeal to the First Appellate Authority under Section 19(1).",
    "",
    `Place: ${f.place}`,
    `Date: ${f.applicationDate}`,
    "",
    "Yours faithfully,",
    f.applicantName,
    "(Signature of the Applicant)",
  ].join("\n");

  validateRenderedFormAPetition(letter, f);

  return {
    formCode: "Maharashtra RTI Rules, 2005 — Form 'A' [See Rule 3(1)]",
    letter,
    fields: f,
    schemaValid: true,
    validatedAt: new Date().toISOString(),
  };
}
