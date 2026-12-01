// Demo catalogue + mock back-office logic for the e-Governance WhatsApp Flow.
// Everything here is SAMPLE data. Replace the lookup functions with calls to
// the real department APIs (billing, CRM/grievance, scheme engine) for production.

const fs = require("fs");
const path = require("path");

const DISTRICTS = [
  "Delhi", "Jaipur", "Gurgaon", "Ahmedabad", "Noida", "Lucknow",
  "Chandigarh", "Ludhiana", "Dehradun", "Kanpur", "Agra", "Varanasi",
].map((d) => ({ id: d.toLowerCase().replace(/[^a-z]/g, "_"), title: d }));

// ---------------------------------------------------------------------------
// Department catalogue. Service types:
//   bill        -> LOOKUP -> BILL_DETAILS (pay)
//   status      -> LOOKUP -> RESULT
//   grievance   -> GRIEVANCE -> RESULT (ticket)
//   eligibility -> ELIGIBILITY -> RESULT (scheme list)
//   faq         -> FAQ_LIST -> FAQ_ANSWER
// ---------------------------------------------------------------------------
const DEPARTMENTS = [
  {
    id: "electricity",
    name: "Electricity Board",
    tagline: "Pay electricity bill, report power outage",
    services: [
      { id: "pay_bill", type: "bill", title: "Pay Electricity Bill", meta: "View dues and pay instantly",
        input_label: "Consumer number", helper: "Your consumer number is printed at the top of your bill.",
        bill_label: "Consumer", period: "Oct – Nov 2026" },
      { id: "power_complaint", type: "grievance", title: "Report Power Issue", meta: "Outage, voltage, meter, line fault",
        sla_days: 1,
        categories: ["Power outage", "Low / high voltage", "Meter not working", "Fallen line or pole", "Billing dispute"] },
      { id: "faq", type: "faq", title: "FAQs", meta: "Tariffs, new connection, name change" },
    ],
    faqs: [
      { id: "new_conn", q: "How do I apply for a new connection?",
        a: "Apply online on the department portal or at your section office.\n\n**Documents:** ID proof, ownership or rental proof, building approval (for commercial).\n**Time:** typically 7–30 days depending on load." },
      { id: "name_change", q: "How do I change the name on my connection?",
        a: "Submit a name transfer request with the sale deed or legal heir certificate, ID proof and the latest paid bill." },
      { id: "high_bill", q: "Why is my bill higher than usual?",
        a: "Bills are raised every two months. Higher consumption moves you into a higher tariff slab. If you suspect a meter fault, use **Report Power Issue → Meter not working**." },
    ],
  },
  {
    id: "municipal",
    name: "Municipal Administration",
    tagline: "Property tax, water charges, civic complaints",
    services: [
      { id: "property_tax", type: "bill", title: "Pay Property Tax", meta: "Half-yearly property tax",
        input_label: "Assessment number", helper: "Find the assessment number on your previous tax receipt.",
        bill_label: "Owner", period: "2nd half-year 2026–27" },
      { id: "water_charges", type: "bill", title: "Pay Water Charges", meta: "Water and sewerage charges",
        input_label: "Water connection number", helper: "The connection number is on your water bill or card.",
        bill_label: "Consumer", period: "Oct – Dec 2026" },
      { id: "civic_complaint", type: "grievance", title: "Civic Complaint", meta: "Garbage, streetlight, roads, drainage",
        sla_days: 3,
        categories: ["Garbage not cleared", "Streetlight not working", "Pothole / damaged road",
          "Drainage overflow", "Mosquito menace", "Stray animals"] },
      { id: "faq", type: "faq", title: "FAQs", meta: "Tax, trade licence, certificates" },
    ],
    faqs: [
      { id: "trade_licence", q: "How do I renew my trade licence?",
        a: "Renew online before 31 March each year using your licence number. A late fee applies after the due date." },
      { id: "tax_rebate", q: "Is there a rebate for early payment?",
        a: "An early-payment incentive may be offered if property tax is paid within the first 30 days of the half-year. Check the latest circular from your corporation." },
      { id: "tax_revision", q: "How do I request a property tax revision?",
        a: "Submit a revision petition to the ward office with building plan, sale deed and the latest tax receipt." },
    ],
  },
  {
    id: "social_welfare",
    name: "Social Welfare",
    tagline: "Check scheme eligibility and application status",
    services: [
      { id: "eligibility", type: "eligibility", title: "Check Scheme Eligibility", meta: "Find schemes you qualify for" },
      { id: "app_status", type: "status", title: "Application Status", meta: "Track your scheme application",
        input_label: "Application number", helper: "Enter the application number from your acknowledgement slip (e.g. SW2026001234)." },
      { id: "faq", type: "faq", title: "FAQs", meta: "Documents, payments, appeals" },
    ],
    faqs: [
      { id: "documents", q: "What documents are generally needed?",
        a: "Aadhaar, ration card, income certificate, community certificate (if applicable) and bank passbook linked to Aadhaar." },
      { id: "payment", q: "How is the benefit paid?",
        a: "Benefits are paid by Direct Benefit Transfer (DBT) to the Aadhaar-linked bank account." },
      { id: "rejected", q: "My application was rejected. What next?",
        a: "You can file an appeal with the District Social Welfare Officer within 30 days of the rejection notice." },
    ],
  },
  {
    id: "revenue",
    name: "Revenue Administration",
    tagline: "Certificate status and revenue grievances",
    services: [
      { id: "cert_status", type: "status", title: "Certificate Status", meta: "Income, community, nativity",
        input_label: "Application number", helper: "Enter the application number from your Common Service Centre (CSC) receipt (e.g. RV2026005678)." },
      { id: "revenue_grievance", type: "grievance", title: "Raise a Grievance", meta: "Delays, mutation, land records",
        sla_days: 7,
        categories: ["Certificate delayed", "Land mutation issue", "Land record correction", "Encroachment", "Other"] },
      { id: "faq", type: "faq", title: "FAQs", meta: "Fees, timelines, documents" },
    ],
    faqs: [
      { id: "income_cert", q: "How long does an income certificate take?",
        a: "Usually around 7–15 working days after the application reaches the Patwari / Tehsildar office." },
      { id: "cert_fee", q: "What is the fee for a certificate?",
        a: "A nominal service fee is charged at Common Service Centres (CSC). Check the centre for the current fee." },
      { id: "validity", q: "How long is a community certificate valid?",
        a: "A community certificate is generally valid permanently unless cancelled. Income certificates are typically valid for one financial year." },
    ],
  },
  {
    id: "civil_supplies",
    name: "Food & Civil Supplies",
    tagline: "Ration entitlement and ration shop complaints",
    services: [
      { id: "entitlement", type: "status", title: "Monthly Entitlement", meta: "See this month's ration quota",
        input_label: "Ration card number", helper: "Enter the 12-digit number on your smart ration card." },
      { id: "pds_complaint", type: "grievance", title: "Ration Shop Complaint", meta: "Shop closed, short weight, quality",
        sla_days: 2,
        categories: ["Shop closed during hours", "Short weighment", "Poor quality items", "Item not available",
          "Add / remove family member", "Other"] },
      { id: "faq", type: "faq", title: "FAQs", meta: "New card, members, portability" },
    ],
    faqs: [
      { id: "new_card", q: "How do I apply for a new ration card?",
        a: "Apply online with Aadhaar of all family members, address proof and a family photograph. Field verification follows." },
      { id: "portability", q: "Can I buy rations at any shop?",
        a: "Yes. Under ration card portability you can buy your entitlement at any fair price shop using biometric verification." },
      { id: "add_member", q: "How do I add a family member?",
        a: "Submit a request with the member's Aadhaar and a birth or marriage certificate. Use **Ration Shop Complaint → Add / remove family member** to track it." },
    ],
  },
];

