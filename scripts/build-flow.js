// Generates flow.json from data.js so field names and sample data always match.
// Usage: node scripts/build-flow.js
const fs = require("fs");
const path = require("path");
const root = process.argv[2] || path.join(__dirname, "..");
const { handleFlowRequest } = require(path.join(root, "data.js"));

const X = (data) => handleFlowRequest({ action: "data_exchange", data: { lang: "en", ...data } }).data;
const ex = {
  DEPARTMENT: X({ op: "select_language" }),
  SERVICES: X({ op: "select_department", department_id: "transport" }),
  LOOKUP: X({ op: "select_service", department_id: "transport", service_id: "view_rc" }),
  BILL_DETAILS: X({ op: "fetch_bill", department_id: "transport", service_id: "challan", reference_no: "UP32AB1234" }),
  GRIEVANCE: X({ op: "select_service", department_id: "urban", service_id: "civic_complaint" }),
  ELIGIBILITY: X({ op: "select_service", department_id: "women_child", service_id: "eligibility" }),
  LOCATE: X({ op: "select_service", department_id: "agriculture", service_id: "mandi" }),
  INFO: X({ op: "select_service", department_id: "women_child", service_id: "helplines" }),
  FAQ_LIST: X({ op: "select_service", department_id: "transport", service_id: "faq" }),
  FAQ_ANSWER: X({ op: "faq_answer", department_id: "transport", faq_id: "rc_transfer" }),
  RESULT: X({ op: "fetch_status", department_id: "transport", service_id: "view_rc", reference_no: "UP32AB1234" }),
};

function schemaOf(v) {
  if (Array.isArray(v)) {
    const props = {};
    for (const item of v) for (const [k, val] of Object.entries(item)) props[k] = { type: typeof val };
    return { type: "array", items: { type: "object", properties: props } };
  }
  return { type: typeof v === "number" ? "number" : typeof v === "boolean" ? "boolean" : "string" };
}
function dataBlock(id) {
  const out = {};
  for (const [k, v] of Object.entries(ex[id])) out[k] = { ...schemaOf(v), __example__: v };
  return out;
}
const D = (k) => "${data." + k + "}";
const F = (k) => "${form." + k + "}";
const footer = (label, name, payload) => ({ type: "Footer", label, "on-click-action": { name, payload } });

// Banner on the language screen: assets/language-banner.jpg (keep it under ~100 KB).
const bannerPath = path.join(root, "assets", "language-banner.jpg");
const banner = fs.existsSync(bannerPath)
  ? [{ type: "Image", src: fs.readFileSync(bannerPath).toString("base64"), width: 340, height: 177, "scale-type": "contain", "alt-text": "Digital India" }]
  : [];

