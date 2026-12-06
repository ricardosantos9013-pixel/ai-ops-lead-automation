# AI Operations & Lead Routing Automation (n8n / Make + Claude AI + JS)

An automated operations pipeline designed for education and technology teams. This system captures incoming website form submissions (e.g., Webflow), prevents duplicate records, enriches and classifies leads using **Claude AI**, routes high-priority inquiries to team channels, and logs errors with automated recovery steps.

---

## Business Problem Solved
Manual lead triage and CRM entry create delays, duplicate records, and inconsistent follow-ups. This workflow reduces manual operations workload by **~85%** while enforcing data hygiene and human-in-the-loop review for sensitive actions.

---

## Architecture & Workflow

[Webflow Form / Webhook]
         │
         ▼
[JS Payload Validator & Normalizer] ──► (Invalid Data) ──► [Error Log & Alert]
         │
         ▼
[Deduplication Check (Email/ID)] ────► (Duplicate Found) ──► [Update Existing Record]
         │ (New Lead)
         ▼
[Claude 3.5 Sonnet Classifier & Draft Generator]
         │
         ├──► [High Priority / Enterprise] ──► [Notify Founder / Teams Channel]
         └──► [Standard Inquiry] ───────────► [Save to CRM + Send Automated Reply]

---

## Tech Stack
* **Orchestration:** Make / n8n (Webhooks, Routers, Error Handlers)
* **AI Engine:** Anthropic Claude API (`claude-3-5-sonnet` with strict JSON output)
* **Logic & Data Hygiene:** Node.js / JavaScript (ES Modules)
* **Frontend Capture:** Webflow Forms Integration

---

## Repository Structure
* `README.md` - Project overview & architecture
* `package.json` - Node.js dependencies
* `src/processor.js` - Core validation, deduplication & Claude AI logic
* `src/promptTemplate.js` - Structured system prompt for consistent JSON output
* `workflows/n8n-lead-router.json` - Importable n8n workflow blueprint
* `docs/SOP-lead-automation.md` - Standard Operating Procedure for non-technical team members

---

## Quick Start

1. Clone the repository and install dependencies:
   `npm install`

2. Configure environment variables:
   `export ANTHROPIC_API_KEY="your_api_key_here"`

3. Run the local webhook server:
   `npm start`
