// Demo catalogue + mock back-office logic for the e-Governance WhatsApp Flow.
// Languages: English (en), Hindi (hi), Gujarati (gu), Marathi (mr).
// Everything here is SAMPLE data. Replace the lookup functions with calls to the
// real department APIs (billing, grievance/CRM, scheme engine) for production.

const fs = require("fs");
const path = require("path");

const LANGS = ["en", "hi", "gu", "mr"];
const LOCALE = { en: "en-IN", hi: "hi-IN", gu: "gu-IN", mr: "mr-IN" };

// Every piece of user-facing text is L(english, hindi, gujarati, marathi).
function L(en, hi, gu, mr) {
  if (!en || !hi || !gu || !mr) throw new Error(`Missing translation for: ${en}`);
  return { en, hi, gu, mr };
}
const tr = (o, lang) => (typeof o === "string" ? o : o[lang] || o.en);

// ---------------------------------------------------------------------------
// Screen text
// ---------------------------------------------------------------------------
const UI = {
  dept_heading: L("Select a department", "विभाग चुनें", "વિભાગ પસંદ કરો", "विभाग निवडा"),
  departments: L("Departments", "विभाग", "વિભાગો", "विभाग"),
  continue: L("Continue", "आगे बढ़ें", "આગળ વધો", "पुढे जा"),
  what_to_do: L("What would you like to do?", "आप क्या करना चाहते हैं?", "તમે શું કરવા માંગો છો?", "तुम्हाला काय करायचे आहे?"),
  fetch_bill: L("Fetch bill", "बिल देखें", "બિલ જુઓ", "बिल पहा"),
  check_status: L("Check status", "स्थिति देखें", "સ્થિતિ જુઓ", "स्थिती पहा"),
  your_bill: L("Your bill", "आपका बिल", "તમારું બિલ", "तुमचे बिल"),
  pay_caption: L(
    "Tap Proceed to pay. A secure UPI payment request will be sent to this chat.",
    "\"भुगतान करें\" दबाएँ। सुरक्षित UPI भुगतान अनुरोध इसी चैट में भेजा जाएगा।",
    "\"ચુકવણી કરો\" દબાવો. સુરક્ષિત UPI ચુકવણી વિનંતી આ ચેટમાં મોકલાશે.",
    "\"पैसे भरा\" दाबा. सुरक्षित UPI पेमेंट विनंती याच चॅटमध्ये पाठवली जाईल."),
  proceed_to_pay: L("Proceed to pay", "भुगतान करें", "ચુકવણી કરો", "पैसे भरा"),
  done: L("Done", "पूर्ण", "પૂર્ણ", "पूर्ण"),
  complaint_type: L("Complaint type", "शिकायत का प्रकार", "ફરિયાદનો પ્રકાર", "तक्रारीचा प्रकार"),
  district: L("District", "ज़िला", "જિલ્લો", "जिल्हा"),
  locality: L("Area / landmark", "क्षेत्र / लैंडमार्क", "વિસ્તાર / સીમાચિહ્ન", "परिसर / खूण"),
  describe: L("Describe the issue", "समस्या का विवरण", "સમસ્યાનું વર્ણન", "समस्येचे वर्णन"),
  photo: L("Attach a photo (optional)", "फ़ोटो लगाएँ (वैकल्पिक)", "ફોટો જોડો (વૈકલ્પિક)", "फोटो जोडा (ऐच्छिक)"),
  submit_complaint: L("Submit complaint", "शिकायत दर्ज करें", "ફરિયાદ નોંધાવો", "तक्रार नोंदवा"),
  elig_heading: L("Check your eligibility", "अपनी पात्रता जाँचें", "તમારી પાત્રતા તપાસો", "तुमची पात्रता तपासा"),
  elig_intro: L(
    "Answer a few questions to see the welfare schemes you may qualify for.",
    "कुछ सवालों के जवाब दें और जानें कि आप किन कल्याण योजनाओं के पात्र हो सकते हैं।",
    "થોડા પ્રશ્નોના જવાબ આપો અને જાણો કે તમે કઈ કલ્યાણ યોજનાઓ માટે પાત્ર હોઈ શકો છો.",
    "काही प्रश्नांची उत्तरे द्या आणि तुम्ही कोणत्या कल्याणकारी योजनांसाठी पात्र असू शकता ते पहा."),
  age_group: L("Age group", "आयु वर्ग", "વય જૂથ", "वयोगट"),
  gender: L("Gender", "लिंग", "જાતિ", "लिंग"),
  income: L("Annual family income", "वार्षिक पारिवारिक आय", "વાર્ષિક કૌટુંબિક આવક", "वार्षिक उत्पन्न"),
  community: L("Category", "वर्ग", "વર્ગ", "प्रवर्ग"),
  occupation: L("Current status", "वर्तमान स्थिति", "હાલની સ્થિતિ", "सध्याची स्थिती"),
  disability: L("I am a person with disability", "मैं दिव्यांग व्यक्ति हूँ", "હું દિવ્યાંગ વ્યક્તિ છું", "मी दिव्यांग व्यक्ती आहे"),
  check_elig: L("Check eligibility", "पात्रता जाँचें", "પાત્રતા તપાસો", "पात्रता तपासा"),
  faqs_label: L("Frequently asked questions", "अक्सर पूछे जाने वाले प्रश्न", "વારંવાર પૂછાતા પ્રશ્નો", "नेहमी विचारले जाणारे प्रश्न"),
  view_answer: L("View answer", "उत्तर देखें", "જવાબ જુઓ", "उत्तर पहा"),
  // Result labels
  department: L("Department", "विभाग", "વિભાગ", "विभाग"),
  period: L("Period", "अवधि", "સમયગાળો", "कालावधी"),
  amount_due: L("Amount due", "देय राशि", "બાકી રકમ", "देय रक्कम"),
  due_date: L("Due date", "अंतिम तिथि", "છેલ્લી તારીખ", "अंतिम तारीख"),
  ticket_no: L("Ticket no", "टिकट संख्या", "ટિકિટ નંબર", "तिकीट क्रमांक"),
  category: L("Category", "श्रेणी", "શ્રેણી", "श्रेणी"),
  location: L("Location", "स्थान", "સ્થળ", "ठिकाण"),
  photo_attached: L("Photo attached", "फ़ोटो संलग्न", "ફોટો જોડેલ", "फोटो जोडला"),
  yes: L("Yes", "हाँ", "હા", "होय"),
  no: L("No", "नहीं", "ના", "नाही"),
  expected: L("Expected resolution", "अनुमानित समाधान", "અપેક્ષિત નિરાકરણ", "अपेक्षित निवारण"),
  track_note: L(
    "Use **Application Status** with this ticket number to track it. Updates will also be sent to this chat.",
    "इस टिकट संख्या से स्थिति देखें। अपडेट इसी चैट में भी भेजे जाएँगे।",
    "આ ટિકિટ નંબરથી સ્થિતિ જુઓ. અપડેટ આ ચેટમાં પણ મોકલાશે.",
    "या तिकीट क्रमांकाने स्थिती पहा. अपडेट्स याच चॅटमध्ये पाठवले जातील."),
  complaint_registered: L("Complaint registered", "शिकायत दर्ज हो गई", "ફરિયાદ નોંધાઈ ગઈ", "तक्रार नोंदवली गेली"),
  complaint_status: L("Complaint status", "शिकायत की स्थिति", "ફરિયાદની સ્થિતિ", "तक्रारीची स्थिती"),
  raised_on: L("Raised on", "दर्ज तिथि", "નોંધણી તારીખ", "नोंदणी दिनांक"),
  assigned: L("Assigned to field officer", "क्षेत्रीय अधिकारी को सौंपा गया", "ક્ષેત્રીય અધિકારીને સોંપાયું", "क्षेत्रीय अधिकाऱ्याकडे सोपवले"),
  status: L("Status", "स्थिति", "સ્થિતિ", "स्थिती"),
  service: L("Service", "सेवा", "સેવા", "सेवा"),
  app_no: L("Application no", "आवेदन संख्या", "અરજી નંબર", "अर्ज क्रमांक"),
  app_status: L("Application status", "आवेदन की स्थिति", "અરજીની સ્થિતિ", "अर्जाची स्थिती"),
  entitlement_heading: L("This month's entitlement", "इस महीने का राशन", "આ મહિનાનું રેશન", "या महिन्याचे रेशन"),
  ration_card: L("Ration card", "राशन कार्ड", "રેશન કાર્ડ", "रेशन कार्ड"),
  card_holder: L("Card holder", "कार्ड धारक", "કાર્ડ ધારક", "कार्डधारक"),
  members: L("Members", "सदस्य", "સભ્યો", "सदस्य"),
  wheat: L("Wheat", "गेहूँ", "ઘઉં", "गहू"),
  rice: L("Rice", "चावल", "ચોખા", "तांदूळ"),
  sugar: L("Sugar", "चीनी", "ખાંડ", "साखर"),
  pulses: L("Pulses", "दाल", "દાળ", "डाळ"),
  collected: L("Collected this month", "इस महीने लिया गया", "આ મહિને લીધું", "या महिन्यात घेतले"),
  not_yet: L("Not yet", "अभी नहीं", "હજી નહીં", "अजून नाही"),
  schemes_heading: L("Schemes you may qualify for", "आपके लिए संभावित योजनाएँ", "તમારા માટે સંભવિત યોજનાઓ", "तुमच्यासाठी संभाव्य योजना"),
  none_heading: L("No matching schemes", "कोई मेल खाती योजना नहीं", "કોઈ મેળ ખાતી યોજના નથી", "जुळणारी योजना नाही"),
  none_body: L(
    "We could not find a matching scheme for your answers. Eligibility rules change from time to time, so please check with your District Social Welfare Office.",
    "आपके उत्तरों से मेल खाती कोई योजना नहीं मिली। पात्रता नियम समय-समय पर बदलते हैं, कृपया ज़िला समाज कल्याण कार्यालय से संपर्क करें।",
    "તમારા જવાબો સાથે મેળ ખાતી કોઈ યોજના મળી નથી. પાત્રતાના નિયમો સમયાંતરે બદલાય છે, કૃપા કરીને જિલ્લા સમાજ કલ્યાણ કચેરીનો સંપર્ક કરો.",
    "तुमच्या उत्तरांशी जुळणारी योजना सापडली नाही. पात्रता नियम वेळोवेळी बदलतात, कृपया जिल्हा समाज कल्याण कार्यालयाशी संपर्क साधा."),
};

