# Solo Recruiter System – Build specification (text extract)

Extracted from Solo_Recruiter_System_Spec.pdf in this folder. Product name is now **Recruta**. Tables lost their layout in extraction; check the PDF if a table reads oddly.

Solo Recruiter System – Build specification
Page 1
 Solo Recruiter System
 Build specification and reference for Claude Code
What this is: a complete spec for a private, single-user recruitment tool for a freelance recruiter. It covers the
end-to-end flow, every module's features and acceptance criteria, the data model, the AI functions (with
input/output schemas), the candidate summary template, the client shortlist pack, and a phased build plan.
How to use it with Claude Code: give Claude Code this document (or its text) and ask it to build Phase 1 first.
Section 11 contains a ready-to-paste kickoff prompt.
Section
Contents
1
Context and principles
2
System flow
3
Modules and features
4
Data model
5
AI functions and prompts
6
Candidate summary template
7
Client shortlist pack
8
Security and data protection
9
Suggested tech stack
10
Build phases
11
Claude Code kickoff prompt


Solo Recruiter System – Build specification
Page 2
1. Context and principles
  Single user. Only the recruiter uses the system. No roles, permissions, teams or client logins. One
password-protected login.
 Clients are external. They receive outputs (PDF packs, links) but never log in.
 AI drafts, human decides. Every AI output (extracted brief, ad, screening score, summary) is editable and
must be approved before use or sending.
 Speed first. The goal is to cut time per role: brief to live ad in minutes, CVs screened in bulk, summaries
drafted from interview notes.
 Location. Recruiter is based in Kenya (Africa/Nairobi timezone, KES default currency, also support USD).
Must respect the Kenya Data Protection Act 2019.
 Mobile friendly. Reviewing candidates and taking interview notes must work well on a phone.
2. System flow
Linear pipeline per job, with a talent pool loop. [AI] = AI drafts, recruiter reviews. [You] = recruiter action.
 #
Step
Type
Output
1
Client brief intake
AI
Structured job record from the client's JD
2
Job ad generator
AI
LinkedIn ad + short social post
3
Post and collect CVs
You
Candidates in one inbox (apply link, email, bulk upload)
4
AI CV screening
AI
Match score, met/missing requirements, reasons
5
Recruiter review
You
Candidates moved to Interview or Rejected; rejected-but-good saved to
talent pool
6
Interviews
You
Structured notes + key fields (salary, notice, availability)
7
AI candidate summary
AI
One-page profile per candidate (editable)
8
Shortlist pack to client
You
Single PDF: cover, comparison table, summaries, CVs
9
Placement and invoice
You
Offer, start date, fee, invoice, payment status
Talent pool loop: when a new job is created, the system first searches the talent pool for matching past
candidates (step 4 logic run against stored CVs) before the ad is posted.
Pipeline stages (enum): Applied → Screened → Interview → Shortlisted → Submitted → Client interview →
Offer → Placed | Rejected | Withdrawn.
3. Modules and features
3.1 Dashboard
  Active jobs with candidate counts per stage
 Today's reminders and follow-ups
 Quick actions: New job, Upload CVs, New client
 Simple stats: open roles, placements this month, fees invoiced vs paid
3.2 Clients
  Client record: company name, industry, location, contacts (name, role, email, phone), notes


Solo Recruiter System – Build specification
Page 3
 Fee terms per client: percentage of annual salary or fixed fee, payment terms, guarantee/replacement period
 History: jobs, submissions and placements for that client
3.3 Job brief intake (Step 1)
  Paste text or upload PDF/DOCX of the client's JD
 AI extracts structured fields (see 5.1) into an editable form
 Gap check: AI lists missing info (e.g. salary range not stated) as questions to ask the client
 Fields: title, client, location, work mode (on-site/hybrid/remote), employment type, salary range + currency,
must-have skills, nice-to-have skills, min years of experience, qualifications/certifications, responsibilities,
benefits, start date, deadline, confidential flag
 Acceptance: recruiter can go from pasted JD to saved job in under 3 minutes
3.4 Job ad generator (Step 2)
  Generates two versions from the job record: (a) full LinkedIn job post, (b) short social post (under 600
characters) for LinkedIn feed, X, Facebook, Instagram, WhatsApp
 Must include: 'We're hiring' / #Hiring hook, job title, location + work mode, 3-5 key requirements, salary (if
