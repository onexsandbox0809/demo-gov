# e-Governance WhatsApp Flow – dynamic demo

A single **dynamic WhatsApp Flow** ("Namma Arasu" style) with 5 departments and 16 services.
All of its lists, forms and results come from a data endpoint, so you can add a department or service by editing `data.js` alone, without republishing the Flow.

| Department | Services (flow type) |
|---|---|
| Electricity Board | Pay bill (bill) · Report power issue (grievance + photo) · FAQs |
| Municipal Administration | Property tax (bill) · Water charges (bill) · Civic complaint (grievance + photo) · FAQs |
| Social Welfare | Scheme eligibility (eligibility) · Application status (status) · FAQs |
| Revenue Administration | Certificate status (status) · Grievance (grievance) · FAQs |
| Food & Civil Supplies | Monthly ration entitlement (status) · Ration shop complaint (grievance) · FAQs |

## Screen map

```
DEPARTMENT (dynamic radio list with logos + Continue)
   └─ SERVICES (dynamic radio list + Continue)
        ├─ LOOKUP ──────────┬─ BILL_DETAILS  → "Proceed to pay" (completes flow)
        │  (bill / status)  └─ RESULT        (status / entitlement)
        ├─ GRIEVANCE ─────── RESULT          (ticket number)
        ├─ ELIGIBILITY ───── RESULT          (matched schemes)
        └─ FAQ_LIST ──────── FAQ_ANSWER
```

Five screen templates are reused across all departments. The `op` field in each payload tells the endpoint what to do.

## Files

| File | Purpose |
|---|---|
| `flow.json` | Flow JSON (v7.1, data API 3.0). Upload this to WhatsApp Manager. |
| `api/flow.js` | Endpoint (Vercel function at `/api/flow`). Handles decryption/encryption, signature check and health-check ping. No npm dependencies. |
| `flow-crypto.js` | Encryption helpers shared by both versions. |
| `server.js` | Runs the same endpoint on your own machine or server at `/flow`. |
| `vercel.json`, `.gitignore` | Vercel settings, and keeps keys out of GitHub. |
| `data.js` | Department catalogue, FAQs, eligibility rules and mock lookups. **Edit this file to customise the demo.** |
| `scripts/generate-keys.js` | Creates the RSA key pair. |
| `scripts/simulate.js` | Local end-to-end test that acts as the WhatsApp client. |

## Deploy on Vercel with GitHub (recommended)

1. **Create the keys on your computer** (in the unzipped folder):
   `node scripts/generate-keys.js` creates `private.pem` and `public.pem`.
   `.gitignore` keeps both out of GitHub.
2. **Push the folder to a new private GitHub repository.**
   Use GitHub Desktop, or the website's "uploading an existing file" option. Leave out `private.pem` and `public.pem`.
3. **Import the repo in Vercel:** Add New → Project → choose the repo → Framework preset **Other** → Deploy.
   No build command is needed.
4. **Add environment variables:** Project → Settings → Environment Variables:
   - `PRIVATE_KEY`: paste the entire contents of `private.pem`, including the BEGIN/END lines.
   - `APP_SECRET`: your Meta app secret (App dashboard → Settings → Basic).
   Then **redeploy** (Deployments → ⋯ → Redeploy). Variables only apply to new deployments.
5. **Check it:** open `https://<your-project>.vercel.app/api/flow` in a browser. You should see "endpoint is running".
6. **In the Flow editor**, set the endpoint URL to `https://<your-project>.vercel.app/api/flow`, upload `public.pem`, and run the health check.

Every push to GitHub redeploys automatically. Edit `data.js` on GitHub to change departments, services or FAQs.
Turn off **Vercel Authentication** (Settings → Deployment Protection) if the health check gets a 401, because WhatsApp must be able to reach the URL.

Note: Vercel functions don't keep memory between requests, so tracking a demo grievance ticket by number may not work there. Connect a database or CRM for that.

## Run it locally

```bash
node scripts/generate-keys.js        # creates private.pem + public.pem
node server.js                       # http://localhost:3000/flow
node scripts/simulate.js             # in another terminal: runs all 16 services
```