// Sentences with a value in them
const FMT = {
  within: {
    en: (n) => `within ${n} working day${n > 1 ? "s" : ""}`,
    hi: (n) => `${n} कार्य दिवस में`,
    gu: (n) => `${n} કામકાજના દિવસમાં`,
    mr: (n) => `${n} कामकाजाच्या दिवसांत`,
  },
  may_eligible: {
    en: (n) => `Based on your answers you **may be eligible** for ${n} scheme${n > 1 ? "s" : ""}:`,
    hi: (n) => `आपके उत्तरों के आधार पर आप **${n} योजनाओं** के पात्र हो सकते हैं:`,
    gu: (n) => `તમારા જવાબોના આધારે તમે **${n} યોજનાઓ** માટે પાત્ર હોઈ શકો છો:`,
    mr: (n) => `तुमच्या उत्तरांनुसार तुम्ही **${n} योजनांसाठी** पात्र असू शकता:`,
  },
  elig_footer: {
    en: (d) => `District: ${d}. Final eligibility is confirmed after document verification. Visit your nearest Common Service Centre (CSC) or the department portal to apply.`,
    hi: (d) => `ज़िला: ${d}। अंतिम पात्रता दस्तावेज़ सत्यापन के बाद तय होगी। आवेदन के लिए नज़दीकी कॉमन सर्विस सेंटर (CSC) या विभाग पोर्टल पर जाएँ।`,
    gu: (d) => `જિલ્લો: ${d}. અંતિમ પાત્રતા દસ્તાવેજ ચકાસણી પછી નક્કી થશે. અરજી માટે નજીકના કોમન સર્વિસ સેન્ટર (CSC) અથવા વિભાગના પોર્ટલની મુલાકાત લો.`,
    mr: (d) => `जिल्हा: ${d}. अंतिम पात्रता कागदपत्र पडताळणीनंतर निश्चित होईल. अर्जासाठी जवळच्या सामाईक सेवा केंद्राला (CSC) किंवा विभागाच्या पोर्टलला भेट द्या.`,
  },
  not_found: {
    en: (v) => `No record found for "${v}". Please check and try again.`,
    hi: (v) => `"${v}" के लिए कोई रिकॉर्ड नहीं मिला। कृपया जाँचकर दोबारा प्रयास करें।`,
    gu: (v) => `"${v}" માટે કોઈ રેકોર્ડ મળ્યો નથી. કૃપા કરીને તપાસીને ફરી પ્રયાસ કરો.`,
    mr: (v) => `"${v}" साठी कोणतीही नोंद सापडली नाही. कृपया तपासून पुन्हा प्रयत्न करा.`,
  },
};
const fmt = (key, lang, v) => (FMT[key][lang] || FMT[key].en)(v);

// ---------------------------------------------------------------------------
// Option lists
// ---------------------------------------------------------------------------
const DISTRICTS = [
  ["delhi", L("Delhi", "दिल्ली", "દિલ્હી", "दिल्ली")],
  ["jaipur", L("Jaipur", "जयपुर", "જયપુર", "जयपूर")],
  ["gurgaon", L("Gurgaon", "गुड़गांव", "ગુડગાંવ", "गुडगाव")],
  ["ahmedabad", L("Ahmedabad", "अहमदाबाद", "અમદાવાદ", "अहमदाबाद")],
  ["noida", L("Noida", "नोएडा", "નોઇડા", "नोएडा")],
  ["lucknow", L("Lucknow", "लखनऊ", "લખનઉ", "लखनौ")],
  ["chandigarh", L("Chandigarh", "चंडीगढ़", "ચંડીગઢ", "चंदीगड")],
  ["ludhiana", L("Ludhiana", "लुधियाना", "લુધિયાણા", "लुधियाना")],
  ["dehradun", L("Dehradun", "देहरादून", "દેહરાદૂન", "डेहराडून")],
  ["kanpur", L("Kanpur", "कानपुर", "કાનપુર", "कानपूर")],
  ["agra", L("Agra", "आगरा", "આગ્રા", "आग्रा")],
  ["varanasi", L("Varanasi", "वाराणसी", "વારાણસી", "वाराणसी")],
];

const OPTIONS = {
  ages: [
    ["below_18", L("Below 18", "18 से कम", "18 થી ઓછી", "18 पेक्षा कमी")],
    ["18_25", L("18 – 25", "18 – 25", "18 – 25", "18 – 25")],
    ["26_40", L("26 – 40", "26 – 40", "26 – 40", "26 – 40")],
    ["41_59", L("41 – 59", "41 – 59", "41 – 59", "41 – 59")],
    ["60_plus", L("60 and above", "60 और अधिक", "60 અને વધુ", "60 आणि अधिक")],
  ],
  genders: [
    ["female", L("Female", "महिला", "સ્ત્રી", "स्त्री")],
    ["male", L("Male", "पुरुष", "પુરુષ", "पुरुष")],
    ["transgender", L("Transgender", "ट्रांसजेंडर", "ટ્રાન્સજેન્ડર", "तृतीयपंथी")],
  ],
  incomes: [
    ["below_1l", L("Below ₹1 lakh", "₹1 लाख से कम", "₹1 લાખથી ઓછી", "₹1 लाखांपेक्षा कमी")],
    ["1l_2_5l", L("₹1 – 2.5 lakh", "₹1 – 2.5 लाख", "₹1 – 2.5 લાખ", "₹1 – 2.5 लाख")],
    ["2_5l_8l", L("₹2.5 – 8 lakh", "₹2.5 – 8 लाख", "₹2.5 – 8 લાખ", "₹2.5 – 8 लाख")],
    ["above_8l", L("Above ₹8 lakh", "₹8 लाख से अधिक", "₹8 લાખથી વધુ", "₹8 लाखांपेक्षा जास्त")],
  ],
  communities: [
    ["sc_st", L("SC / ST", "अनुसूचित जाति / जनजाति", "અનુસૂચિત જાતિ / જનજાતિ", "अनुसूचित जाती / जमाती")],
    ["obc", L("OBC", "अन्य पिछड़ा वर्ग (OBC)", "અન્ય પછાત વર્ગ (OBC)", "इतर मागास वर्ग (OBC)")],
    ["general", L("General", "सामान्य", "સામાન્ય", "खुला")],
  ],
  occupations: [
    ["student", L("Student", "छात्र", "વિદ્યાર્થી", "विद्यार्थी")],
    ["farmer", L("Farmer", "किसान", "ખેડૂત", "शेतकरी")],
    ["unemployed", L("Unemployed", "बेरोज़गार", "બેરોજગાર", "बेरोजगार")],
    ["employed", L("Employed / self-employed", "नौकरीपेशा / स्वरोज़गार", "નોકરિયાત / સ્વરોજગાર", "नोकरदार / स्वयंरोजगार")],
    ["homemaker", L("Homemaker", "गृहिणी", "ગૃહિણી", "गृहिणी")],
  ],
};
const opts = (list, lang) => list.map(([id, t]) => ({ id, title: tr(t, lang) }));

