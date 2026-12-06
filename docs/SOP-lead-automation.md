# SOP: Automated Lead Routing & AI Triage

## 1. Purpose
Ensure all incoming website inquiries are classified, deduplicated, and routed within 60 seconds without manual data entry.

## 2. How It Works
1. **Trigger:** A visitor submits a form on Webflow.
2. **Validation & Deduplication:** The webhook normalizes the email address and checks if an identical submission was already processed. Duplicates are skipped automatically.
3. **AI Classification:** Claude analyzes the message intent, assigns priority (`high` or `normal`), and drafts a reply.
4. **Human-in-the-Loop:** High-priority leads and technical support requests are flagged (`requires_human_review: true`) and sent to the operations channel before any external email is sent.

## 3. Error Handling & Recovery
* **If Claude API times out:** The workflow triggers a fallback state (`requires_human_review: true`) so no lead is lost.
* **If a duplicate alert occurs:** No action is needed; the system logs `duplicate_skipped` to keep CRM records clean.
* **Credentials Rotation:** Update `ANTHROPIC_API_KEY` in the environment secrets manager every 90 days.