allowed), how to apply + apply link, deadline
 Auto hashtags: #Hiring #[Location]Jobs #[Role] #[Industry] (e.g. #NairobiJobs)
 Confidential mode: hides client name, uses a generic company description
 Tone selector: professional / friendly. Regenerate and inline edit. Copy-to-clipboard buttons per version
 Saved ad versions per job
3.5 Apply link and CV inbox (Step 3)
  Public apply page per job (no login): name, email, phone, location, CV upload (PDF/DOCX), optional
LinkedIn URL, consent checkbox for data processing (required)
 Shareable link + QR code
 Bulk upload of CVs received by email/WhatsApp
 Parse CV text and extract contact details; duplicate detection by email/phone
3.6 AI screening (Step 4)
  Screen one or all candidates for a job (see 5.3)
 Output per candidate: match score 0-100, each requirement marked met / partly / missing with evidence
quoted from the CV, red flags, one-line reasoning
 Knockout filters (must-haves) flagged clearly
 Sort and filter by score; recruiter can override score/stage
 Optional bias guard: hide name/photo/age in the screening view
3.7 Pipeline board (Step 5)
  Kanban board per job with the stages in Section 2; drag and drop
 Candidate drawer: CV preview, screening result, notes, activity history
 Bulk actions: move stage, send email template (invite, rejection), add to talent pool


Solo Recruiter System – Build specification
Page 4
3.8 Interviews (Step 6)
  Interview record linked to candidate + job: date, type (phone/video/in person)
 Template auto-generated from the job's requirements: questions per must-have skill + standard questions
 Required key fields: current salary, expected salary, notice period, availability/earliest start, reason for
leaving, current location, willingness to relocate/commute, other processes in progress
 Scorecard: rate each requirement 1-5 with comment; overall impression
 Free notes + voice note upload, transcribed by AI and attached to the record
3.9 Candidate summary (Step 7)
  AI generates the summary using CV + screening + interview notes + key fields (see Section 6 template and
5.4)
 Rich-text editor; recruiter must mark as 'Approved' before it can be included in a pack
 Export single summary as PDF
3.10 Shortlist pack (Step 8)
  Select approved candidates for a job, set order
 Generates one branded PDF (see Section 7) and optionally a ZIP of separate files
 Cover email draft to client
 Log submission: which candidates, sent to whom, date (protects fee ownership)
3.11 Placements and invoicing (Step 9)
  Track client interviews, feedback, offer, accepted salary, start date
 Fee auto-calculated from client fee terms
 Simple invoice PDF (recruiter details, client, candidate, role, fee, due date, payment details incl.
M-Pesa/bank)
 Payment status: Draft, Sent, Paid, Overdue; guarantee period end date reminder
3.12 Talent pool
  All candidates searchable across jobs: by skill, title, location, salary range, tags, last contacted
 Tags (e.g. 'strong finance', 'open to relocation')
 'Find matches' for a new job runs screening against the pool
3.13 Templates and reminders
  Editable templates: ad styles, interview questions, emails (invite, rejection, client submission, follow-up)
 Reminders: client feedback chase, candidate follow-up, start-date check-in, invoice due
4. Data model
Relational schema. All tables have id (uuid), created_at, updated_at.


