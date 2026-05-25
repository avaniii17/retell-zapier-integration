// ============================================================
// ZAP 2: Retell Webhook (call_analyzed) → Update Google Sheet
// ============================================================
// SETUP IN ZAPIER:
//   Trigger : Webhooks by Zapier → "Catch Hook"
//             Copy the webhook URL → paste into Retell agent
//             Webhook Settings → Agent-level webhook URL
//   Action  : Code by Zapier → "Run Javascript"  (this file)
//   Action 2: Google Sheets → "Update Spreadsheet Row"
//             Use row_number from output to update the right row
//
// Retell fires this webhook with event = "call_analyzed"
// after the call ends + AI analysis is complete (~30s after hangup)
// ============================================================

// Zapier Catch Hook gives you the raw body as inputData
const event    = inputData.event    || "";
const call     = inputData.call     || {};

// Only process fully analyzed calls
if (event !== "call_analyzed") {
  output = { skip: true, reason: `Ignoring event: ${event}` };
  return;
}

// --- Extract call fields ---
const callId        = call.call_id        || "";
const disconnection = call.disconnection_reason || "";
const duration      = call.end_timestamp && call.start_timestamp
                      ? Math.round((call.end_timestamp - call.start_timestamp) / 1000)
                      : 0;

// Transcript (plain text)
const transcript = call.transcript || "";

// Post-call analysis (sentiment, summary, custom extracted data)
const analysis   = call.call_analysis || {};
const summary    = analysis.call_summary          || "";
const sentiment  = analysis.user_sentiment        || "";
const successful = analysis.call_successful       || false;

// Dynamic variable we injected in Zap 1 — lets us match back to the Sheet row
const rowNumber  = call.retell_llm_dynamic_variables?.row_number || "";
const leadName   = call.retell_llm_dynamic_variables?.lead_name  || "";

output = {
  row_number:          rowNumber,
  lead_name:           leadName,
  call_id:             callId,
  duration_seconds:    String(duration),
  disconnection_reason: disconnection,
  sentiment:           sentiment,
  call_successful:     successful ? "Yes" : "No",
  summary:             summary,
  transcript_snippet:  transcript.slice(0, 300),   // first 300 chars for the sheet
  logged_at:           new Date().toISOString()
};
