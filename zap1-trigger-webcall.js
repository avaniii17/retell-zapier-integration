// ============================================================
// ZAP 1: Google Sheet New Row → Create Retell Webcall Session
// ============================================================
// SETUP IN ZAPIER:
//   Trigger : Google Sheets → "New Spreadsheet Row"
//   Action  : Code by Zapier → "Run Javascript"
//
// INPUT DATA (map from Google Sheet columns):
//   inputData.lead_name   → Column A
//   inputData.lead_email  → Column B
//   inputData.row_number  → Column C (for logging back)
// ============================================================

const RETELL_API_KEY = "key_b2f7dbc40dfc5b8e9f57179ed2e3";
const AGENT_ID = "agent_aad008ec8fc239c0b7cc2043ac";

const leadName  = inputData.lead_name  || "there";
const leadEmail = inputData.lead_email || "";
const rowNumber = inputData.row_number || "";

// Create a Retell Web Call session
const response = await fetch("https://api.retellai.com/v2/create-web-call", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${RETELL_API_KEY}`,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    agent_id: AGENT_ID,
    // Pass lead context so the agent can personalise the conversation
    retell_llm_dynamic_variables: {
      lead_name:  leadName,
      lead_email: leadEmail,
      row_number: rowNumber
    }
  })
});

if (!response.ok) {
  const errorText = await response.text();
  throw new Error(`Retell API error ${response.status}: ${errorText}`);
}

const data = await response.json();

// Output these fields to subsequent Zapier steps
output = {
  call_id:      data.call_id,
  access_token: data.access_token,   // used by the frontend to start the call
  agent_id:     data.agent_id,
  lead_name:    leadName,
  lead_email:   leadEmail,
  row_number:   rowNumber,
  status:       "webcall_created",
  created_at:   new Date().toISOString()
};
