// End-to-end local test: plays the role of the WhatsApp client, encrypting each
// request exactly like WhatsApp does, posting it to the running endpoint, and
// decrypting the reply. Also checks that every response's data matches the
// fields declared for that screen in flow.json.
//
// Usage: node scripts/generate-keys.js && node server.js &  node scripts/simulate.js
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const http = require("http");

const root = path.join(__dirname, "..");
const publicPem = fs.readFileSync(path.join(root, "public.pem"), "utf8");
const flow = JSON.parse(fs.readFileSync(path.join(root, "flow.json"), "utf8"));
const PORT = process.env.PORT || 3000;

function post(body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const r = http.request({ host: "127.0.0.1", port: PORT, path: "/flow", method: "POST",
      headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data) } }, (res) => {
      let out = ""; res.on("data", (c) => (out += c)); res.on("end", () => resolve({ status: res.statusCode, body: out }));
    });
    r.on("error", reject); r.end(data);
  });
}

async function call(payload) {
  const aesKey = crypto.randomBytes(16);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-128-gcm", aesKey, iv);
  const enc = Buffer.concat([cipher.update(JSON.stringify(payload)), cipher.final(), cipher.getAuthTag()]);
  const encKey = crypto.publicEncrypt({ key: publicPem, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" }, aesKey);
  const res = await post({ encrypted_aes_key: encKey.toString("base64"), encrypted_flow_data: enc.toString("base64"), initial_vector: iv.toString("base64") });
  if (res.status !== 200) throw new Error(`HTTP ${res.status} for ${JSON.stringify(payload)}`);
  const buf = Buffer.from(res.body, "base64");
  const d = crypto.createDecipheriv("aes-128-gcm", aesKey, Buffer.from(iv.map((b) => ~b)));
  d.setAuthTag(buf.subarray(-16));
  return JSON.parse(Buffer.concat([d.update(buf.subarray(0, -16)), d.final()]).toString());
}

let failures = 0;
function check(resp, expectScreen) {
  const screen = flow.screens.find((s) => s.id === resp.screen);
  const problems = [];
  if (expectScreen && resp.screen !== expectScreen) problems.push(`expected ${expectScreen}, got ${resp.screen}`);
  if (!screen) problems.push(`unknown screen ${resp.screen}`);
  else if (!resp.data.error_message) {
    for (const k of Object.keys(screen.data || {})) if (!(k in resp.data)) problems.push(`missing data.${k}`);
    for (const k of Object.keys(resp.data)) if (!(k in (screen.data || {}))) problems.push(`undeclared data.${k}`);
  }
  if (problems.length) { failures++; console.log(`  ✗ ${resp.screen}: ${problems.join(", ")}`); }
  return resp;
}

(async () => {
  const ft = "demo-token";
  const ping = await call({ version: "3.0", action: "ping" });
  console.log("ping:", JSON.stringify(ping));

  const init = check(await call({ version: "3.0", action: "INIT", flow_token: ft }), "DEPARTMENT");
  console.log(`DEPARTMENT: ${init.data.departments.map((d) => d.title).join(" | ")}`);

  for (const d of init.data.departments) {
    const svcs = check(await call({ version: "3.0", action: "data_exchange", screen: "DEPARTMENT", flow_token: ft,
      data: { op: "select_department", department_id: d.id } }), "SERVICES");
    console.log(`\n== ${svcs.data.department_name} ==`);
    for (const s of svcs.data.services) {
      const entry = check(await call({ version: "3.0", action: "data_exchange", screen: "SERVICES", flow_token: ft,
        data: { op: "select_service", department_id: d.id, service_id: s.id } }));
      const base = { department_id: d.id, service_id: s.id };
      let final;
      if (entry.screen === "LOOKUP") {
        const bad = await call({ version: "3.0", action: "data_exchange", screen: "LOOKUP", flow_token: ft,
          data: { op: entry.data.op, ...base, reference_no: "0000" } });
        if (!bad.data.error_message) { failures++; console.log("  ✗ invalid input did not return error_message"); }
        final = check(await call({ version: "3.0", action: "data_exchange", screen: "LOOKUP", flow_token: ft,
          data: { op: entry.data.op, ...base, reference_no: "0123456789" } }), entry.data.op === "fetch_bill" ? "BILL_DETAILS" : "RESULT");
      } else if (entry.screen === "GRIEVANCE") {
        final = check(await call({ version: "3.0", action: "data_exchange", screen: "GRIEVANCE", flow_token: ft,
          data: { op: "submit_grievance", ...base, category: entry.data.categories[0].id, district: "chennai",
            locality: "Ward 12, Anna Nagar", description: "Issue for demo", photos: [] } }), "RESULT");
      } else if (entry.screen === "ELIGIBILITY") {
        final = check(await call({ version: "3.0", action: "data_exchange", screen: "ELIGIBILITY", flow_token: ft,
          data: { op: "check_eligibility", ...base, age_group: "18_25", gender: "female", income: "below_72k",
            community: "bc_mbc", occupation: "student", disability: false, district: "madurai" } }), "RESULT");
      } else if (entry.screen === "FAQ_LIST") {
        final = check(await call({ version: "3.0", action: "data_exchange", screen: "FAQ_LIST", flow_token: ft,
          data: { op: "faq_answer", department_id: d.id, faq_id: entry.data.faqs[0].id } }), "FAQ_ANSWER");
      }
      const firstLine = (final.data.summary || final.data.body || final.data.answer || "").split("\n").slice(0, 2).join(" / ");
      console.log(`  ${s.title.padEnd(28)} ${entry.screen.padEnd(12)} → ${final.screen.padEnd(12)} ${firstLine}`);
    }
  }
  console.log(failures ? `\n${failures} problem(s) found` : "\nAll flows OK");
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