Solo Recruiter System – Build specification
Page 5
Table
Key fields
clients
company_name, industry, location, fee_type (percent|fixed), fee_value, payment_terms_days,
guarantee_days, notes
client_contacts
client_id, name, role, email, phone
jobs
client_id, title, location, work_mode, employment_type, salary_min, salary_max, currency,
must_haves (json), nice_to_haves (json), min_years, qualifications (json), responsibilities (json),
benefits (json), start_date, deadline, confidential (bool), status (draft|open|on_hold|filled|closed),
raw_brief_text, apply_slug
job_ads
job_id, kind (linkedin|social), tone, content, is_current
candidates
full_name, email, phone, location, linkedin_url, current_title, current_employer, years_experience,
cv_file_path, cv_text, tags (json), consent_at, source, last_contacted_at
applications
job_id, candidate_id, stage (enum), score, screening (json), rejected_reason, stage_changed_at
interviews
application_id, date, type, scorecard (json), notes, transcript, current_salary, expected_salary,
notice_period, availability, reason_for_leaving, relocation, other_processes
summaries
application_id, content (rich text/markdown), status (draft|approved), approved_at
submissions
job_id, sent_to_contact_id, sent_at, pack_file_path, application_ids (json)
placements
application_id, offer_salary, start_date, fee_amount, currency, guarantee_end
invoices
placement_id, number, issue_date, due_date, amount, status, file_path
templates
kind (email|ad|interview), name, body
reminders
due_at, title, related_type, related_id, done (bool)
activity_log
entity_type, entity_id, action, details (json)
5. AI functions and prompts
Use an LLM API (e.g. Claude) server-side only. Every function returns JSON validated against a schema; on
failure, retry once then show an error. Keep prompts in a /prompts folder so they can be edited.
5.1 extract_brief(raw_text) → job fields
 System: You extract structured hiring requirements from a client's job description.