const flow = {
  version: "7.1",
  data_api_version: "3.0",
  routing_model: {
    LANGUAGE: ["DEPARTMENT"],
    DEPARTMENT: ["SERVICES"],
    SERVICES: ["LOOKUP", "GRIEVANCE", "ELIGIBILITY", "LOCATE", "INFO", "FAQ_LIST"],
    LOOKUP: ["BILL_DETAILS", "RESULT"],
    GRIEVANCE: ["RESULT"],
    ELIGIBILITY: ["RESULT"],
    LOCATE: ["RESULT"],
    FAQ_LIST: ["FAQ_ANSWER"],
    BILL_DETAILS: [],
    RESULT: [],
    INFO: [],
    FAQ_ANSWER: [],
  },
  screens: [
    {
      id: "LANGUAGE",
      title: "Language / भाषा",
      layout: { type: "SingleColumnLayout", children: [
        ...banner,
        { type: "TextHeading", text: "Choose your language" },
        { type: "TextBody", text: "भाषा चुनें · ભાષા પસંદ કરો · भाषा निवडा" },
        { type: "RadioButtonsGroup", name: "language", label: "Language / भाषा", required: true, "init-value": "en",
          "data-source": [
            { id: "en", title: "English" },
            { id: "hi", title: "हिन्दी (Hindi)" },
            { id: "gu", title: "ગુજરાતી (Gujarati)" },
            { id: "mr", title: "मराठी (Marathi)" },
          ] },
        footer("Continue / आगे बढ़ें", "data_exchange", { op: "select_language", lang: F("language") }),
      ] },
    },
    {
      id: "DEPARTMENT",
      title: "Department",
      data: dataBlock("DEPARTMENT"),
      layout: { type: "SingleColumnLayout", children: [
        { type: "TextSubheading", text: D("heading") },
        { type: "RadioButtonsGroup", name: "department", label: D("list_label"), required: true, "data-source": D("departments") },
        footer(D("button"), "data_exchange", { op: "select_department", lang: D("lang"), department_id: F("department") }),
      ] },
    },
    {
      id: "SERVICES",
      title: "Services",
      data: dataBlock("SERVICES"),
      layout: { type: "SingleColumnLayout", children: [
        { type: "TextSubheading", text: D("department_name") },
        { type: "RadioButtonsGroup", name: "service", label: D("list_label"), required: true, "data-source": D("services") },
        footer(D("button"), "data_exchange", { op: "select_service", lang: D("lang"), department_id: D("department_id"), service_id: F("service") }),
      ] },
    },
    {
      id: "LOOKUP",
      title: "Details",
      data: dataBlock("LOOKUP"),
      layout: { type: "SingleColumnLayout", children: [
        { type: "TextHeading", text: D("heading") },
        { type: "TextBody", text: D("helper") },
        { type: "TextInput", name: "reference_no", label: D("input_label"), "input-type": "text", required: true, "min-chars": 4, "max-chars": 30 },
        footer(D("button_label"), "data_exchange", { op: D("op"), lang: D("lang"), department_id: D("department_id"), service_id: D("service_id"), reference_no: F("reference_no") }),
      ] },
    },
    {
      id: "BILL_DETAILS",
      title: "Payment",
      terminal: true,
      success: true,
      data: dataBlock("BILL_DETAILS"),
      layout: { type: "SingleColumnLayout", children: [
        { type: "TextHeading", text: D("heading") },
        { type: "TextBody", markdown: true, text: D("summary") },
        { type: "TextCaption", text: D("caption") },
        footer(D("button"), "complete", { intent: "pay_bill", lang: D("lang"), department_id: D("department_id"), service_id: D("service_id"), reference_no: D("reference_no"), amount: D("amount") }),
      ] },
    },
    {
      id: "GRIEVANCE",
      title: "Complaint",
      data: dataBlock("GRIEVANCE"),
      layout: { type: "SingleColumnLayout", children: [
        { type: "TextHeading", text: D("heading") },
        { type: "TextBody", text: D("notice"), "font-weight": "bold", visible: D("show_notice") },
        { type: "Dropdown", name: "category", label: D("l_category"), required: true, "data-source": D("categories") },
        { type: "Dropdown", name: "district", label: D("l_district"), required: true, "data-source": D("districts") },
        { type: "TextInput", name: "locality", label: D("l_locality"), "input-type": "text", required: true, "max-chars": 80 },
        { type: "TextArea", name: "description", label: D("l_description"), required: true, "max-length": 500 },
        { type: "PhotoPicker", name: "photos", label: D("l_photo"), "photo-source": "camera_gallery", "min-uploaded-photos": 0, "max-uploaded-photos": 1, "max-file-size-kb": 5120 },
        footer(D("button"), "data_exchange", { op: "submit_grievance", lang: D("lang"), department_id: D("department_id"), service_id: D("service_id"),
          category: F("category"), district: F("district"), locality: F("locality"), description: F("description"), photos: F("photos") }),
      ] },
    },
    {
      id: "ELIGIBILITY",
      title: "Eligibility",
      data: dataBlock("ELIGIBILITY"),
      layout: { type: "SingleColumnLayout", children: [
        { type: "TextHeading", text: D("heading") },
        { type: "TextBody", text: D("intro") },
        { type: "Dropdown", name: "age_group", label: D("l_age"), required: true, "data-source": D("ages") },
        { type: "RadioButtonsGroup", name: "gender", label: D("l_gender"), required: true, "data-source": D("genders") },
        { type: "Dropdown", name: "marital", label: D("l_marital"), required: true, "data-source": D("maritals") },
        { type: "Dropdown", name: "income", label: D("l_income"), required: true, "data-source": D("incomes") },
        { type: "Dropdown", name: "community", label: D("l_community"), required: true, "data-source": D("communities") },
        { type: "Dropdown", name: "occupation", label: D("l_occupation"), required: true, "data-source": D("occupations") },
        { type: "OptIn", name: "disability", label: D("l_disability") },
        footer(D("button"), "data_exchange", { op: "check_eligibility", lang: D("lang"), department_id: D("department_id"), service_id: D("service_id"),
          age_group: F("age_group"), gender: F("gender"), marital: F("marital"), income: F("income"), community: F("community"),
          occupation: F("occupation"), disability: F("disability") }),
      ] },
    },
    {
      id: "LOCATE",
      title: "Search",
      data: dataBlock("LOCATE"),
      layout: { type: "SingleColumnLayout", children: [
        { type: "TextHeading", text: D("heading") },
        { type: "Dropdown", name: "district", label: D("l_district"), required: true, "data-source": D("districts") },
        { type: "Dropdown", name: "option", label: D("l_option"), required: true, "data-source": D("options") },
        footer(D("button"), "data_exchange", { op: "locate", lang: D("lang"), department_id: D("department_id"), service_id: D("service_id"),
          district: F("district"), option: F("option") }),
      ] },
    },
    {
      id: "INFO",
      title: "Helplines",
      terminal: true,
      success: true,
      data: dataBlock("INFO"),
      layout: { type: "SingleColumnLayout", children: [
        { type: "TextHeading", text: D("heading") },
        { type: "TextBody", markdown: true, text: D("body") },
        footer(D("button"), "complete", { intent: "helplines_viewed", lang: D("lang"), department_id: D("department_id") }),
      ] },
    },
    {
      id: "FAQ_LIST",
      title: "FAQs",
      data: dataBlock("FAQ_LIST"),
      layout: { type: "SingleColumnLayout", children: [
        { type: "TextSubheading", text: D("department_name") },
        { type: "RadioButtonsGroup", name: "faq", label: D("list_label"), required: true, "data-source": D("faqs") },
        footer(D("button"), "data_exchange", { op: "faq_answer", lang: D("lang"), department_id: D("department_id"), faq_id: F("faq") }),
      ] },
    },
    {
      id: "FAQ_ANSWER",
      title: "FAQ",
      terminal: true,
      success: true,
      data: dataBlock("FAQ_ANSWER"),
      layout: { type: "SingleColumnLayout", children: [
        { type: "TextHeading", text: D("question") },
        { type: "TextBody", markdown: true, text: D("answer") },
        footer(D("button"), "complete", { intent: "faq_viewed", lang: D("lang"), department_id: D("department_id") }),
      ] },
    },
    {
      id: "RESULT",
      title: "Result",
      terminal: true,
      success: true,
      data: dataBlock("RESULT"),
      layout: { type: "SingleColumnLayout", children: [
        { type: "TextHeading", text: D("heading") },
        { type: "TextBody", markdown: true, text: D("body") },
        footer(D("button"), "complete", { intent: D("intent"), lang: D("lang"), department_id: D("department_id"), reference: D("reference") }),
      ] },
    },
  ],
};

fs.writeFileSync(path.join(root, "flow.json"), JSON.stringify(flow, null, 2));
console.log("flow.json written,", Math.round(fs.statSync(path.join(root, "flow.json")).size / 1024), "KB", banner.length ? "(with banner)" : "(no banner)");
