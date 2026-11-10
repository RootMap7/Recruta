// Fictional seed data. Every person, company, email and phone number here is made up.
// Phone numbers use the reserved +254 700 000 0xx range; emails use example.com.

export const SEED_CLIENT_ID = "00000000-0000-4000-8000-000000000001";
export const SEED_CONTACT_ID = "00000000-0000-4000-8000-000000000002";
export const SEED_JOB_ID = "00000000-0000-4000-8000-000000000003";

export const client = {
  id: SEED_CLIENT_ID,
  companyName: "Mwangaza Distributors Ltd",
  industry: "FMCG distribution",
  location: "Nairobi",
  feeType: "percent" as const,
  feePercentBps: 1500,
  feeCurrency: "KES" as const,
  paymentTermsDays: 30,
  guaranteeDays: 90,
  notes: "Fictional client for testing. Prefers shortlists of three to five.",
};

export const contact = {
  id: SEED_CONTACT_ID,
  clientId: SEED_CLIENT_ID,
  name: "Amina Wanjiku",
  role: "Head of People",
  email: "amina.wanjiku@example.com",
  phone: "+254700000001",
};

export const job = {
  id: SEED_JOB_ID,
  clientId: SEED_CLIENT_ID,
  title: "Finance Manager",
  location: "Nairobi",
  workMode: "hybrid" as const,
  employmentType: "Full-time, permanent",
  salaryMinMinor: 350_000_00,
  salaryMaxMinor: 450_000_00,
  salaryCurrency: "KES" as const,
  salaryPeriod: "monthly" as const,
  mustHaves: [
    "CPA-K (fully qualified)",
    "5+ years in finance, at least 2 managing a team",
    "IFRS reporting and month-end close",
    "Experience with an ERP such as SAP or Dynamics",
  ],
  niceToHaves: ["FMCG or distribution background", "KRA tax compliance (VAT, PAYE)", "Power BI or advanced Excel"],
  minYears: 5,
  qualifications: ["Bachelor's degree in Commerce, Finance or Accounting", "CPA-K"],
  responsibilities: [
    "Lead month-end and year-end close across three branches",
    "Prepare IFRS management and statutory accounts",
    "Manage a team of four accountants",
    "Own cash-flow forecasting and banking relationships",
    "Coordinate the external audit",
  ],
  benefits: ["Medical cover for staff and family", "Annual bonus", "Two days a week from home"],
  startDate: "Within two months",
  deadline: "2026-12-04",
  confidential: false,
  status: "open" as const,
  applySlug: "finance-manager-mwangaza",
  questionsForClient: ["Is the salary range gross monthly?", "Who does this role report to?"],
};

type SeedCandidate = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  currentTitle: string;
  currentEmployer: string;
  yearsExperience: number;
  source: "email" | "whatsapp" | "linkedin" | "referral" | "apply_page";
  cvText: string;
};

const cv = (lines: string[]) => lines.join("\n");