// ---------------------------------------------------------------------------
// Department catalogue. Service types:
//   bill        -> LOOKUP -> BILL_DETAILS (pay)
//   status      -> LOOKUP -> RESULT
//   grievance   -> GRIEVANCE -> RESULT (ticket)
//   eligibility -> ELIGIBILITY -> RESULT (scheme list)
//   faq         -> FAQ_LIST -> FAQ_ANSWER
// ---------------------------------------------------------------------------
const FAQ_TITLE = L("FAQs", "सामान्य प्रश्न", "વારંવાર પૂછાતા પ્રશ્નો", "नेहमीचे प्रश्न");
const OTHER = L("Other", "अन्य", "અન્ય", "इतर");
const CONSUMER = L("Consumer", "उपभोक्ता", "ગ્રાહક", "ग्राहक");
const APP_NO = L("Application number", "आवेदन संख्या", "અરજી નંબર", "अर्ज क्रमांक");

const DEPARTMENTS = [
  {
    id: "electricity",
    name: L("Electricity Board", "बिजली बोर्ड", "વીજળી બોર્ડ", "वीज मंडळ"),
    tagline: L("Pay electricity bill, report power outage", "बिजली बिल भरें, बिजली कटौती की शिकायत करें",
      "વીજળી બિલ ભરો, વીજ કાપની ફરિયાદ કરો", "वीज बिल भरा, वीज खंडिताची तक्रार करा"),
    services: [
      { id: "pay_bill", type: "bill",
        title: L("Pay Electricity Bill", "बिजली बिल भरें", "વીજળી બિલ ભરો", "वीज बिल भरा"),
        meta: L("View dues and pay instantly", "बकाया देखें और तुरंत भुगतान करें", "બાકી રકમ જુઓ અને તરત ચૂકવો", "थकबाकी पहा आणि लगेच भरा"),
        input_label: L("Consumer number", "उपभोक्ता संख्या", "ગ્રાહક નંબર", "ग्राहक क्रमांक"),
        helper: L("Your consumer number is printed at the top of your bill.", "उपभोक्ता संख्या आपके बिल के ऊपर छपी होती है।",
          "ગ્રાહક નંબર તમારા બિલની ઉપર છાપેલો હોય છે.", "ग्राहक क्रमांक तुमच्या बिलाच्या वरच्या बाजूला छापलेला असतो."),
        bill_label: CONSUMER,
        period: L("Oct – Nov 2026", "अक्टूबर – नवंबर 2026", "ઓક્ટોબર – નવેમ્બર 2026", "ऑक्टोबर – नोव्हेंबर 2026") },
      { id: "power_complaint", type: "grievance", sla_days: 1,
        title: L("Report Power Issue", "बिजली समस्या दर्ज करें", "વીજળી સમસ્યા નોંધાવો", "वीज समस्येची तक्रार करा"),
        meta: L("Outage, voltage, meter, line fault", "कटौती, वोल्टेज, मीटर, लाइन खराबी", "વીજ કાપ, વોલ્ટેજ, મીટર, લાઇન ખામી", "वीज खंडित, व्होल्टेज, मीटर, लाईन बिघाड"),
        categories: [
          L("Power outage", "बिजली गुल", "વીજળી ગુલ", "वीज खंडित"),
          L("Low / high voltage", "कम / ज़्यादा वोल्टेज", "ઓછો / વધુ વોલ્ટેજ", "कमी / जास्त व्होल्टेज"),
          L("Meter not working", "मीटर काम नहीं कर रहा", "મીટર કામ કરતું નથી", "मीटर काम करत नाही"),
          L("Fallen line or pole", "गिरी हुई लाइन या खंभा", "પડેલી લાઇન કે થાંભલો", "पडलेली लाईन किंवा खांब"),
          L("Billing dispute", "बिल संबंधी विवाद", "બિલ અંગે વિવાદ", "बिलाबाबत वाद"),
        ] },
      { id: "faq", type: "faq", title: FAQ_TITLE,
        meta: L("Tariffs, new connection, name change", "टैरिफ, नया कनेक्शन, नाम परिवर्तन", "ટેરિફ, નવું જોડાણ, નામ ફેરફાર", "दर, नवीन जोडणी, नाव बदल") },
    ],
    faqs: [
      { id: "new_conn",
        q: L("How do I apply for a new connection?", "नए कनेक्शन के लिए आवेदन कैसे करें?", "નવા જોડાણ માટે અરજી કેવી રીતે કરવી?", "नवीन जोडणीसाठी अर्ज कसा करावा?"),
        a: L("Apply online on the department portal or at your section office.\n\n**Documents:** ID proof, ownership or rental proof, building approval (for commercial).\n**Time:** typically 7–30 days depending on load.",
          "विभाग के पोर्टल पर या अपने सेक्शन कार्यालय में आवेदन करें।\n\n**दस्तावेज़:** पहचान प्रमाण, स्वामित्व या किराया प्रमाण, भवन स्वीकृति (व्यावसायिक के लिए)।\n**समय:** लोड के अनुसार आमतौर पर 7–30 दिन।",
          "વિભાગના પોર્ટલ પર અથવા તમારી સેક્શન ઓફિસમાં અરજી કરો.\n\n**દસ્તાવેજો:** ઓળખનો પુરાવો, માલિકી અથવા ભાડાનો પુરાવો, બાંધકામ મંજૂરી (વ્યાપારી માટે).\n**સમય:** લોડ મુજબ સામાન્ય રીતે 7–30 દિવસ.",
          "विभागाच्या पोर्टलवर किंवा तुमच्या विभागीय कार्यालयात अर्ज करा.\n\n**कागदपत्रे:** ओळखपत्र, मालकी किंवा भाडे पुरावा, इमारत मंजुरी (व्यावसायिकसाठी).\n**कालावधी:** लोडनुसार साधारणपणे 7–30 दिवस.") },
      { id: "name_change",
        q: L("How do I change the name on my connection?", "कनेक्शन पर नाम कैसे बदलें?", "જોડાણ પર નામ કેવી રીતે બદલવું?", "जोडणीवरील नाव कसे बदलावे?"),
        a: L("Submit a name transfer request with the sale deed or legal heir certificate, ID proof and the latest paid bill.",
          "बिक्री विलेख या कानूनी वारिस प्रमाण पत्र, पहचान प्रमाण और नवीनतम भुगतान किए गए बिल के साथ नाम हस्तांतरण अनुरोध जमा करें।",
          "વેચાણ દસ્તાવેજ અથવા કાનૂની વારસદાર પ્રમાણપત્ર, ઓળખનો પુરાવો અને છેલ્લા ભરેલા બિલ સાથે નામ ટ્રાન્સફરની અરજી કરો.",
          "खरेदीखत किंवा कायदेशीर वारस प्रमाणपत्र, ओळखपत्र आणि शेवटचे भरलेले बिल यांसह नाव हस्तांतरणाचा अर्ज करा.") },
      { id: "high_bill",
        q: L("Why is my bill higher than usual?", "मेरा बिल सामान्य से ज़्यादा क्यों है?", "મારું બિલ સામાન્ય કરતાં વધુ કેમ છે?", "माझे बिल नेहमीपेक्षा जास्त का आहे?"),
        a: L("Bills are raised every two months. Higher consumption moves you into a higher tariff slab. If you suspect a meter fault, use **Report Power Issue → Meter not working**.",
          "बिल हर दो महीने में आता है। ज़्यादा खपत होने पर ऊँचा टैरिफ स्लैब लागू होता है। मीटर खराब लगे तो **बिजली समस्या दर्ज करें → मीटर काम नहीं कर रहा** चुनें।",
          "બિલ દર બે મહિને આવે છે. વધુ વપરાશથી ઊંચો ટેરિફ સ્લેબ લાગુ પડે છે. મીટરમાં ખામી લાગે તો **વીજળી સમસ્યા નોંધાવો → મીટર કામ કરતું નથી** પસંદ કરો.",
          "बिल दर दोन महिन्यांनी येते. जास्त वापरामुळे जास्त दराचा टप्पा लागू होतो. मीटर बिघडल्याचा संशय असल्यास **वीज समस्येची तक्रार करा → मीटर काम करत नाही** निवडा.") },
    ],
  },
  {
    id: "municipal",
    name: L("Municipal Administration", "नगर प्रशासन", "નગરપાલિકા વહીવટ", "महानगरपालिका प्रशासन"),
    tagline: L("Property tax, water charges, civic complaints", "संपत्ति कर, जल शुल्क, नागरिक शिकायतें",
      "મિલકત વેરો, પાણી વેરો, નાગરિક ફરિયાદો", "मालमत्ता कर, पाणीपट्टी, नागरी तक्रारी"),
    services: [
      { id: "property_tax", type: "bill",
        title: L("Pay Property Tax", "संपत्ति कर भरें", "મિલકત વેરો ભરો", "मालमत्ता कर भरा"),
        meta: L("Half-yearly property tax", "अर्धवार्षिक संपत्ति कर", "અર્ધવાર્ષિક મિલકત વેરો", "सहामाही मालमत्ता कर"),
        input_label: L("Assessment number", "असेसमेंट संख्या", "આકારણી નંબર", "मूल्यांकन क्रमांक"),
        helper: L("Find the assessment number on your previous tax receipt.", "असेसमेंट संख्या आपकी पिछली कर रसीद पर मिलेगी।",
          "આકારણી નંબર તમારી અગાઉની વેરા પાવતી પર મળશે.", "मूल्यांकन क्रमांक तुमच्या मागील कर पावतीवर मिळेल."),
        bill_label: L("Owner", "स्वामी", "માલિક", "मालक"),
        period: L("2nd half-year 2026–27", "द्वितीय छमाही 2026–27", "બીજું છમાસિક 2026–27", "दुसरे सहामाही 2026–27") },
      { id: "water_charges", type: "bill",
        title: L("Pay Water Charges", "जल शुल्क भरें", "પાણી વેરો ભરો", "पाणीपट्टी भरा"),
        meta: L("Water and sewerage charges", "जल और सीवरेज शुल्क", "પાણી અને ગટર વેરો", "पाणी व मलनिःसारण शुल्क"),
        input_label: L("Water connection no.", "जल कनेक्शन संख्या", "પાણી જોડાણ નંબર", "पाणी जोडणी क्रमांक"),
        helper: L("The connection number is on your water bill or card.", "कनेक्शन संख्या आपके जल बिल या कार्ड पर होती है।",
          "જોડાણ નંબર તમારા પાણીના બિલ અથવા કાર્ડ પર હોય છે.", "जोडणी क्रमांक तुमच्या पाणी बिलावर किंवा कार्डवर असतो."),
        bill_label: CONSUMER,
        period: L("Oct – Dec 2026", "अक्टूबर – दिसंबर 2026", "ઓક્ટોબર – ડિસેમ્બર 2026", "ऑक्टोबर – डिसेंबर 2026") },
      { id: "civic_complaint", type: "grievance", sla_days: 3,
        title: L("Civic Complaint", "नागरिक शिकायत", "નાગરિક ફરિયાદ", "नागरी तक्रार"),
        meta: L("Garbage, streetlight, roads, drainage", "कचरा, स्ट्रीटलाइट, सड़क, नाली", "કચરો, સ્ટ્રીટલાઇટ, રસ્તા, ગટર", "कचरा, पथदिवे, रस्ते, गटार"),
        categories: [
          L("Garbage not cleared", "कचरा नहीं उठाया गया", "કચરો ઉપાડાયો નથી", "कचरा उचलला नाही"),
          L("Streetlight not working", "स्ट्रीटलाइट खराब है", "સ્ટ્રીટલાઇટ બંધ છે", "पथदिवा बंद आहे"),
          L("Pothole / damaged road", "गड्ढा / टूटी सड़क", "ખાડો / તૂટેલો રસ્તો", "खड्डा / खराब रस्ता"),
          L("Drainage overflow", "नाली ओवरफ्लो", "ગટર ઉભરાય છે", "गटार तुंबले"),
          L("Mosquito menace", "मच्छरों की समस्या", "મચ્છરોનો ત્રાસ", "डासांचा उपद्रव"),
          L("Stray animals", "आवारा पशु", "રખડતાં પશુ", "भटकी जनावरे"),
        ] },
      { id: "faq", type: "faq", title: FAQ_TITLE,
        meta: L("Tax, trade licence", "कर, व्यापार लाइसेंस", "વેરો, વેપાર લાઇસન્સ", "कर, व्यापार परवाना") },
    ],
    faqs: [
      { id: "trade_licence",
        q: L("How do I renew my trade licence?", "व्यापार लाइसेंस का नवीनीकरण कैसे करें?", "વેપાર લાઇસન્સ કેવી રીતે રિન્યૂ કરવું?", "व्यापार परवान्याचे नूतनीकरण कसे करावे?"),
        a: L("Renew online before 31 March each year using your licence number. A late fee applies after the due date.",
          "हर वर्ष 31 मार्च से पहले लाइसेंस संख्या से ऑनलाइन नवीनीकरण करें। अंतिम तिथि के बाद विलंब शुल्क लगता है।",
          "દર વર્ષે 31 માર્ચ પહેલાં લાઇસન્સ નંબરથી ઓનલાઇન રિન્યૂ કરો. છેલ્લી તારીખ પછી લેટ ફી લાગે છે.",
          "दरवर्षी 31 मार्चपूर्वी परवाना क्रमांक वापरून ऑनलाइन नूतनीकरण करा. मुदतीनंतर विलंब शुल्क लागते.") },
      { id: "tax_revision",
        q: L("How do I request a property tax revision?", "संपत्ति कर संशोधन का अनुरोध कैसे करें?", "મિલકત વેરામાં સુધારાની અરજી કેવી રીતે કરવી?", "मालमत्ता कर सुधारणेसाठी अर्ज कसा करावा?"),
        a: L("Submit a revision petition to the ward office with building plan, sale deed and the latest tax receipt.",
          "भवन नक्शा, बिक्री विलेख और नवीनतम कर रसीद के साथ वार्ड कार्यालय में संशोधन याचिका जमा करें।",
          "બાંધકામ નકશો, વેચાણ દસ્તાવેજ અને છેલ્લી વેરા પાવતી સાથે વોર્ડ ઓફિસમાં સુધારા અરજી કરો.",
          "इमारत आराखडा, खरेदीखत आणि शेवटची कर पावती यांसह प्रभाग कार्यालयात सुधारणा अर्ज करा.") },
    ],
  },
  {
    id: "social_welfare",
    name: L("Social Welfare", "समाज कल्याण", "સમાજ કલ્યાણ", "समाज कल्याण"),
    tagline: L("Check scheme eligibility and application status", "योजना पात्रता और आवेदन स्थिति देखें",
      "યોજના પાત્રતા અને અરજીની સ્થિતિ તપાસો", "योजना पात्रता आणि अर्जाची स्थिती तपासा"),
    services: [
      { id: "eligibility", type: "eligibility",
        title: L("Check Scheme Eligibility", "योजना पात्रता जाँचें", "યોજના પાત્રતા તપાસો", "योजना पात्रता तपासा"),
        meta: L("Find schemes you qualify for", "अपनी पात्र योजनाएँ खोजें", "તમારા માટેની યોજનાઓ શોધો", "तुमच्यासाठी योजना शोधा") },
      { id: "app_status", type: "status",
        title: L("Application Status", "आवेदन की स्थिति", "અરજીની સ્થિતિ", "अर्जाची स्थिती"),
        meta: L("Track your scheme application", "अपने योजना आवेदन को ट्रैक करें", "તમારી યોજના અરજી ટ્રેક કરો", "तुमच्या योजना अर्जाचा मागोवा घ्या"),
        input_label: APP_NO,
        helper: L("Enter the application number from your acknowledgement slip (e.g. SW2026001234).",
          "पावती पर लिखी आवेदन संख्या दर्ज करें (जैसे SW2026001234)।",
          "પહોંચ પરનો અરજી નંબર દાખલ કરો (દા.ત. SW2026001234).",
          "पोचपावतीवरील अर्ज क्रमांक टाका (उदा. SW2026001234).") },
      { id: "faq", type: "faq", title: FAQ_TITLE,
        meta: L("Documents, payments", "दस्तावेज़, भुगतान", "દસ્તાવેજો, ચુકવણી", "कागदपत्रे, पेमेंट") },
    ],
    faqs: [
      { id: "documents",
        q: L("What documents are generally needed?", "आमतौर पर कौन-से दस्तावेज़ चाहिए?", "સામાન્ય રીતે કયા દસ્તાવેજો જોઈએ?", "साधारणपणे कोणती कागदपत्रे लागतात?"),
        a: L("Aadhaar, ration card, income certificate, caste certificate (if applicable) and bank passbook linked to Aadhaar.",
          "आधार, राशन कार्ड, आय प्रमाण पत्र, जाति प्रमाण पत्र (यदि लागू हो) और आधार से जुड़ी बैंक पासबुक।",
          "આધાર, રેશન કાર્ડ, આવકનો દાખલો, જાતિનો દાખલો (જો લાગુ પડે) અને આધાર સાથે જોડાયેલી બેંક પાસબુક.",
          "आधार, रेशन कार्ड, उत्पन्नाचा दाखला, जातीचा दाखला (लागू असल्यास) आणि आधारशी जोडलेले बँक पासबुक.") },
      { id: "payment",
        q: L("How is the benefit paid?", "लाभ का भुगतान कैसे होता है?", "લાભની ચુકવણી કેવી રીતે થાય છે?", "लाभ कसा दिला जातो?"),
        a: L("Benefits are paid by Direct Benefit Transfer (DBT) to the Aadhaar-linked bank account.",
          "लाभ प्रत्यक्ष लाभ अंतरण (DBT) द्वारा आधार से जुड़े बैंक खाते में भेजा जाता है।",
          "લાભ ડાયરેક્ટ બેનિફિટ ટ્રાન્સફર (DBT) દ્વારા આધાર સાથે જોડાયેલા બેંક ખાતામાં જમા થાય છે.",
          "लाभ थेट लाभ हस्तांतरणाद्वारे (DBT) आधारशी जोडलेल्या बँक खात्यात जमा होतो.") },
    ],
  },
  {
    id: "revenue",
    name: L("Revenue Administration", "राजस्व प्रशासन", "મહેસૂલ વહીવટ", "महसूल प्रशासन"),
    tagline: L("Certificate status and revenue grievances", "प्रमाण पत्र स्थिति और राजस्व शिकायतें",
      "પ્રમાણપત્રની સ્થિતિ અને મહેસૂલ ફરિયાદો", "प्रमाणपत्र स्थिती आणि महसूल तक्रारी"),
    services: [
      { id: "cert_status", type: "status",
        title: L("Certificate Status", "प्रमाण पत्र की स्थिति", "પ્રમાણપત્રની સ્થિતિ", "प्रमाणपत्राची स्थिती"),
        meta: L("Income, caste, domicile", "आय, जाति, मूल निवास", "આવક, જાતિ, રહેઠાણ", "उत्पन्न, जात, अधिवास"),
        input_label: APP_NO,
        helper: L("Enter the application number from your CSC receipt (e.g. RV2026005678).",
          "CSC रसीद पर लिखी आवेदन संख्या दर्ज करें (जैसे RV2026005678)।",
          "CSC પાવતી પરનો અરજી નંબર દાખલ કરો (દા.ત. RV2026005678).",
          "CSC पावतीवरील अर्ज क्रमांक टाका (उदा. RV2026005678).") },
      { id: "revenue_grievance", type: "grievance", sla_days: 7,
        title: L("Raise a Grievance", "शिकायत दर्ज करें", "ફરિયાદ નોંધાવો", "तक्रार नोंदवा"),
        meta: L("Delays, mutation, land records", "देरी, दाखिल-खारिज, भूमि अभिलेख", "વિલંબ, નામફેર, જમીન રેકર્ડ", "विलंब, फेरफार, जमीन अभिलेख"),
        categories: [
          L("Certificate delayed", "प्रमाण पत्र में देरी", "પ્રમાણપત્રમાં વિલંબ", "प्रमाणपत्रास विलंब"),
          L("Land mutation issue", "दाखिल-खारिज की समस्या", "નામફેરની સમસ્યા", "फेरफार समस्या"),
          L("Land record correction", "भूमि अभिलेख सुधार", "જમીન રેકર્ડ સુધારો", "जमीन अभिलेख दुरुस्ती"),
          L("Encroachment", "अतिक्रमण", "દબાણ", "अतिक्रमण"),
          OTHER,
        ] },
      { id: "faq", type: "faq", title: FAQ_TITLE,
        meta: L("Fees, timelines", "शुल्क, समय-सीमा", "ફી, સમયમર્યાદા", "शुल्क, कालमर्यादा") },
    ],
    faqs: [
      { id: "income_cert",
        q: L("How long does an income certificate take?", "आय प्रमाण पत्र में कितना समय लगता है?", "આવકનો દાખલો મળતાં કેટલો સમય લાગે?", "उत्पन्नाचा दाखला मिळायला किती वेळ लागतो?"),
        a: L("Usually around 7–15 working days after the application reaches the Patwari / Tehsildar office.",
          "आवेदन पटवारी / तहसीलदार कार्यालय पहुँचने के बाद आमतौर पर 7–15 कार्य दिवस।",
          "અરજી તલાટી / મામલતદાર કચેરીએ પહોંચ્યા પછી સામાન્ય રીતે 7–15 કામકાજના દિવસ.",
          "अर्ज तलाठी / तहसीलदार कार्यालयात पोहोचल्यानंतर साधारणपणे 7–15 कामकाजाचे दिवस.") },
      { id: "cert_fee",
        q: L("What is the fee for a certificate?", "प्रमाण पत्र का शुल्क कितना है?", "પ્રમાણપત્રની ફી કેટલી છે?", "प्रमाणपत्रासाठी शुल्क किती आहे?"),
        a: L("A nominal service fee is charged at Common Service Centres (CSC). Check the centre for the current fee.",
          "कॉमन सर्विस सेंटर (CSC) पर मामूली सेवा शुल्क लगता है। वर्तमान शुल्क केंद्र पर पता करें।",
          "કોમન સર્વિસ સેન્ટર (CSC) પર નજીવી સેવા ફી લાગે છે. હાલની ફી કેન્દ્ર પર જાણો.",
          "सामाईक सेवा केंद्रावर (CSC) नाममात्र सेवा शुल्क लागते. सध्याचे शुल्क केंद्रावर विचारा.") },
    ],
  },
  {
    id: "civil_supplies",
    name: L("Food & Civil Supplies", "खाद्य एवं नागरिक आपूर्ति", "અન્ન અને નાગરિક પુરવઠો", "अन्न व नागरी पुरवठा"),
    tagline: L("Ration entitlement and ration shop complaints", "राशन पात्रता और राशन दुकान शिकायतें",
      "રેશન હકદારી અને રેશન દુકાનની ફરિયાદો", "रेशन हक्क आणि रेशन दुकान तक्रारी"),
    services: [
      { id: "entitlement", type: "status",
        title: L("Monthly Entitlement", "मासिक राशन", "માસિક રેશન", "मासिक रेशन"),
        meta: L("See this month's ration quota", "इस महीने का राशन कोटा देखें", "આ મહિનાનો રેશન જથ્થો જુઓ", "या महिन्याचा रेशन कोटा पहा"),
        input_label: L("Ration card number", "राशन कार्ड संख्या", "રેશન કાર્ડ નંબર", "रेशन कार्ड क्रमांक"),
        helper: L("Enter the number printed on your ration card.", "अपने राशन कार्ड पर छपी संख्या दर्ज करें।",
          "તમારા રેશન કાર્ડ પર છાપેલો નંબર દાખલ કરો.", "तुमच्या रेशन कार्डवर छापलेला क्रमांक टाका.") },
      { id: "pds_complaint", type: "grievance", sla_days: 2,
        title: L("Ration Shop Complaint", "राशन दुकान शिकायत", "રેશન દુકાન ફરિયાદ", "रेशन दुकान तक्रार"),
        meta: L("Shop closed, short weight, quality", "दुकान बंद, कम तौल, गुणवत्ता", "દુકાન બંધ, ઓછું વજન, ગુણવત્તા", "दुकान बंद, कमी वजन, दर्जा"),
        categories: [
          L("Shop closed during hours", "समय पर दुकान बंद", "સમયસર દુકાન બંધ", "वेळेत दुकान बंद"),
          L("Short weighment", "कम तौल", "ઓછું વજન", "कमी वजन"),
          L("Poor quality items", "खराब गुणवत्ता का सामान", "નબળી ગુણવત્તાનો માલ", "निकृष्ट दर्जाचे धान्य"),
          L("Item not available", "सामान उपलब्ध नहीं", "માલ ઉપલબ્ધ નથી", "धान्य उपलब्ध नाही"),
          L("Add / remove family member", "परिवार सदस्य जोड़ें / हटाएँ", "કુટુંબ સભ્ય ઉમેરો / દૂર કરો", "कुटुंब सदस्य जोडा / काढा"),
          OTHER,
        ] },
      { id: "faq", type: "faq", title: FAQ_TITLE,
        meta: L("New card, portability", "नया कार्ड, पोर्टेबिलिटी", "નવું કાર્ડ, પોર્ટેબિલિટી", "नवीन कार्ड, पोर्टेबिलिटी") },
    ],
    faqs: [
      { id: "new_card",
        q: L("How do I apply for a new ration card?", "नया राशन कार्ड कैसे बनवाएँ?", "નવું રેશન કાર્ડ કેવી રીતે કઢાવવું?", "नवीन रेशन कार्डसाठी अर्ज कसा करावा?"),
        a: L("Apply online with Aadhaar of all family members, address proof and a family photograph. Field verification follows.",
          "सभी परिवार सदस्यों के आधार, पते के प्रमाण और पारिवारिक फ़ोटो के साथ ऑनलाइन आवेदन करें। इसके बाद क्षेत्रीय सत्यापन होता है।",
          "કુટુંબના તમામ સભ્યોના આધાર, સરનામાના પુરાવા અને કૌટુંબિક ફોટા સાથે ઓનલાઇન અરજી કરો. ત્યારબાદ સ્થળ ચકાસણી થાય છે.",
          "कुटुंबातील सर्व सदस्यांचे आधार, पत्त्याचा पुरावा आणि कौटुंबिक फोटो यांसह ऑनलाइन अर्ज करा. त्यानंतर प्रत्यक्ष पडताळणी होते.") },
      { id: "portability",
        q: L("Can I buy rations at any shop?", "क्या मैं किसी भी दुकान से राशन ले सकता हूँ?", "શું હું કોઈ પણ દુકાનેથી રેશન લઈ શકું?", "मी कोणत्याही दुकानातून रेशन घेऊ शकतो का?"),
        a: L("Yes. Under One Nation One Ration Card you can buy your entitlement at any fair price shop using biometric verification.",
          "हाँ। वन नेशन वन राशन कार्ड के तहत बायोमेट्रिक सत्यापन से किसी भी उचित मूल्य की दुकान से राशन ले सकते हैं।",
          "હા. વન નેશન વન રેશન કાર્ડ હેઠળ બાયોમેટ્રિક ચકાસણીથી કોઈ પણ વાજબી ભાવની દુકાનેથી રેશન લઈ શકો છો.",
          "होय. एक देश एक रेशन कार्ड योजनेअंतर्गत बायोमेट्रिक पडताळणीने कोणत्याही रास्त भाव दुकानातून रेशन घेऊ शकता.") },
    ],
  },
];

