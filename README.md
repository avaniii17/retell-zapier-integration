# Retell AI × Zapier — Full Round-Trip Demo

**Google Sheets → Retell Webcall → Webhook → Sheet Outcome Logging**

Built to demonstrate integration engineering for voice AI workflows.
Agent used: Healthcare Check-In (Kate from Retell Health).

---

## What This Does

```
[Google Sheet: new lead row]
        ↓  Zapier Zap 1
[Retell API: create webcall session]
        ↓  Browser SDK
[Live voice conversation with AI agent]
        ↓  Retell webhook (call_analyzed)
[Zapier Zap 2: catches webhook]
        ↓  Google Sheets action
[Sheet updated: transcript, sentiment, outcome]
```

---

## Files

```
retell-zapier-demo/
├── zapier-code/
│   ├── zap1-trigger-webcall.js   # Zapier Code step: Sheet row → Retell API
│   └── zap2-log-outcome.js       # Zapier Code step: Webhook → Sheet update
├── frontend/
│   └── webcall-ui.html           # Browser interface to run the webcall
└── README.md
```

---

## Google Sheet Schema

Create a sheet with these columns:

| A | B | C | D | E | F | G | H |
|---|---|---|---|---|---|---|---|
| lead_name | lead_email | row_number | call_id | duration_seconds | sentiment | call_successful | summary |

Row 1 = headers. Data starts at Row 2.

---

## Setup: Zap 1 (Sheet → Webcall)

1. **Trigger**: Google Sheets → "New Spreadsheet Row"
   - Connect your Google account
   - Select your spreadsheet + sheet name
   - Map: Column A = lead_name, Column B = lead_email, Column C = row_number

2. **Action**: Code by Zapier → "Run Javascript"
   - Paste contents of `zap1-trigger-webcall.js`
   - Under "Input Data", add:
     - `lead_name`  → map to Column A
     - `lead_email` → map to Column B
     - `row_number` → map to Column C

3. **Action 2** *(optional)*: Google Sheets → "Update Spreadsheet Row"
   - Row: map to `row_number` from Code step output
   - Column D (call_id): map to `call_id` from Code step output
   - This confirms the call was created

---

## Setup: Zap 2 (Webhook → Sheet)

1. **Trigger**: Webhooks by Zapier → "Catch Hook"
   - Copy the webhook URL Zapier gives you
   - Go to Retell dashboard → your agent → Webhook Settings
   - Paste the URL as the Agent Webhook URL
   - Select events: `call_analyzed`

2. **Action**: Code by Zapier → "Run Javascript"
   - Paste contents of `zap2-log-outcome.js`
   - No input data mapping needed — Zapier passes the full webhook body

3. **Action 2**: Google Sheets → "Update Spreadsheet Row"
   - Spreadsheet Row: map to `row_number` from Code output
   - Column D: `call_id`
   - Column E: `duration_seconds`
   - Column F: `sentiment`
   - Column G: `call_successful`
   - Column H: `summary`

---

## Running the Frontend Demo

1. Open `frontend/webcall-ui.html` in Chrome
2. Fill in lead name, email, row number (matches your Sheet)
3. Click **Start Healthcare Check-In Call**
4. Allow microphone access
5. Talk to Kate (the AI healthcare agent)
6. Click **End Call** when done
7. Watch the event log — after ~30 seconds Retell fires the webhook
8. Check your Google Sheet — Row 2 (or whichever row you set) will be updated

---

## Key API Endpoints Used

| Action | Endpoint |
|--------|----------|
| Create webcall session | `POST https://api.retellai.com/v2/create-web-call` |
| Start browser call | Retell Web SDK `startCall({ accessToken })` |
| Receive call outcome | Retell webhook → `POST your-zapier-webhook-url` |

---

## Webhook Payload (call_analyzed event)

```json
{
  "event": "call_analyzed",
  "call": {
    "call_id": "call_xxx",
    "transcript": "Agent: Hi Cindy...\nUser: Hello...",
    "call_analysis": {
      "call_summary": "Agent confirmed annual checkup appointment.",
      "user_sentiment": "Positive",
      "call_successful": true
    },
    "retell_llm_dynamic_variables": {
      "lead_name": "Cindy Shah",
      "lead_email": "cindy@example.com",
      "row_number": "2"
    }
  }
}
```

---

## Tech Stack

- **Retell AI** — voice agent platform (webcall API + webhooks)
- **Zapier** — no-code workflow automation (Code by Zapier for custom logic)
- **Google Sheets** — lead input + outcome logging
- **Vanilla HTML/JS** — frontend webcall interface

---

## Author

Built by Avani Srivastava as a portfolio integration demo.  
Targeting: Retell AI — Integration Engineer role.
