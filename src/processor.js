import express from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { LEAD_CLASSIFIER_PROMPT } from './promptTemplate.js';

const app = express();
app.use(express.json());

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// In-memory store simulating CRM deduplication check (Email + Submission Hash)
const processedLeads = new Map();

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

app.post('/webhook/webflow-lead', async (req, res) => {
  const requestId = `req_${Date.now()}`;

  try {
    const { name, email, company, message, source } = req.body;
    const cleanEmail = normalizeEmail(email);

    // 1. Input Validation
    if (!cleanEmail || !message) {
      return res.status(400).json({
        requestId,
        status: 'error',
        error: 'Missing required fields: email and message are mandatory.',
      });
    }

    // 2. Deduplication Guard (Prevents duplicate CRM records)
    const deduplicationKey = `${cleanEmail}:${message.trim().slice(0, 40)}`;
    if (processedLeads.has(deduplicationKey)) {
      return res.status(200).json({
        requestId,
        status: 'duplicate_skipped',
        message: 'Duplicate submission detected. Existing record preserved.',
        existingRecord: processedLeads.get(deduplicationKey),
      });
    }

    // 3. AI Enrichment via Claude
    const aiResponse = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 450,
      temperature: 0.1,
      system: LEAD_CLASSIFIER_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Name: ${name || 'Unknown'}\nEmail: ${cleanEmail}\nCompany: ${company || 'N/A'}\nSource: ${source || 'Webflow'}\nMessage: ${message}`,
        },
      ],
    });

    let parsedAnalysis;
    try {
      parsedAnalysis = JSON.parse(aiResponse.content[0].text);
    } catch {
      // Safe fallback if AI output is malformed
      parsedAnalysis = {
        intent: 'other',
        priority: 'high',
        requires_human_review: true,
        summary: 'AI output parsing fallback triggered; manual triage required.',
        suggested_reply: '',
      };
    }

    const record = {
      id: requestId,
      name: name || 'Unknown',
      email: cleanEmail,
      company: company || 'N/A',
      analysis: parsedAnalysis,
      processedAt: new Date().toISOString(),
    };

    processedLeads.set(deduplicationKey, record);

    return res.status(200).json({
      requestId,
      status: 'processed',
      record,
    });
  } catch (error) {
    console.error(`[${requestId}] Automation failure:`, error.message);
    return res.status(500).json({
      requestId,
      status: 'failed',
      recoveryAction: 'Queued for retry in n8n/Make error workflow',
      error: error.message,
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`AI Ops Webhook listening on port ${PORT}`));