Return ONLY valid JSON. Use null if a field is not stated. Never invent salary.
Output:
{ "title": str, "location": str|null, "work_mode": "onsite|hybrid|remote"|null,
  "employment_type": str|null, "salary_min": num|null, "salary_max": num|null,
  "currency": str|null, "must_haves": [str], "nice_to_haves": [str],
  "min_years": num|null, "qualifications": [str], "responsibilities": [str],
  "benefits": [str], "start_date": str|null,
  "questions_for_client": [str]   // missing or unclear info }
5.2 generate_ads(job, tone, confidential) → ads
 System: You write job ads for a recruiter in Kenya.
LinkedIn version: hook line, about the company (generic if confidential),
role summary, key responsibilities (5-7 bullets), requirements (must-haves
first), what's on offer, how to apply with {apply_link}, deadline.
Social version: under 600 characters, starts with "We're hiring" or similar,
title, location + work mode, 3-5 key requirements, apply link, 4-6 hashtags
incl. #Hiring and #<Location>Jobs. No emojis unless tone = friendly.
Output: { "linkedin": str, "social": str, "hashtags": [str] }
5.3 screen_cv(job, cv_text) → screening
 System: You screen a CV against job requirements. Be strict and evidence-based.
Only mark a requirement "met" if the CV shows evidence; quote it.


Solo Recruiter System – Build specification
Page 6
Output:
{ "score": 0-100,
  "requirements": [ { "requirement": str, "type": "must|nice",
                      "status": "met|partial|missing", "evidence": str|null } ],
  "knockout_failed": bool, "years_relevant_experience": num|null,
  "highlights": [str], "red_flags": [str],   // gaps, job hopping, mismatch
  "reasoning": str   // one or two sentences }
Scoring guide: must-haves 70%, nice-to-haves 20%, overall relevance 10%.
5.4 write_summary(job, candidate, cv_text, screening, interview) → summary
 System: You write a one-page candidate profile for a hiring client, in the
recruiter's voice. Use only facts from the CV, screening and interview notes.
Quantify achievements where the source does. Be honest about gaps.
Follow the template sections exactly (see Section 6). Output markdown.
5.5 transcribe_and_structure(audio | notes) → interview fields
Transcribe voice notes (speech-to-text API), then extract the key interview fields (salary, notice period, etc.) into
the interview record for the recruiter to confirm.
6. Candidate summary template
One page per candidate. Recruiter-branded header. Fields in [brackets] are filled from data; AI drafts the prose
sections.
 Section
Content
Header
Recruiter logo/name; Candidate name; Role applied for; Client (or 'Confidential'); Date
Snapshot
Current title & employer; Years of relevant experience; Location; Highest qualification;
Overall fit rating (e.g. Strong / Good / Moderate)
Key commercial details
Current salary; Expected salary; Notice period; Earliest start date; Work mode preference;
Relocation; Other processes in progress
Profile summary
3-4 sentences: who they are, what they've done, why they fit this role
Key strengths
3-5 bullets tied to the job's must-haves, each with evidence
Notable achievements
3-5 bullets, quantified where possible (e.g. 'Cut month-end close from 10 to 5 days')
Requirements match
Table: requirement; Met / Partial / Missing; short evidence
Career history (brief)
Last 3 roles: title, company, dates, one line each
Interview observations
Communication, motivation, culture fit, reason for leaving
Considerations
Gaps, risks or points for the client to probe
Recruiter recommendation
One or two sentences: recommend / recommend with reservations, and why
Attachment
Full CV attached (appended in pack)
7. Client shortlist pack
One PDF per submission, generated from approved summaries. Order of contents:
 #
Part
Contents
1
Cover page
Recruiter brand; Client name; Role title; Date; 'Confidential – for hiring purposes only'
2
Search overview
Brief recap of the role; Sourcing channels used; Numbers: applications received,
screened, interviewed, shortlisted; Market notes (salary expectations seen, talent
availability)


Solo Recruiter System – Build specification
Page 7
#
Part
Contents
3
Comparison table
One row per candidate: name, current role, years exp., fit rating, expected salary,
notice period, availability, one-line highlight
4
Candidate summaries
Section 6 one-pager for each candidate, in ranked order
5
CVs
Each candidate's original CV appended after their summary (or all at the end)
6
Next steps
Suggested interview slots / how to give feedback; Recruiter contact details; Fee terms
reminder (optional)
 Optional: hide candidate contact details (phone/email) in client pack so contact goes through the recruiter.
 Filename format: Shortlist_[Client]_[Role]_[YYYY-MM-DD].pdf
 Logged as a submission record (Section 4) when marked as sent.
8. Security and data protection
  Single-user auth with strong password + optional 2FA; sessions expire
 All CV files in private storage; access via signed, expiring URLs only
 Consent captured on apply form with timestamp; manual uploads get 'consent obtained via' field
 Retention: flag candidates not contacted in 24 months; one-click delete of candidate and their files (right to
erasure)
 Daily automatic backups of database and files
 AI calls send only the data needed; no candidate data used for training (check provider terms)
 Comply with Kenya Data Protection Act 2019 (and GDPR principles for international clients/candidates)
9. Suggested tech stack
 Layer
Suggestion
Why
App
Next.js (TypeScript) + Tailwind
One codebase for UI and API routes; mobile
responsive
Database + auth +
storage
Supabase (Postgres) or SQLite + local files
for a laptop-only version
Simple, cheap, file storage and auth built in
AI
Claude API (or similar) via server routes
Extraction, writing, screening; JSON outputs
CV parsing
pdf-parse / mammoth (DOCX)
Get plain text from CVs
PDF generation
React-PDF or Playwright HTML-to-PDF;
pdf-lib to merge CVs
Branded summaries and packs
Speech-to-text
Whisper-type API
Interview voice notes
Hosting
Vercel + Supabase, or run locally
Low cost for one user
Claude Code may propose an alternative; the spec is stack-agnostic.
10. Build phases
 Phase
Scope
Done when
1 – MVP core
Auth, clients, jobs, brief extraction (5.1), ad generator (5.2),
CV bulk upload + parsing, AI screening (5.3), pipeline board
Recruiter can take a JD to a
ranked candidate list


Solo Recruiter System – Build specification
Page 8
Phase
Scope
Done when
2 – Interviews &
outputs
Interview records + key fields, summary generator (5.4) +
editor, shortlist pack PDF, submission log
Recruiter can send a full client
pack
3 – Business
Placements, fee calculation, invoices, reminders, dashboard
stats
Fees tracked to payment
4 – Extras
Public apply page + QR, talent pool search and matching,
voice notes, email templates, bias guard, retention tools
Full system in Section 3
11. Claude Code kickoff prompt
Paste this into Claude Code together with this document:
 I'm a freelance recruiter in Kenya. Build the "Solo Recruiter System" described
in the attached spec. It is single-user (only me). Start with Phase 1 only.
1. Propose the project structure and confirm the tech stack (Section 9).
2. Create the database schema from Section 4 with migrations.
3. Build Phase 1 features from Section 3 with the AI functions in Section 5.
   Keep prompts in /prompts, validate AI JSON with schemas.
4. Every AI output must be editable and require my approval before use.
5. Make it mobile friendly.
6. Add seed data: 1 client, 1 job, 5 sample CVs, so I can test end to end.
7. Write a README with setup steps and environment variables
   (e.g. ANTHROPIC_API_KEY, database URL).
After Phase 1 works, stop and summarise what was built before Phase 2.
