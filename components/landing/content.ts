/** Copy shared by the page and its structured data, so the two can't drift apart. */

export const FAQS: { question: string; answer: string }[] = [
  {
    question: "What is Recruta?",
    answer:
      "Recruta is recruitment software for a recruiter who works alone. It takes one role from the client's job brief to a placed candidate and a paid invoice: brief intake, job ads, CV screening, a pipeline board, interview notes, candidate summaries, client shortlist packs and invoicing.",
  },
  {
    question: "Who is Recruta for?",
    answer:
      "Freelance and independent recruiters, built first for recruiters in Kenya. There are no teams, roles or permissions to set up. One recruiter signs in, on a laptop or a phone.",
  },
  {
    question: "Does Recruta decide who gets shortlisted?",
    answer:
      "No. Recruta drafts and you decide. Every brief, ad, screening score and candidate summary is a Recruta draft that you can edit, override or reject, and nothing reaches a client until you approve it.",
  },
  {
    question: "How does CV screening work?",
    answer:
      "Recruta reads each CV against the job's requirements and gives a match score from 0 to 100. Every requirement is marked Met, Partial or Missing, with the evidence quoted from the CV, and failed must-haves are flagged. You can hide names, photos and ages while you screen, and you can override any score.",
  },
  {
    question: "Do clients or candidates need an account?",
    answer:
      "No. Candidates apply through a public apply page for each job, with a required consent checkbox. Clients receive one PDF shortlist pack: a cover, a comparison table, the candidate summaries and the CVs.",
  },
  {
    question: "How is candidate data protected?",
    answer:
      "Recruta is built around the Kenya Data Protection Act 2019. Consent is recorded with every application, CVs sit in private storage behind short-lived links, and one action deletes a candidate with their files and drafts.",
  },
  {
    question: "Which currencies and payment details does Recruta support?",
    answer:
      "Salaries, fees and invoices work in Kenyan shillings (KES) and US dollars (USD). Fees are worked out from each client's terms, and invoices carry your M-Pesa and bank details.",
  },
  {
    question: "Does Recruta work on a phone?",
    answer:
      "Yes. Reviewing candidates and taking interview notes are designed to work one-handed on a phone, and the pipeline shows one stage at a time on small screens.",
  },
];

export const FEATURE_LIST = [
  "Job brief intake from a pasted or uploaded job description",
  "Job ad generator for LinkedIn and short social posts",
  "Public apply page and bulk CV upload",
  "CV screening with match scores and quoted evidence",
  "Drag-and-drop pipeline board",
  "Interview notes and candidate summaries",
  "Client shortlist pack as one PDF",
  "Placement tracking and invoicing in KES and USD",
  "Searchable talent pool with tags",
];