## Go live (about 15 minutes)

1. **Host the endpoint on HTTPS**, for example on Render, Railway, Cloud Run or an EC2 instance behind nginx. For a quick demo you can use `ngrok http 3000`.
   Set `APP_SECRET` (your Meta app secret) so request signatures are verified.
2. **Upload the public key** for your business phone number:
   ```bash
   curl -X POST "https://graph.facebook.com/v21.0/<PHONE_NUMBER_ID>/whatsapp_business_encryption" \
     -H "Authorization: Bearer <TOKEN>" \
     --data-urlencode "business_public_key=$(cat public.pem)"
   ```
3. **Create the Flow** in WhatsApp Manager → Account tools → Flows → Create flow. Paste `flow.json` into the editor.
   Under *Endpoint*, set the URL to `https://<your-host>/flow`, connect the Meta app, and run the health check.
   Then publish.
4. **Send the Flow** (inside the 24-hour window, or wrap it in a template for business-initiated messages):
   ```json
   {
     "messaging_product": "whatsapp",
     "to": "91XXXXXXXXXX",
     "type": "interactive",
     "interactive": {
       "type": "flow",
       "header": { "type": "image", "image": { "link": "https://<your-host>/banner.jpg" } },
       "body": { "text": "Vanakkam! Access government services right here on WhatsApp." },
       "footer": { "text": "Managed by Government of Tamil Nadu" },
       "action": {
         "name": "flow",
         "parameters": {
           "flow_message_version": "3",
           "flow_token": "<unique-per-user-session>",
           "flow_id": "<FLOW_ID>",
           "flow_cta": "Select Department",
           "flow_action": "data_exchange"
         }
       }
     }
   }
   ```
   `flow_action: "data_exchange"` makes WhatsApp call your endpoint (INIT) to build the first screen.

## After the Flow completes (webhook)

When the user finishes, your normal messages webhook receives an `interactive.nfm_reply` whose `response_json` contains the final payload, for example:

```json
{ "intent": "pay_bill", "department_id": "electricity", "service_id": "pay_bill",
  "reference_no": "0123456789", "amount": "1240.00", "flow_token": "..." }
```

Branch on `intent`:

- **`pay_bill`**: send a payment message. Use WhatsApp Payments (India) `order_details` with UPI or your payment gateway, or a payment link. Then send the receipt after the gateway callback.
- **`grievance_registered`**: send a confirmation and later status updates using the ticket number in `reference`.
- **`eligibility_checked`**, **`status_checked`**, **`entitlement_checked`** and **`faq_viewed`**: optionally send a follow-up message, such as "Apply now" links.

## Customising

- **Logos:** add square PNGs (under 100 KB) as `assets/<department_id>.png`, for example `assets/electricity.png`. They appear in the department list automatically.
- **Departments and services:** edit `DEPARTMENTS` in `data.js`. A service of an existing type (`bill`, `status`, `grievance`, `eligibility` or `faq`) needs no change to `flow.json`.
- **Real integrations:** replace the bodies of `fetchBill`, `fetchStatus`, `submitGrievance` and `checkEligibility` with API calls. Respond within about 10 seconds.
- **Validation errors:** return `{ screen: <current screen>, data: { error_message: "..." } }`. The user stays on the screen and sees the message. In the demo, entering `0000` shows this.
- **Photos:** grievance photos arrive as `photos: [{ media_id, cdn_url, file_name, encryption_metadata }]`. Download each file from `cdn_url` and decrypt it with AES-256-CBC using `encryption_metadata`, as described in Meta's "Media upload to endpoint" guide.
- **Tamil:** you can publish a second Flow with Tamil labels, or pass labels from the endpoint, since most text on these screens is already data-driven.

## Notes

- All names, amounts, statuses and scheme rules in `data.js` are **sample data for demonstration**. Before showing this as an official service, confirm scheme names and criteria with the department.
- `private.pem` must never be committed or shared.
# egov-waba-flow-final