// Sample schemes for the eligibility demo. Names and rules are ILLUSTRATIVE.
const LOW_INCOME = ["below_1l", "1l_2_5l"];
const SCHEMES = [
  { name: L("Old Age Pension", "वृद्धावस्था पेंशन", "વૃદ્ધાવસ્થા પેન્શન", "वृद्धापकाळ निवृत्तीवेतन"),
    benefit: L("Monthly pension by DBT", "DBT द्वारा मासिक पेंशन", "DBT દ્વારા માસિક પેન્શન", "DBT द्वारे मासिक निवृत्तीवेतन"),
    rule: (a) => a.age_group === "60_plus" && LOW_INCOME.includes(a.income) },
  { name: L("Post-Matric Scholarship", "पोस्ट-मैट्रिक छात्रवृत्ति", "પોસ્ટ-મેટ્રિક શિષ્યવૃત્તિ", "मॅट्रिकोत्तर शिष्यवृत्ती"),
    benefit: L("Tuition and maintenance allowance", "शिक्षण शुल्क और निर्वाह भत्ता", "ટ્યુશન ફી અને નિર્વાહ ભથ્થું", "शिक्षण शुल्क व निर्वाह भत्ता"),
    rule: (a) => a.occupation === "student" && ["sc_st", "obc"].includes(a.community) && a.income !== "above_8l" },
  { name: L("Girl Student Higher Education Assistance", "छात्रा उच्च शिक्षा सहायता", "વિદ્યાર્થિની ઉચ્ચ શિક્ષણ સહાય", "विद्यार्थिनी उच्च शिक्षण सहाय्य"),
    benefit: L("Monthly assistance during college", "कॉलेज के दौरान मासिक सहायता", "કોલેજ દરમિયાન માસિક સહાય", "महाविद्यालयीन काळात मासिक मदत"),
    rule: (a) => a.gender === "female" && a.occupation === "student" && ["18_25", "below_18"].includes(a.age_group) },
  { name: L("Marriage Assistance Scheme", "विवाह सहायता योजना", "લગ્ન સહાય યોજના", "विवाह सहाय्य योजना"),
    benefit: L("One-time grant", "एकमुश्त अनुदान", "એકસામટી સહાય", "एकरकमी अनुदान"),
    rule: (a) => a.gender === "female" && ["18_25", "26_40"].includes(a.age_group) && LOW_INCOME.includes(a.income) },
  { name: L("Women's Monthly Assistance", "महिला मासिक सहायता", "મહિલા માસિક સહાય", "महिला मासिक सहाय्य"),
    benefit: L("Monthly assistance to women heads of family", "परिवार की मुखिया महिलाओं को मासिक सहायता", "કુટુંબની વડા મહિલાઓને માસિક સહાય", "कुटुंबप्रमुख महिलांना मासिक मदत"),
    rule: (a) => a.gender === "female" && a.age_group !== "below_18" && LOW_INCOME.includes(a.income) },
  { name: L("Unemployment Assistance", "बेरोज़गारी भत्ता", "બેરોજગારી ભથ્થું", "बेरोजगारी भत्ता"),
    benefit: L("Monthly stipend for registered job seekers", "पंजीकृत नौकरी चाहने वालों को मासिक भत्ता", "નોંધાયેલા નોકરી શોધનારાઓને માસિક ભથ્થું", "नोंदणीकृत नोकरी शोधणाऱ्यांना मासिक भत्ता"),
    rule: (a) => a.occupation === "unemployed" && ["18_25", "26_40"].includes(a.age_group) && a.income !== "above_8l" },
  { name: L("Farmer Crop Insurance Support", "किसान फसल बीमा सहायता", "ખેડૂત પાક વીમા સહાય", "शेतकरी पीक विमा सहाय्य"),
    benefit: L("Premium subsidy on crop insurance", "फसल बीमा प्रीमियम पर सब्सिडी", "પાક વીમા પ્રીમિયમ પર સબસિડી", "पीक विमा हप्त्यावर अनुदान"),
    rule: (a) => a.occupation === "farmer" },
  { name: L("Disability Maintenance Allowance", "दिव्यांग भरण-पोषण भत्ता", "દિવ્યાંગ નિર્વાહ ભથ્થું", "दिव्यांग निर्वाह भत्ता"),
    benefit: L("Monthly allowance", "मासिक भत्ता", "માસિક ભથ્થું", "मासिक भत्ता"),
    rule: (a) => a.disability === true || a.disability === "true" },
  { name: L("Transgender Welfare Assistance", "ट्रांसजेंडर कल्याण सहायता", "ટ્રાન્સજેન્ડર કલ્યાણ સહાય", "तृतीयपंथी कल्याण सहाय्य"),
    benefit: L("Pension, housing and skill support", "पेंशन, आवास और कौशल सहायता", "પેન્શન, આવાસ અને કૌશલ્ય સહાય", "निवृत्तीवेतन, घरकुल व कौशल्य सहाय्य"),
    rule: (a) => a.gender === "transgender" },
];