// Sample schemes for the eligibility demo. Names and rules are ILLUSTRATIVE.
const SCHEMES = [
  { name: "Old Age Pension", benefit: "Monthly pension by DBT",
    rule: (a) => a.age_group === "60_plus" && ["below_72k", "72k_2_5l"].includes(a.income) },
  { name: "Post-Matric Scholarship", benefit: "Tuition and maintenance allowance",
    rule: (a) => a.occupation === "student" && ["sc_st", "bc_mbc"].includes(a.community) && a.income !== "above_8l" },
  { name: "Girl Student Higher Education Assistance", benefit: "Monthly assistance during college",
    rule: (a) => a.gender === "female" && a.occupation === "student" && ["18_25", "below_18"].includes(a.age_group) },
  { name: "Marriage Assistance Scheme", benefit: "One-time grant",
    rule: (a) => a.gender === "female" && ["18_25", "26_40"].includes(a.age_group) && ["below_72k", "72k_2_5l"].includes(a.income) },
  { name: "Women's Monthly Entitlement", benefit: "Monthly assistance to women heads of family",
    rule: (a) => a.gender === "female" && !["below_18"].includes(a.age_group) && a.income !== "above_8l" && a.income !== "2_5l_8l" },
  { name: "Unemployment Assistance", benefit: "Monthly stipend for registered job seekers",
    rule: (a) => a.occupation === "unemployed" && ["18_25", "26_40"].includes(a.age_group) && a.income !== "above_8l" },
  { name: "Farmer Crop Insurance Support", benefit: "Premium subsidy on crop insurance",
    rule: (a) => a.occupation === "farmer" },
  { name: "Disability Maintenance Allowance", benefit: "Monthly allowance",
    rule: (a) => a.disability === true || a.disability === "true" },
  { name: "Transgender Welfare Assistance", benefit: "Pension, housing and skill support",
    rule: (a) => a.gender === "transgender" },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const findDept = (id) => DEPARTMENTS.find((d) => d.id === id);
const findService = (dept, id) => dept && dept.services.find((s) => s.id === id);
const titleOf = (list, id) => (list.find((x) => x.id === id) || {}).title || id;

// Deterministic pseudo-random number from a string, so the same input always
// returns the same mock bill/status during a demo.
function hash(str) {
  let h = 2166136261;
  for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return Math.abs(h);
}

const SAMPLE_NAMES = ["Rajesh Sharma", "Priya Verma", "Amit Gupta", "Neha Singh", "Suresh Yadav", "Anjali Mehta", "Vikram Chauhan", "Pooja Agarwal"];
const inr = (n) => "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function logoFor(deptId) {
  // Drop a small PNG (<100 KB, square) at assets/<department_id>.png to show a logo.
  const p = path.join(__dirname, "assets", `${deptId}.png`);
  return fs.existsSync(p) ? fs.readFileSync(p).toString("base64") : null;
}

