// End-to-end local test: plays the role of the WhatsApp client, encrypting each
// request exactly like WhatsApp does, posting it to the running endpoint, and
// decrypting the reply. Runs every service in every language and checks that
// each response matches flow.json and stays within WhatsApp's text limits.
//
// Usage: node local-server.js   (in one terminal)
//        node scripts/simulate.js   (in another)
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const http = require("http");

const root = path.join(__dirname, "..");
const publicPem = fs.readFileSync(path.join(root, "public.pem"), "utf8");
const flow = JSON.parse(fs.readFileSync(path.join(root, "flow.json"), "utf8"));
const PORT = process.env.PORT || 3000;
const LANGS = ["en", "hi", "gu", "mr"];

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

// WhatsApp Flows character limits for text that arrives from the endpoint.
const LIMITS = {
  input_label: 20, l_category: 20, l_district: 20, l_locality: 20, l_description: 20,
  l_age: 20, l_marital: 20, l_income: 20, l_community: 20, l_occupation: 20, l_option: 20,
  list_label: 30, l_gender: 30, button: 35, button_label: 35, l_photo: 80, l_disability: 120,
  heading: 80, department_name: 80, question: 80,
};
const len = (s) => [...String(s)].length;

let failures = 0;
function check(resp, expectScreen, lang) {
  const screen = flow.screens.find((s) => s.id === resp.screen);
  const problems = [];
  if (expectScreen && resp.screen !== expectScreen) problems.push(`expected ${expectScreen}, got ${resp.screen}`);
  if (!screen) problems.push(`unknown screen ${resp.screen}`);
  else if (!resp.data.error_message) {
    for (const k of Object.keys(screen.data || {})) if (!(k in resp.data)) problems.push(`missing data.${k}`);
    for (const k of Object.keys(resp.data)) if (!(k in (screen.data || {}))) problems.push(`undeclared data.${k}`);
    for (const [k, max] of Object.entries(LIMITS)) if (k in resp.data && len(resp.data[k]) > max) problems.push(`${k} too long (${len(resp.data[k])}/${max}): ${resp.data[k]}`);
    for (const [k, v] of Object.entries(resp.data)) if (Array.isArray(v)) for (const o of v) if (o.title && len(o.title) > 30) problems.push(`${k} option title too long: ${o.title}`);
  }
  if (problems.length) { failures++; console.log(`  ✗ [${lang}] ${resp.screen}: ${problems.join(", ")}`); }
  return resp;
}

(async () => {
  const ft = "demo-token";
  const ping = await call({ version: "3.0", action: "ping" });
  console.log("ping:", JSON.stringify(ping));
  const init = check(await call({ version: "3.0", action: "INIT", flow_token: ft }), "LANGUAGE", "-");
  console.log("INIT →", init.screen);

  for (const lang of LANGS) {
    const x = (screen, data) => call({ version: "3.0", action: "data_exchange", screen, flow_token: ft, data: { lang, ...data } });
    const deps = check(await x("LANGUAGE", { op: "select_language" }), "DEPARTMENT", lang);
    console.log(`\n=== ${lang.toUpperCase()} ===  ${deps.data.departments.map((d) => d.title).join(" | ")}`);
    let count = 0;

    for (const d of deps.data.departments) {
      const svcs = check(await x("DEPARTMENT", { op: "select_department", department_id: d.id }), "SERVICES", lang);
      for (const s of svcs.data.services) {
        const entry = check(await x("SERVICES", { op: "select_service", department_id: d.id, service_id: s.id }), null, lang);
        const base = { department_id: d.id, service_id: s.id };
        let final;
        if (entry.screen === "LOOKUP") {
          const bad = await x("LOOKUP", { op: entry.data.op, ...base, reference_no: "0000" });
          if (!bad.data.error_message) { failures++; console.log(`  ✗ [${lang}] invalid input did not return error_message`); }
          final = check(await x("LOOKUP", { op: entry.data.op, ...base, reference_no: "0123456789" }),
            entry.data.op === "fetch_bill" ? "BILL_DETAILS" : "RESULT", lang);
        } else if (entry.screen === "GRIEVANCE") {
          final = check(await x("GRIEVANCE", { op: "submit_grievance", ...base, category: entry.data.categories[0].id, district: "lucknow",
            locality: "Sector 14", description: "Issue for demo", photos: [] }), "RESULT", lang);
        } else if (entry.screen === "ELIGIBILITY") {
          final = check(await x("ELIGIBILITY", { op: "check_eligibility", ...base, age_group: "26_40", gender: "female", marital: "married",
            income: "below_1l", community: "obc", occupation: d.id === "agriculture" ? "farmer" : d.id === "labour" ? "worker" : "student",
            disability: false }), "RESULT", lang);
        } else if (entry.screen === "LOCATE") {
          final = check(await x("LOCATE", { op: "locate", ...base, district: "lucknow", option: entry.data.options[0].id }), "RESULT", lang);
        } else if (entry.screen === "INFO") {
          final = entry;
        } else if (entry.screen === "FAQ_LIST") {
          final = check(await x("FAQ_LIST", { op: "faq_answer", department_id: d.id, faq_id: entry.data.faqs[0].id }), "FAQ_ANSWER", lang);
        }
        count++;
        if ((lang === "en" || lang === "hi") && ["transport", "women_child", "agriculture"].includes(d.id)) {
          const first = (final.data.heading || final.data.question || "") + " / " + (final.data.summary || final.data.body || final.data.answer || "").split("\n").filter(Boolean)[0];
          console.log(`  ${s.title.padEnd(26)} → ${final.screen.padEnd(12)} ${first}`);
        }
      }
    }
    console.log(`  ${count} services OK`);
  }
  console.log(failures ? `\n${failures} problem(s) found` : "\nAll flows OK in all languages");
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