export const candidates: SeedCandidate[] = [
  {
    id: "00000000-0000-4000-8000-000000000101",
    fullName: "Wanjiru Kamau",
    email: "wanjiru.kamau@example.com",
    phone: "+254700000011",
    location: "Nairobi",
    currentTitle: "Senior Finance Manager",
    currentEmployer: "Tausi Beverages Ltd",
    yearsExperience: 9,
    source: "linkedin",
    cvText: cv([
      "WANJIRU KAMAU — CPA-K, ACCA",
      "Senior Finance Manager, Tausi Beverages Ltd, Nairobi (2021–present)",
      "- Lead month-end close for a 6-entity group; cut close from 10 to 5 working days.",
      "- Prepare IFRS statutory accounts; managed two clean external audits.",
      "- Manage a team of 6 accountants. Implemented SAP S/4HANA finance module.",
      "- Cash-flow forecasting for KES 2.1bn annual revenue; handled VAT and PAYE filings with KRA.",
      "Finance Manager, Pwani Foods (2017–2021): built Power BI dashboards for regional sales.",
      "Accountant, Mbali & Co. Certified Public Accountants (2015–2017).",
      "Education: BCom Finance, University of Nairobi. CPA-K (2016).",
    ]),
  },
  {
    id: "00000000-0000-4000-8000-000000000102",
    fullName: "Otieno Ochieng",
    email: "otieno.ochieng@example.com",
    phone: "+254700000012",
    location: "Nairobi",
    currentTitle: "Finance Manager",
    currentEmployer: "Kijani Agro Supplies",
    yearsExperience: 6,
    source: "email",
    cvText: cv([
      "OTIENO OCHIENG",
      "Finance Manager, Kijani Agro Supplies, Nairobi (2022–present)",
      "- Run monthly management accounts and IFRS year-end for a single entity.",
      "- Supervise 2 accountants. Moved the ledger from QuickBooks to Microsoft Dynamics 365.",
      "- Prepare 13-week cash-flow forecasts and manage relationships with two banks.",
      "Senior Accountant, Rafiki Hardware (2019–2022).",
      "Education: BCom Accounting, Moi University. CPA-K Section 6 (final section in progress).",
    ]),
  },
  {
    id: "00000000-0000-4000-8000-000000000103",
    fullName: "Fatuma Hassan",
    email: "fatuma.hassan@example.com",
    phone: "+254700000013",
    location: "Mombasa",
    currentTitle: "Group Accountant",
    currentEmployer: "Bandari Shipping Agencies",
    yearsExperience: 7,
    source: "referral",
    cvText: cv([
      "FATUMA HASSAN, CPA-K",
      "Group Accountant, Bandari Shipping Agencies, Mombasa (2020–present)",
      "- Consolidate IFRS accounts for 4 entities in KES and USD.",
      "- Lead month-end close and intercompany reconciliations; SAP Business One.",
      "- Line manager to 3 assistant accountants since 2023.",
      "Accountant, Pwani Freight (2017–2020).",
      "Education: BCom Finance, Technical University of Mombasa. CPA-K (2018).",
      "Open to relocating to Nairobi.",
    ]),
  },
  {
    id: "00000000-0000-4000-8000-000000000104",
    fullName: "Brian Kiprotich",
    email: "brian.kiprotich@example.com",
    phone: "+254700000014",
    location: "Nakuru",
    currentTitle: "Accountant",
    currentEmployer: "Rift Valley Dairies",
    yearsExperience: 3,
    source: "whatsapp",
    cvText: cv([
      "BRIAN KIPROTICH",
      "Accountant, Rift Valley Dairies, Nakuru (2023–present)",
      "- Accounts payable and receivable, bank reconciliations, monthly VAT returns.",
      "- Uses Sage 300 and Excel.",
      "Audit Associate, Kerio & Partners (2022–2023).",
      "Education: BCom Accounting, Egerton University. CPA-K Section 4.",
    ]),
  },
  {
    id: "00000000-0000-4000-8000-000000000105",
    fullName: "Grace Muthoni",
    email: "grace.muthoni@example.com",
    phone: "+254700000015",
    location: "Nairobi",
    currentTitle: "Finance Business Partner",
    currentEmployer: "Simba Telecom Services",
    yearsExperience: 8,
    source: "apply_page",
    cvText: cv([
      "GRACE MUTHONI, ACCA",
      "Finance Business Partner, Simba Telecom Services, Nairobi (2021–present)",
      "- Budgeting and forecasting for a KES 900m commercial division; Power BI reporting.",
      "- Partner to sales leadership; no direct reports.",
      "Management Accountant, Jamii Insurance (2016–2021): monthly close and IFRS 17 project.",
      "Education: BSc Actuarial Science, JKUAT. ACCA (2019). Not CPA-K.",
      "Note: left Jamii Insurance after 5 years; two roles in the last 6 years.",
    ]),
  },
];