function ticketNo(prefix, deptId) {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `${prefix}-${deptId.slice(0, 3).toUpperCase()}-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
}

const grievances = new Map(); // in-memory store for the demo

// ---------------------------------------------------------------------------
// Screen builders
// ---------------------------------------------------------------------------
function departmentScreen() {
  return {
    screen: "DEPARTMENT",
    data: {
      departments: DEPARTMENTS.map((d) => {
        const item = { id: d.id, title: clip(d.name, 30), description: clip(d.tagline, 300) };
        const logo = logoFor(d.id);
        if (logo) Object.assign(item, { image: logo, "alt-text": `${d.name} logo` });
        return item;
      }),
    },
  };
}

function servicesScreen(dept) {
  return {
    screen: "SERVICES",
    data: {
      department_id: dept.id,
      department_name: dept.name,
      services: dept.services.map((s) => ({ id: s.id, title: clip(s.title, 30), description: s.meta })),
    },
  };
}

function serviceEntryScreen(dept, svc) {
  switch (svc.type) {
    case "bill":
    case "status":
      return {
        screen: "LOOKUP",
        data: {
          op: svc.type === "bill" ? "fetch_bill" : "fetch_status",
          department_id: dept.id,
          service_id: svc.id,
          heading: svc.title,
          helper: svc.helper,
          input_label: svc.input_label,
          button_label: svc.type === "bill" ? "Fetch bill" : "Check status",
        },
      };
    case "grievance":
      return {
        screen: "GRIEVANCE",
        data: {
          department_id: dept.id,
          service_id: svc.id,
          heading: `${dept.name} – ${svc.title}`,
          categories: svc.categories.map((c, i) => ({ id: `c${i}`, title: c })),
          districts: DISTRICTS,
        },
      };
    case "eligibility":
      return { screen: "ELIGIBILITY", data: { department_id: dept.id, service_id: svc.id, districts: DISTRICTS } };
    case "faq":
      return {
        screen: "FAQ_LIST",
        data: {
          department_id: dept.id,
          department_name: dept.name,
          faqs: dept.faqs.map((f) => ({ id: f.id, title: clip(f.q, 30), description: f.q })),
        },
      };
  }
  throw new Error(`Unknown service type ${svc.type}`);
}

function fetchBill(dept, svc, ref, screen) {
  const refClean = String(ref || "").trim();
  if (!/^[A-Za-z0-9\-\/]{4,30}$/.test(refClean) || /^0+$/.test(refClean)) {
    return { screen, data: { error_message: `No record found for ${svc.input_label.toLowerCase()} "${refClean}". Please check and try again.` } };
  }
  // ---- Replace with the department billing API ----
  const h = hash(svc.id + refClean);
  const amount = 200 + (h % 480000) / 100; // ₹200 – ₹5,000
  const name = SAMPLE_NAMES[h % SAMPLE_NAMES.length];
  const due = new Date(Date.now() + 14 * 864e5).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  return {
    screen: "BILL_DETAILS",
    data: {
      department_id: dept.id,
      service_id: svc.id,
      reference_no: refClean,
      amount: amount.toFixed(2),
      summary: [
        `**Department:** ${dept.name}`,
        `**${svc.bill_label}:** ${name}`,
        `**${svc.input_label}:** ${refClean}`,
        `**Period:** ${svc.period}`,
        `**Amount due:** ${inr(amount)}`,
        `**Due date:** ${due}`,
      ].join("\n"),
    },
  };
}

function fetchStatus(dept, svc, ref, screen) {
  const refClean = String(ref || "").trim().toUpperCase();
  if (refClean.length < 4 || /^0+$/.test(refClean)) {
    return { screen, data: { error_message: `No record found for "${refClean}". Please check and try again.` } };
  }
  const h = hash(svc.id + refClean);

  // Grievance tickets raised in this demo session can be tracked too.
  if (grievances.has(refClean)) {
    const g = grievances.get(refClean);
    return result("status_checked", dept.id, refClean, "Complaint status",
      [`**Ticket no:** ${refClean}`, `**Category:** ${g.category}`, `**Status:** Assigned to field officer`, `**Raised on:** ${g.date}`].join("\n"));
  }

  if (svc.id === "entitlement") {
    const members = 1 + (h % 5);
    const rice = Math.min(20, members * 5);
    return result("entitlement_checked", dept.id, refClean, "This month's entitlement", [
      `**Ration card:** ${refClean}`,
      `**Card holder:** ${SAMPLE_NAMES[h % SAMPLE_NAMES.length]}`,
      `**Members:** ${members}`,
      "",
      `• Rice: ${rice} kg`,
      `• Sugar: ${members > 2 ? 2 : 1} kg`,
      `• Toor dal: 1 kg`,
      `• Palm oil: 1 litre`,
      "",
      `**Collected this month:** ${h % 2 ? "Yes" : "Not yet"}`,
    ].join("\n"));
  }

  const stages = [
    ["Received", "Your application has been received and is awaiting verification."],
    ["Under field verification", "A field officer will verify your details."],
    ["Approved", "Approved. The certificate / benefit will be issued shortly."],
    ["Issued", "Issued. You can download it from the portal or collect it at your nearest Common Service Centre (CSC)."],
    ["Returned for clarification", "Additional documents are required. Please visit your nearest Common Service Centre (CSC)."],
  ];
  const [stage, note] = stages[h % stages.length];
  return result("status_checked", dept.id, refClean, "Application status", [
    `**Application no:** ${refClean}`,
    `**Service:** ${svc.title}`,
    `**Status:** ${stage}`,
    "",
    note,
  ].join("\n"));
}

function submitGrievance(dept, svc, p) {
  const category = (svc.categories[Number(String(p.category).replace("c", ""))]) || p.category;
  const district = titleOf(DISTRICTS, p.district);
  const ticket = ticketNo("GRV", dept.id);
  const photoCount = Array.isArray(p.photos) ? p.photos.length : 0;
  // ---- Replace with the CRM / grievance portal API. Photos arrive encrypted;
  //      see README "Handling photos" for decrypting them from the CDN. ----
  grievances.set(ticket, { dept: dept.id, category, district, locality: p.locality, description: p.description,
    date: new Date().toLocaleDateString("en-IN") });
  return result("grievance_registered", dept.id, ticket, "Complaint registered", [
    `**Ticket no:** ${ticket}`,
    `**Department:** ${dept.name}`,
    `**Category:** ${category}`,
    `**Location:** ${p.locality}, ${district}`,
    `**Photo attached:** ${photoCount ? "Yes" : "No"}`,
    `**Expected resolution:** within ${svc.sla_days} working day${svc.sla_days > 1 ? "s" : ""}`,
    "",
    "Use **Application Status** with this ticket number to track it. Updates will also be sent to this chat.",
  ].join("\n"));
}

function checkEligibility(dept, p) {
  const matches = SCHEMES.filter((s) => s.rule(p));
  const body = matches.length
    ? [
        `Based on your answers you **may be eligible** for ${matches.length} scheme${matches.length > 1 ? "s" : ""}:`,
        "",
        ...matches.map((s) => `• **${s.name}** – ${s.benefit}`),
        "",
        `District: ${titleOf(DISTRICTS, p.district)}. Final eligibility is confirmed after document verification. Visit your nearest Common Service Centre (CSC) or the department portal to apply.`,
      ].join("\n")
    : "We could not find a matching scheme for your answers. Eligibility rules change from time to time, so please check with your District Social Welfare Office.";
  return result("eligibility_checked", dept.id, matches.map((s) => s.name).join("; ") || "none",
    matches.length ? "Schemes you may qualify for" : "No matching schemes", body);
}

function result(intent, department_id, reference, heading, body) {
  return { screen: "RESULT", data: { intent, department_id, reference, heading, body } };
}

// ---------------------------------------------------------------------------
// Main router: decrypted request body -> response object (before encryption)
// ---------------------------------------------------------------------------
function handleFlowRequest(req) {
  const { action, screen, data = {} } = req;

  if (action === "ping") return { data: { status: "active" } };
  if (data.error) {
    console.warn("Client reported error:", data);
    return { data: { acknowledged: true } };
  }
  if (action === "INIT" || action === "BACK") return departmentScreen();
  if (action !== "data_exchange") throw new Error(`Unhandled action ${action}`);

  const dept = findDept(data.department_id);
  if (!dept) return departmentScreen();
  const svc = findService(dept, data.service_id);

  switch (data.op) {
    case "select_department":
      return servicesScreen(dept);
    case "select_service":
      return svc ? serviceEntryScreen(dept, svc) : servicesScreen(dept);
    case "fetch_bill":
      return fetchBill(dept, svc, data.reference_no, screen);
    case "fetch_status":
      return fetchStatus(dept, svc, data.reference_no, screen);
    case "submit_grievance":
      return submitGrievance(dept, svc, data);
    case "check_eligibility":
      return checkEligibility(dept, data);
    case "faq_answer": {
      const f = dept.faqs.find((x) => x.id === data.faq_id) || dept.faqs[0];
      return { screen: "FAQ_ANSWER", data: { department_id: dept.id, question: f.q, answer: f.a } };
    }
    default:
      throw new Error(`Unknown op ${data.op}`);
  }
}

module.exports = { handleFlowRequest, DEPARTMENTS };