const STAGES = [
  [L("Received", "प्राप्त", "પ્રાપ્ત", "प्राप्त"),
   L("Your application has been received and is awaiting verification.", "आपका आवेदन प्राप्त हो गया है और सत्यापन की प्रतीक्षा में है।",
     "તમારી અરજી મળી ગઈ છે અને ચકાસણીની રાહ જોઈ રહી છે.", "तुमचा अर्ज प्राप्त झाला असून पडताळणीच्या प्रतीक्षेत आहे.")],
  [L("Under field verification", "क्षेत्रीय सत्यापन जारी", "ક્ષેત્રીય ચકાસણી ચાલુ", "क्षेत्रीय पडताळणी सुरू"),
   L("A field officer will verify your details.", "क्षेत्रीय अधिकारी आपके विवरण का सत्यापन करेंगे।",
     "ક્ષેત્રીય અધિકારી તમારી વિગતો ચકાસશે.", "क्षेत्रीय अधिकारी तुमच्या तपशिलांची पडताळणी करतील.")],
  [L("Approved", "स्वीकृत", "મંજૂર", "मंजूर"),
   L("Approved. The certificate / benefit will be issued shortly.", "स्वीकृत। प्रमाण पत्र / लाभ जल्द जारी किया जाएगा।",
     "મંજૂર. પ્રમાણપત્ર / લાભ ટૂંક સમયમાં જારી થશે.", "मंजूर. प्रमाणपत्र / लाभ लवकरच दिला जाईल.")],
  [L("Issued", "जारी", "જારી", "जारी"),
   L("Issued. Download it from the portal or collect it at your nearest Common Service Centre (CSC).",
     "जारी। पोर्टल से डाउनलोड करें या नज़दीकी कॉमन सर्विस सेंटर (CSC) से प्राप्त करें।",
     "જારી. પોર્ટલ પરથી ડાઉનલોડ કરો અથવા નજીકના કોમન સર્વિસ સેન્ટર (CSC) પરથી મેળવો.",
     "जारी. पोर्टलवरून डाउनलोड करा किंवा जवळच्या सामाईक सेवा केंद्रातून (CSC) घ्या.")],
  [L("Returned for clarification", "स्पष्टीकरण हेतु लौटाया गया", "સ્પષ્ટતા માટે પરત", "स्पष्टीकरणासाठी परत"),
   L("Additional documents are required. Please visit your nearest Common Service Centre (CSC).",
     "अतिरिक्त दस्तावेज़ आवश्यक हैं। कृपया नज़दीकी कॉमन सर्विस सेंटर (CSC) पर जाएँ।",
     "વધારાના દસ્તાવેજો જરૂરી છે. કૃપા કરીને નજીકના કોમન સર્વિસ સેન્ટર (CSC) ની મુલાકાત લો.",
     "अतिरिक्त कागदपत्रे आवश्यक आहेत. कृपया जवळच्या सामाईक सेवा केंद्राला (CSC) भेट द्या.")],
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const clip = (s, n) => ([...s].length > n ? [...s].slice(0, n - 1).join("") + "…" : s);
const findDept = (id) => DEPARTMENTS.find((d) => d.id === id);
const findService = (dept, id) => dept && dept.services.find((s) => s.id === id);
const districtName = (id, lang) => { const d = DISTRICTS.find(([k]) => k === id); return d ? tr(d[1], lang) : id; };

function hash(str) {
  let h = 2166136261;
  for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return Math.abs(h);
}
const SAMPLE_NAMES = ["Rajesh Sharma", "Priya Verma", "Amit Gupta", "Neha Singh", "Suresh Yadav", "Anjali Mehta", "Vikram Chauhan", "Pooja Agarwal"];
const inr = (n) => "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dateIn = (d, lang) => d.toLocaleDateString(LOCALE[lang] || "en-IN", { day: "2-digit", month: "short", year: "numeric" });
const line = (label, value, lang) => `**${tr(label, lang)}:** ${value}`;

function logoFor(deptId) {
  // Drop a small square PNG (<100 KB) at assets/<department_id>.png to show a logo.
  const p = path.join(__dirname, "assets", `${deptId}.png`);
  return fs.existsSync(p) ? fs.readFileSync(p).toString("base64") : null;
}

function ticketNo(deptId) {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `GRV-${deptId.slice(0, 3).toUpperCase()}-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
}

const grievances = new Map(); // in-memory store for the demo (not kept between Vercel requests)

// ---------------------------------------------------------------------------
// Screen builders
// ---------------------------------------------------------------------------
function languageScreen() {
  return { screen: "LANGUAGE", data: {} };
}

function departmentScreen(lang) {
  return {
    screen: "DEPARTMENT",
    data: {
      lang,
      heading: tr(UI.dept_heading, lang),
      list_label: tr(UI.departments, lang),
      button: tr(UI.continue, lang),
      departments: DEPARTMENTS.map((d) => {
        const item = { id: d.id, title: clip(tr(d.name, lang), 30), description: tr(d.tagline, lang) };
        const logo = logoFor(d.id);
        if (logo) Object.assign(item, { image: logo, "alt-text": tr(d.name, lang) });
        return item;
      }),
    },
  };
}

function servicesScreen(dept, lang) {
  return {
    screen: "SERVICES",
    data: {
      lang,
      department_id: dept.id,
      department_name: tr(dept.name, lang),
      list_label: tr(UI.what_to_do, lang),
      button: tr(UI.continue, lang),
      services: dept.services.map((s) => ({ id: s.id, title: clip(tr(s.title, lang), 30), description: tr(s.meta, lang) })),
    },
  };
}

function serviceEntryScreen(dept, svc, lang) {
  switch (svc.type) {
    case "bill":
    case "status":
      return {
        screen: "LOOKUP",
        data: {
          lang,
          op: svc.type === "bill" ? "fetch_bill" : "fetch_status",
          department_id: dept.id,
          service_id: svc.id,
          heading: tr(svc.title, lang),
          helper: tr(svc.helper, lang),
          input_label: tr(svc.input_label, lang),
          button_label: tr(svc.type === "bill" ? UI.fetch_bill : UI.check_status, lang),
        },
      };
    case "grievance":
      return {
        screen: "GRIEVANCE",
        data: {
          lang,
          department_id: dept.id,
          service_id: svc.id,
          heading: `${tr(dept.name, lang)} – ${tr(svc.title, lang)}`,
          l_category: tr(UI.complaint_type, lang),
          l_district: tr(UI.district, lang),
          l_locality: tr(UI.locality, lang),
          l_description: tr(UI.describe, lang),
          l_photo: tr(UI.photo, lang),
          button: tr(UI.submit_complaint, lang),
          categories: svc.categories.map((c, i) => ({ id: `c${i}`, title: tr(c, lang) })),
          districts: opts(DISTRICTS, lang),
        },
      };
    case "eligibility":
      return {
        screen: "ELIGIBILITY",
        data: {
          lang,
          department_id: dept.id,
          service_id: svc.id,
          heading: tr(UI.elig_heading, lang),
          intro: tr(UI.elig_intro, lang),
          l_age: tr(UI.age_group, lang),
          l_gender: tr(UI.gender, lang),
          l_income: tr(UI.income, lang),
          l_community: tr(UI.community, lang),
          l_occupation: tr(UI.occupation, lang),
          l_disability: tr(UI.disability, lang),
          l_district: tr(UI.district, lang),
          button: tr(UI.check_elig, lang),
          ages: opts(OPTIONS.ages, lang),
          genders: opts(OPTIONS.genders, lang),
          incomes: opts(OPTIONS.incomes, lang),
          communities: opts(OPTIONS.communities, lang),
          occupations: opts(OPTIONS.occupations, lang),
          districts: opts(DISTRICTS, lang),
        },
      };
    case "faq":
      return {
        screen: "FAQ_LIST",
        data: {
          lang,
          department_id: dept.id,
          department_name: tr(dept.name, lang),
          list_label: tr(UI.faqs_label, lang),
          button: tr(UI.view_answer, lang),
          faqs: dept.faqs.map((f) => ({ id: f.id, title: clip(tr(f.q, lang), 30), description: tr(f.q, lang) })),
        },
      };
  }
  throw new Error(`Unknown service type ${svc.type}`);
}

function result(lang, intent, department_id, reference, heading, body) {
  return { screen: "RESULT", data: { lang, intent, department_id, reference, heading, body, button: tr(UI.done, lang) } };
}

function fetchBill(dept, svc, ref, screen, lang) {
  const refClean = String(ref || "").trim();
  if (!/^[A-Za-z0-9\-\/]{4,30}$/.test(refClean) || /^0+$/.test(refClean)) {
    return { screen, data: { error_message: fmt("not_found", lang, refClean) } };
  }
  // ---- Replace with the department billing API ----
  const h = hash(svc.id + refClean);
  const amount = 200 + (h % 480000) / 100; // ₹200 – ₹5,000
  const due = dateIn(new Date(Date.now() + 14 * 864e5), lang);
  return {
    screen: "BILL_DETAILS",
    data: {
      lang,
      department_id: dept.id,
      service_id: svc.id,
      reference_no: refClean,
      amount: amount.toFixed(2),
      heading: tr(UI.your_bill, lang),
      caption: tr(UI.pay_caption, lang),
      button: tr(UI.proceed_to_pay, lang),
      summary: [
        line(UI.department, tr(dept.name, lang), lang),
        line(svc.bill_label, SAMPLE_NAMES[h % SAMPLE_NAMES.length], lang),
        line(svc.input_label, refClean, lang),
        line(UI.period, tr(svc.period, lang), lang),
        line(UI.amount_due, inr(amount), lang),
        line(UI.due_date, due, lang),
      ].join("\n"),
    },
  };
}

function fetchStatus(dept, svc, ref, screen, lang) {
  const refClean = String(ref || "").trim().toUpperCase();
  if (refClean.length < 4 || /^0+$/.test(refClean)) {
    return { screen, data: { error_message: fmt("not_found", lang, refClean) } };
  }
  const h = hash(svc.id + refClean);

  if (grievances.has(refClean)) {
    const g = grievances.get(refClean);
    return result(lang, "status_checked", dept.id, refClean, tr(UI.complaint_status, lang), [
      line(UI.ticket_no, refClean, lang),
      line(UI.category, tr(g.category, lang), lang),
      line(UI.status, tr(UI.assigned, lang), lang),
      line(UI.raised_on, dateIn(g.date, lang), lang),
    ].join("\n"));
  }

  if (svc.id === "entitlement") {
    const members = 1 + (h % 5);
    return result(lang, "entitlement_checked", dept.id, refClean, tr(UI.entitlement_heading, lang), [
      line(UI.ration_card, refClean, lang),
      line(UI.card_holder, SAMPLE_NAMES[h % SAMPLE_NAMES.length], lang),
      line(UI.members, members, lang),
      "",
      `• ${tr(UI.wheat, lang)}: ${members * 3} kg`,
      `• ${tr(UI.rice, lang)}: ${members * 2} kg`,
      `• ${tr(UI.sugar, lang)}: ${members > 2 ? 2 : 1} kg`,
      `• ${tr(UI.pulses, lang)}: 1 kg`,
      "",
      line(UI.collected, tr(h % 2 ? UI.yes : UI.not_yet, lang), lang),
    ].join("\n"));
  }

  const [stage, note] = STAGES[h % STAGES.length];
  return result(lang, "status_checked", dept.id, refClean, tr(UI.app_status, lang), [
    line(UI.app_no, refClean, lang),
    line(UI.service, tr(svc.title, lang), lang),
    line(UI.status, tr(stage, lang), lang),
    "",
    tr(note, lang),
  ].join("\n"));
}

function submitGrievance(dept, svc, p, lang) {
  const idx = Number(String(p.category).replace("c", ""));
  const category = svc.categories[idx] || p.category;
  const ticket = ticketNo(dept.id);
  const photoCount = Array.isArray(p.photos) ? p.photos.length : 0;
  // ---- Replace with the grievance portal / CRM API. Photos arrive encrypted;
  //      see README "Handling photos" for decrypting them from the CDN. ----
  grievances.set(ticket, { dept: dept.id, category, district: p.district, locality: p.locality,
    description: p.description, date: new Date() });
  return result(lang, "grievance_registered", dept.id, ticket, tr(UI.complaint_registered, lang), [
    line(UI.ticket_no, ticket, lang),
    line(UI.department, tr(dept.name, lang), lang),
    line(UI.category, tr(category, lang), lang),
    line(UI.location, `${p.locality}, ${districtName(p.district, lang)}`, lang),
    line(UI.photo_attached, tr(photoCount ? UI.yes : UI.no, lang), lang),
    line(UI.expected, fmt("within", lang, svc.sla_days), lang),
    "",
    tr(UI.track_note, lang),
  ].join("\n"));
}

function checkEligibility(dept, p, lang) {
  const matches = SCHEMES.filter((s) => s.rule(p));
  const body = matches.length
    ? [fmt("may_eligible", lang, matches.length), "",
       ...matches.map((s) => `• **${tr(s.name, lang)}** – ${tr(s.benefit, lang)}`), "",
       fmt("elig_footer", lang, districtName(p.district, lang))].join("\n")
    : tr(UI.none_body, lang);
  return result(lang, "eligibility_checked", dept.id, matches.map((s) => s.name.en).join("; ") || "none",
    tr(matches.length ? UI.schemes_heading : UI.none_heading, lang), body);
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
  if (action === "INIT" || action === "BACK") return languageScreen();
  if (action !== "data_exchange") throw new Error(`Unhandled action ${action}`);

  const lang = LANGS.includes(data.lang) ? data.lang : "en";
  if (data.op === "select_language") return departmentScreen(lang);

  const dept = findDept(data.department_id);
  if (!dept) return departmentScreen(lang);
  const svc = findService(dept, data.service_id);

  switch (data.op) {
    case "select_department":
      return servicesScreen(dept, lang);
    case "select_service":
      return svc ? serviceEntryScreen(dept, svc, lang) : servicesScreen(dept, lang);
    case "fetch_bill":
      return fetchBill(dept, svc, data.reference_no, screen, lang);
    case "fetch_status":
      return fetchStatus(dept, svc, data.reference_no, screen, lang);
    case "submit_grievance":
      return submitGrievance(dept, svc, data, lang);
    case "check_eligibility":
      return checkEligibility(dept, data, lang);
    case "faq_answer": {
      const f = dept.faqs.find((x) => x.id === data.faq_id) || dept.faqs[0];
      return { screen: "FAQ_ANSWER", data: { lang, department_id: dept.id, question: tr(f.q, lang), answer: tr(f.a, lang), button: tr(UI.done, lang) } };
    }
    default:
      throw new Error(`Unknown op ${data.op}`);
  }
}

module.exports = { handleFlowRequest, DEPARTMENTS, LANGS };