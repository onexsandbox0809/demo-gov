// Uttar Pradesh e-Services WhatsApp Flow: department catalogue + mock back-office logic.
// Languages: English (en), Hindi (hi), Gujarati (gu), Marathi (mr).
// Everything here is SAMPLE data. Scheme names and rules are ILLUSTRATIVE.
// Replace the lookup functions with calls to the real department APIs for production.

const fs = require("fs");
const path = require("path");

const LANGS = ["en", "hi", "gu", "mr"];
const LOCALE = { en: "en-IN", hi: "hi-IN", gu: "gu-IN", mr: "mr-IN" };

// Every piece of user-facing text is L(english, hindi, gujarati, marathi).
function L(en, hi, gu, mr) {
  if (!en || !hi || !gu || !mr) throw new Error(`Missing translation for: ${en}`);
  return { en, hi, gu, mr };
}
const tr = (o, lang) => (o == null ? "" : typeof o === "string" ? o : o[lang] || o.en);

// ---------------------------------------------------------------------------
// Screen text
// ---------------------------------------------------------------------------
const UI = {
  dept_heading: L("Select a department", "विभाग चुनें", "વિભાગ પસંદ કરો", "विभाग निवडा"),
  departments: L("Departments", "विभाग", "વિભાગો", "विभाग"),
  continue: L("Continue", "आगे बढ़ें", "આગળ વધો", "पुढे जा"),
  what_to_do: L("What would you like to do?", "आप क्या करना चाहते हैं?", "તમે શું કરવા માંગો છો?", "तुम्हाला काय करायचे आहे?"),
  fetch_bill: L("Fetch bill", "बिल देखें", "બિલ જુઓ", "बिल पहा"),
  check_challans: L("Check challans", "चालान देखें", "ચલણ જુઓ", "चलन पहा"),
  check_status: L("Check status", "स्थिति देखें", "સ્થિતિ જુઓ", "स्थिती पहा"),
  search: L("Search", "खोजें", "શોધો", "शोधा"),
  your_bill: L("Your bill", "आपका बिल", "તમારું બિલ", "तुमचे बिल"),
  pending_challan: L("Pending challan", "लंबित चालान", "બાકી ચલણ", "प्रलंबित चलन"),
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
  emergency_notice: L("In an emergency, call 112 now.", "आपात स्थिति में तुरंत 112 पर कॉल करें।",
    "કટોકટીમાં તરત 112 પર કૉલ કરો.", "आपत्कालीन परिस्थितीत लगेच 112 वर कॉल करा."),
  elig_intro: L(
    "Answer a few questions to see the schemes you may qualify for.",
    "कुछ सवालों के जवाब दें और जानें कि आप किन योजनाओं के पात्र हो सकते हैं।",
    "થોડા પ્રશ્નોના જવાબ આપો અને જાણો કે તમે કઈ યોજનાઓ માટે પાત્ર હોઈ શકો છો.",
    "काही प्रश्नांची उत्तरे द्या आणि तुम्ही कोणत्या योजनांसाठी पात्र असू शकता ते पहा."),
  age_group: L("Age group", "आयु वर्ग", "વય જૂથ", "वयोगट"),
  gender: L("Gender", "लिंग", "જાતિ", "लिंग"),
  marital: L("Marital status", "वैवाहिक स्थिति", "વૈવાહિક સ્થિતિ", "वैवाहिक स्थिती"),
  income: L("Annual family income", "वार्षिक पारिवारिक आय", "વાર્ષિક કૌટુંબિક આવક", "वार्षिक उत्पन्न"),
  community: L("Category", "वर्ग", "વર્ગ", "प्रवर्ग"),
  occupation: L("Occupation", "व्यवसाय", "વ્યવસાય", "व्यवसाय"),
  disability: L("I am a person with disability", "मैं दिव्यांग व्यक्ति हूँ", "હું દિવ્યાંગ વ્યક્તિ છું", "मी दिव्यांग व्यक्ती आहे"),
  check_elig: L("Check eligibility", "पात्रता जाँचें", "પાત્રતા તપાસો", "पात्रता तपासा"),
  faqs_label: L("Frequently asked questions", "अक्सर पूछे जाने वाले प्रश्न", "વારંવાર પૂછાતા પ્રશ્નો", "नेहमी विचारले जाणारे प्रश्न"),
  view_answer: L("View answer", "उत्तर देखें", "જવાબ જુઓ", "उत्तर पहा"),
  free_24x7: L("All numbers are free to call, 24x7.", "सभी नंबर निःशुल्क हैं, 24x7 उपलब्ध।",
    "બધા નંબર મફત છે, 24x7 ઉપલબ્ધ.", "सर्व क्रमांक मोफत आहेत, 24x7 उपलब्ध."),
  // Result labels
  department: L("Department", "विभाग", "વિભાગ", "विभाग"),
  period: L("Period", "अवधि", "સમયગાળો", "कालावधी"),
  amount_due: L("Amount due", "देय राशि", "બાકી રકમ", "देय रक्कम"),
  amount: L("Amount", "राशि", "રકમ", "रक्कम"),
  due_date: L("Due date", "अंतिम तिथि", "છેલ્લી તારીખ", "अंतिम तारीख"),
  vehicle_no: L("Vehicle no", "वाहन संख्या", "વાહન નંબર", "वाहन क्रमांक"),
  challan_no: L("Challan no", "चालान संख्या", "ચલણ નંબર", "चलन क्रमांक"),
  offence: L("Offence", "उल्लंघन", "ગુનો", "उल्लंघन"),
  date: L("Date", "तिथि", "તારીખ", "दिनांक"),
  place: L("Place", "स्थान", "સ્થળ", "ठिकाण"),
  unpaid: L("Unpaid", "अदत्त", "બાકી", "न भरलेले"),
  ticket_no: L("Ticket no", "टिकट संख्या", "ટિકિટ નંબર", "तिकीट क्रमांक"),
  category: L("Category", "श्रेणी", "શ્રેણી", "श्रेणी"),
  location: L("Location", "स्थान", "સ્થળ", "ठिकाण"),
  photo_attached: L("Photo attached", "फ़ोटो संलग्न", "ફોટો જોડેલ", "फोटो जोडला"),
  yes: L("Yes", "हाँ", "હા", "होय"),
  no: L("No", "नहीं", "ના", "नाही"),
  expected: L("Expected resolution", "अनुमानित समाधान", "અપેક્ષિત નિરાકરણ", "अपेक्षित निवारण"),
  track_note: L(
    "Use this ticket number to track your complaint. Updates will also be sent to this chat.",
    "इस टिकट संख्या से अपनी शिकायत की स्थिति देखें। अपडेट इसी चैट में भी भेजे जाएँगे।",
    "આ ટિકિટ નંબરથી તમારી ફરિયાદની સ્થિતિ જુઓ. અપડેટ આ ચેટમાં પણ મોકલાશે.",
    "या तिकीट क्रमांकाने तुमच्या तक्रारीची स्थिती पहा. अपडेट्स याच चॅटमध्ये पाठवले जातील."),
  complaint_registered: L("Complaint registered", "शिकायत दर्ज हो गई", "ફરિયાદ નોંધાઈ ગઈ", "तक्रार नोंदवली गेली"),
  complaint_status: L("Complaint status", "शिकायत की स्थिति", "ફરિયાદની સ્થિતિ", "तक्रारीची स्थिती"),
  raised_on: L("Raised on", "दर्ज तिथि", "નોંધણી તારીખ", "नोंदणी दिनांक"),
  assigned: L("Assigned to field officer", "क्षेत्रीय अधिकारी को सौंपा गया", "ક્ષેત્રીય અધિકારીને સોંપાયું", "क्षेत्रीय अधिकाऱ्याकडे सोपवले"),
  status: L("Status", "स्थिति", "સ્થિતિ", "स्थिती"),
  service: L("Service", "सेवा", "સેવા", "सेवा"),
  last_updated: L("Last updated", "अंतिम अपडेट", "છેલ્લે અપડેટ", "शेवटचे अपडेट"),
  app_no: L("Application no", "आवेदन संख्या", "અરજી નંબર", "अर्ज क्रमांक"),
  app_status: L("Application status", "आवेदन की स्थिति", "અરજીની સ્થિતિ", "अर्जाची स्थिती"),
  cert_status: L("Certificate status", "प्रमाण पत्र की स्थिति", "પ્રમાણપત્રની સ્થિતિ", "प्रमाणपत्राची स्थिती"),
  cert_note: L("Once issued, download it from the e-District portal or collect it at the nearest Common Service Centre (CSC).",
    "जारी होने के बाद ई-डिस्ट्रिक्ट पोर्टल से डाउनलोड करें या नज़दीकी कॉमन सर्विस सेंटर (CSC) से प्राप्त करें।",
    "જારી થયા પછી ઈ-ડિસ્ટ્રિક્ટ પોર્ટલ પરથી ડાઉનલોડ કરો અથવા નજીકના કોમન સર્વિસ સેન્ટર (CSC) પરથી મેળવો.",
    "जारी झाल्यावर ई-डिस्ट्रिक्ट पोर्टलवरून डाउनलोड करा किंवा जवळच्या सामाईक सेवा केंद्रातून (CSC) घ्या."),
  owner: L("Owner", "स्वामी", "માલિક", "मालक"),
  name: L("Name", "नाम", "નામ", "नाव"),
  rc_heading: L("Vehicle registration (RC)", "वाहन पंजीकरण (RC)", "વાહન નોંધણી (RC)", "वाहन नोंदणी (RC)"),
  vehicle: L("Vehicle", "वाहन", "વાહન", "वाहन"),
  fuel: L("Fuel", "ईंधन", "ઇંધણ", "इंधन"),
  registered_on: L("Registered on", "पंजीकरण तिथि", "નોંધણી તારીખ", "नोंदणी दिनांक"),
  fitness_till: L("Fitness valid till", "फिटनेस वैधता", "ફિટનેસ માન્યતા", "फिटनेस वैधता"),
  insurance_till: L("Insurance valid till", "बीमा वैधता", "વીમા માન્યતા", "विमा वैधता"),
  rc_status: L("RC status", "RC स्थिति", "RC સ્થિતિ", "RC स्थिती"),
  active: L("Active", "सक्रिय", "સક્રિય", "सक्रिय"),
  puc_heading: L("Pollution (PUC) certificate", "प्रदूषण (PUC) प्रमाण पत्र", "પ્રદૂષણ (PUC) પ્રમાણપત્ર", "प्रदूषण (PUC) प्रमाणपत्र"),
  cert_no: L("Certificate no", "प्रमाण पत्र संख्या", "પ્રમાણપત્ર નંબર", "प्रमाणपत्र क्रमांक"),
  tested_on: L("Tested on", "जाँच तिथि", "તપાસ તારીખ", "तपासणी दिनांक"),
  valid_till: L("Valid till", "वैधता", "માન્યતા", "वैधता"),
  valid: L("Valid", "वैध", "માન્ય", "वैध"),
  expired: L("Expired", "समाप्त", "સમાપ્ત", "कालबाह्य"),
  puc_note: L("Get your vehicle tested at any authorised PUC centre. Driving without a valid PUC can attract a fine.",
    "किसी भी अधिकृत PUC केंद्र पर वाहन की जाँच कराएँ। वैध PUC के बिना वाहन चलाने पर जुर्माना लग सकता है।",
    "કોઈપણ અધિકૃત PUC કેન્દ્ર પર વાહનની તપાસ કરાવો. માન્ય PUC વગર વાહન ચલાવવા પર દંડ થઈ શકે છે.",
    "कोणत्याही अधिकृत PUC केंद्रावर वाहनाची तपासणी करा. वैध PUC शिवाय वाहन चालवल्यास दंड होऊ शकतो."),
  dl_heading: L("Driving licence", "ड्राइविंग लाइसेंस", "ડ્રાઇવિંગ લાઇસન્સ", "वाहन चालक परवाना"),
  dl_no: L("DL no", "डीएल संख्या", "ડીએલ નંબર", "डीएल क्रमांक"),
  vehicle_class: L("Class", "श्रेणी", "વર્ગ", "वर्ग"),
  kisan_heading: L("Farmer income support", "किसान आय सहायता", "ખેડૂત આવક સહાય", "शेतकरी उत्पन्न सहाय्य"),
  reg_no: L("Registration no", "पंजीकरण संख्या", "નોંધણી નંબર", "नोंदणी क्रमांक"),
  farmer: L("Farmer", "किसान", "ખેડૂત", "शेतकरी"),
  last_instalment: L("Last instalment", "अंतिम किस्त", "છેલ્લો હપ્તો", "शेवटचा हप्ता"),
  ekyc: L("eKYC", "ई-केवाईसी", "ઈ-કેવાયસી", "ई-केवायसी"),
  completed: L("Completed", "पूर्ण", "પૂર્ણ", "पूर्ण"),
  pending: L("Pending", "लंबित", "બાકી", "प्रलंबित"),
  land_records: L("Land records", "भूमि अभिलेख", "જમીન રેકર્ડ", "जमीन अभिलेख"),
  verified: L("Verified", "सत्यापित", "ચકાસાયેલ", "पडताळलेले"),
  ekyc_note: L("Complete eKYC at the nearest CSC to receive the next instalment.",
    "अगली किस्त पाने के लिए नज़दीकी CSC पर ई-केवाईसी पूरा करें।",
    "આગલો હપ્તો મેળવવા નજીકના CSC પર ઈ-કેવાયસી પૂર્ણ કરો.",
    "पुढचा हप्ता मिळवण्यासाठी जवळच्या CSC वर ई-केवायसी पूर्ण करा."),
  claim_heading: L("Crop insurance claim", "फसल बीमा दावा", "પાક વીમા દાવો", "पीक विमा दावा"),
  claim_no: L("Claim no", "दावा संख्या", "દાવા નંબર", "दावा क्रमांक"),
  crop: L("Crop", "फसल", "પાક", "पीक"),
  wheat_rabi: L("Wheat (Rabi 2025–26)", "गेहूँ (रबी 2025–26)", "ઘઉં (રવી 2025–26)", "गहू (रब्बी 2025–26)"),
  claim_amount: L("Claim amount", "दावा राशि", "દાવાની રકમ", "दाव्याची रक्कम"),
  hcard_heading: L("Health card", "हेल्थ कार्ड", "હેલ્થ કાર્ડ", "हेल्थ कार्ड"),
  card_no: L("Card no", "कार्ड संख्या", "કાર્ડ નંબર", "कार्ड क्रमांक"),
  head_of_family: L("Head of family", "परिवार के मुखिया", "કુટુંબના વડા", "कुटुंबप्रमुख"),
  members_covered: L("Members covered", "शामिल सदस्य", "આવરી લેવાયેલા સભ્યો", "समाविष्ट सदस्य"),
  cover: L("Cover", "कवर", "કવર", "संरक्षण"),
  cover_value: L("Up to ₹5 lakh per family per year", "प्रति परिवार प्रति वर्ष ₹5 लाख तक", "કુટુંબ દીઠ વાર્ષિક ₹5 લાખ સુધી", "प्रति कुटुंब प्रति वर्ष ₹5 लाखांपर्यंत"),
  hcard_note: L("Show this card at any empanelled hospital for cashless treatment.",
    "कैशलेस इलाज के लिए किसी भी सूचीबद्ध अस्पताल में यह कार्ड दिखाएँ।",
    "કેશલેસ સારવાર માટે કોઈપણ માન્ય હોસ્પિટલમાં આ કાર્ડ બતાવો.",
    "कॅशलेस उपचारासाठी कोणत्याही सूचीबद्ध रुग्णालयात हे कार्ड दाखवा."),
  fir_heading: L("Complaint / FIR status", "शिकायत / FIR की स्थिति", "ફરિયાદ / FIR ની સ્થિતિ", "तक्रार / FIR स्थिती"),
  number: L("Number", "संख्या", "નંબર", "क्रमांक"),
  police_station: L("Police station", "थाना", "પોલીસ સ્ટેશન", "पोलीस ठाणे"),
  verify_heading: L("Verification status", "सत्यापन की स्थिति", "ચકાસણીની સ્થિતિ", "पडताळणीची स्थिती"),
  request_no: L("Request no", "अनुरोध संख्या", "વિનંતી નંબર", "विनंती क्रमांक"),
  type: L("Type", "प्रकार", "પ્રકાર", "प्रकार"),
  land_heading: L("Land record (Khatauni)", "भूलेख (खतौनी)", "જમીન રેકર્ડ (ખતૌની)", "भूमी अभिलेख (खतौनी)"),
  khata_no: L("Khata / Gata no", "खाता / गाटा संख्या", "ખાતા / ગાટા નંબર", "खाते / गाटा क्रमांक"),
  village: L("Village", "गाँव", "ગામ", "गाव"),
  tehsil: L("Tehsil", "तहसील", "તાલુકો", "तहसील"),
  area: L("Area", "क्षेत्रफल", "ક્ષેત્રફળ", "क्षेत्रफळ"),
  hectare: L("hectare", "हेक्टेयर", "હેક્ટર", "हेक्टर"),
  mutation: L("Mutation", "दाखिल-खारिज", "નામફેર", "फेरफार"),
  no_pending_mutation: L("No pending mutation", "कोई लंबित दाखिल-खारिज नहीं", "કોઈ બાકી નામફેર નથી", "कोणताही प्रलंबित फेरफार नाही"),
  entitlement_heading: L("This month's entitlement", "इस महीने का राशन", "આ મહિનાનું રેશન", "या महिन्याचे रेशन"),
  ration_card: L("Ration card", "राशन कार्ड", "રેશન કાર્ડ", "रेशन कार्ड"),
  card_holder: L("Card holder", "कार्ड धारक", "કાર્ડ ધારક", "कार्डधारक"),
  members: L("Members", "सदस्य", "સભ્યો", "सदस्य"),
  wheat: L("Wheat", "गेहूँ", "ઘઉં", "गहू"),
  rice: L("Rice", "चावल", "ચોખા", "तांदूळ"),
  collected: L("Collected this month", "इस महीने लिया गया", "આ મહિને લીધું", "या महिन्यात घेतले"),
  not_yet: L("Not yet", "अभी नहीं", "હજી નહીં", "अजून नाही"),
  labour_heading: L("Worker registration", "श्रमिक पंजीकरण", "શ્રમિક નોંધણી", "कामगार नोंदणी"),
  worker: L("Worker", "श्रमिक", "શ્રમિક", "कामगार"),
  construction_worker: L("Construction worker", "निर्माण श्रमिक", "બાંધકામ શ્રમિક", "बांधकाम कामगार"),
  renewal_due: L("Renewal due", "नवीनीकरण देय", "રિન્યૂ બાકી", "नूतनीकरण देय"),
  renewal_note: L("Renew before the due date to keep scheme benefits.", "योजना लाभ जारी रखने के लिए अंतिम तिथि से पहले नवीनीकरण करें।",
    "યોજનાના લાભ ચાલુ રાખવા છેલ્લી તારીખ પહેલાં રિન્યૂ કરો.", "योजनेचे लाभ सुरू ठेवण्यासाठी मुदतीपूर्वी नूतनीकरण करा."),
  housing_heading: L("Rural housing", "ग्रामीण आवास", "ગ્રામીણ આવાસ", "ग्रामीण घरकुल"),
  beneficiary: L("Beneficiary", "लाभार्थी", "લાભાર્થી", "लाभार्थी"),
  geotag: L("Geo-tagging", "जियो-टैगिंग", "જિયો-ટેગિંગ", "जिओ-टॅगिंग"),
  done_status: L("Done", "पूर्ण", "પૂર્ણ", "पूर्ण"),
  jobcard_heading: L("Job card and wages", "जॉब कार्ड और मज़दूरी", "જોબ કાર્ડ અને વેતન", "जॉब कार्ड व मजुरी"),
  jobcard_no: L("Job card no", "जॉब कार्ड संख्या", "જોબ કાર્ડ નંબર", "जॉब कार्ड क्रमांक"),
  household_head: L("Household head", "परिवार के मुखिया", "કુટુંબના વડા", "कुटुंबप्रमुख"),
  days_worked: L("Days worked this year", "इस वर्ष काम के दिन", "આ વર્ષે કામના દિવસ", "या वर्षी कामाचे दिवस"),
  last_wage: L("Last wage payment", "अंतिम मज़दूरी भुगतान", "છેલ્લી વેતન ચુકવણી", "शेवटचे मजुरी पेमेंट"),
  on: L("on", "को", "ના રોજ", "रोजी"),
  schemes_heading: L("Schemes you may qualify for", "आपके लिए संभावित योजनाएँ", "તમારા માટે સંભવિત યોજનાઓ", "तुमच्यासाठी संभाव्य योजना"),
  none_heading: L("No matching schemes", "कोई मेल खाती योजना नहीं", "કોઈ મેળ ખાતી યોજના નથી", "जुळणारी योजना नाही"),
  none_body: L(
    "We could not find a matching scheme for your answers. Eligibility rules change from time to time, so please check with your district office.",
    "आपके उत्तरों से मेल खाती कोई योजना नहीं मिली। पात्रता नियम समय-समय पर बदलते हैं, कृपया ज़िला कार्यालय से संपर्क करें।",
    "તમારા જવાબો સાથે મેળ ખાતી કોઈ યોજના મળી નથી. પાત્રતાના નિયમો સમયાંતરે બદલાય છે, કૃપા કરીને જિલ્લા કચેરીનો સંપર્ક કરો.",
    "तुमच्या उत्तरांशी जुळणारी योजना सापडली नाही. पात्रता नियम वेळोवेळी बदलतात, कृपया जिल्हा कार्यालयाशी संपर्क साधा."),
  // Locate results
  district_hospital: L("District Hospital", "ज़िला अस्पताल", "જિલ્લા હોસ્પિટલ", "जिल्हा रुग्णालय"),
  chc: L("Community Health Centre, Sadar", "सामुदायिक स्वास्थ्य केंद्र, सदर", "સામુદાયિક આરોગ્ય કેન્દ્ર, સદર", "सामुदायिक आरोग्य केंद्र, सदर"),
  phc: L("Primary Health Centre", "प्राथमिक स्वास्थ्य केंद्र", "પ્રાથમિક આરોગ્ય કેન્દ્ર", "प्राथमिक आरोग्य केंद्र"),
  open_247: L("Open 24x7 · Emergency, OPD", "24x7 खुला · आपातकालीन, ओपीडी", "24x7 ખુલ્લું · ઇમરજન્સી, ઓપીડી", "24x7 सुरू · आपत्कालीन, ओपीडी"),
  opd_hours: L("OPD 8 am – 2 pm · Emergency 24x7", "ओपीडी सुबह 8 – दोपहर 2 · आपातकालीन 24x7", "ઓપીડી સવારે 8 – બપોરે 2 · ઇમરજન્સી 24x7", "ओपीडी सकाळी 8 – दुपारी 2 · आपत्कालीन 24x7"),
  opd_only: L("OPD 8 am – 2 pm", "ओपीडी सुबह 8 – दोपहर 2", "ઓપીડી સવારે 8 – બપોરે 2", "ओपीडी सकाळी 8 – दुपारी 2"),
  hosp_heading: L("Hospitals near you", "आपके पास के अस्पताल", "તમારી નજીકની હોસ્પિટલો", "तुमच्या जवळची रुग्णालये"),
  hosp_note: L("For an emergency, call 108.", "आपात स्थिति में 108 पर कॉल करें।", "કટોકટીમાં 108 પર કૉલ કરો.", "आपत्कालीन परिस्थितीत 108 वर कॉल करा."),
  seed_store: L("Govt seed store, Sadar block", "राजकीय बीज भंडार, सदर ब्लॉक", "સરકારી બીજ ભંડાર, સદર બ્લોક", "शासकीय बियाणे भांडार, सदर तालुका"),
  coop: L("Cooperative society (PACS)", "सहकारी समिति (PACS)", "સહકારી મંડળી (PACS)", "सहकारी संस्था (PACS)"),
  dealer: L("Agri input dealer, main market", "कृषि निवेश विक्रेता, मुख्य बाज़ार", "કૃષિ ઇનપુટ વિક્રેતા, મુખ્ય બજાર", "कृषी निविष्ठा विक्रेता, मुख्य बाजार"),
  available: L("Available", "उपलब्ध", "ઉપલબ્ધ", "उपलब्ध"),
  low_stock: L("Low stock", "कम स्टॉक", "ઓછો સ્ટોક", "कमी साठा"),
  bags: L("bags", "बोरी", "થેલી", "पोती"),
  seed_note: L("Carry your farmer registration and Aadhaar.", "किसान पंजीकरण और आधार साथ लाएँ।",
    "ખેડૂત નોંધણી અને આધાર સાથે લાવો.", "शेतकरी नोंदणी व आधार सोबत आणा."),
  modal_price: L("Modal price", "मॉडल भाव", "સરેરાશ ભાવ", "सरासरी भाव"),
  min_price: L("Minimum", "न्यूनतम", "લઘુત્તમ", "किमान"),
  max_price: L("Maximum", "अधिकतम", "મહત્તમ", "कमाल"),
  per_quintal: L("/ quintal", "/ क्विंटल", "/ ક્વિન્ટલ", "/ क्विंटल"),
  updated: L("Updated", "अपडेट", "અપડેટ", "अपडेट"),
  mandi: L("mandi", "मंडी", "મંડી", "बाजार समिती"),
  mandi_note: L("Sample prices for the demo.", "डेमो के लिए नमूना भाव।", "ડેમો માટે નમૂના ભાવ.", "डेमोसाठी नमुना भाव."),
  rozgar_mela: L("Rozgar Mela", "रोज़गार मेला", "રોજગાર મેળો", "रोजगार मेळावा"),
  employers: L("employers", "नियोक्ता", "નોકરીદાતા", "नियोक्ते"),
  openings: L("Openings", "रिक्तियाँ", "ખાલી જગ્યાઓ", "रिक्त पदे"),
  registration: L("Registration", "पंजीकरण", "નોંધણી", "नोंदणी"),
  free_reg: L("Free, bring ID and CV", "निःशुल्क, पहचान पत्र और बायोडाटा लाएँ", "મફત, ઓળખપત્ર અને બાયોડેટા લાવો", "मोफत, ओळखपत्र व बायोडेटा आणा"),
  jobs_heading: L("Job fairs near you", "आपके पास रोज़गार मेले", "તમારી નજીક રોજગાર મેળા", "तुमच्या जवळचे रोजगार मेळावे"),
  jobs_note: L("Register on the employment portal to get alerts.", "अलर्ट पाने के लिए सेवायोजन पोर्टल पर पंजीकरण करें।",
    "અપડેટ મેળવવા રોજગાર પોર્ટલ પર નોંધણી કરો.", "सूचना मिळवण्यासाठी रोजगार पोर्टलवर नोंदणी करा."),
};

const FMT = {
  within: { en: (n) => `within ${n} working day${n > 1 ? "s" : ""}`, hi: (n) => `${n} कार्य दिवस में`, gu: (n) => `${n} કામકાજના દિવસમાં`, mr: (n) => `${n} कामकाजाच्या दिवसांत` },
  may_eligible: {
    en: (n) => `Based on your answers you **may be eligible** for ${n} scheme${n > 1 ? "s" : ""}:`,
    hi: (n) => `आपके उत्तरों के आधार पर आप **${n} योजनाओं** के पात्र हो सकते हैं:`,
    gu: (n) => `તમારા જવાબોના આધારે તમે **${n} યોજનાઓ** માટે પાત્ર હોઈ શકો છો:`,
    mr: (n) => `तुमच्या उत्तरांनुसार तुम्ही **${n} योजनांसाठी** पात्र असू शकता:`,
  },
  elig_footer: {
    en: () => "Final eligibility is confirmed after document verification. Scheme names and rules shown are illustrative.",
    hi: () => "अंतिम पात्रता दस्तावेज़ सत्यापन के बाद तय होगी। दिखाए गए योजना नाम और नियम उदाहरण मात्र हैं।",
    gu: () => "અંતિમ પાત્રતા દસ્તાવેજ ચકાસણી પછી નક્કી થશે. બતાવેલ યોજનાના નામ અને નિયમો ઉદાહરણ માત્ર છે.",
    mr: () => "अंतिम पात्रता कागदपत्र पडताळणीनंतर निश्चित होईल. दाखवलेली योजनांची नावे व नियम केवळ उदाहरणादाखल आहेत.",
  },
  not_found: {
    en: (v) => `No record found for "${v}". Please check and try again.`,
    hi: (v) => `"${v}" के लिए कोई रिकॉर्ड नहीं मिला। कृपया जाँचकर दोबारा प्रयास करें।`,
    gu: (v) => `"${v}" માટે કોઈ રેકોર્ડ મળ્યો નથી. કૃપા કરીને તપાસીને ફરી પ્રયાસ કરો.`,
    mr: (v) => `"${v}" साठी कोणतीही नोंद सापडली नाही. कृपया तपासून पुन्हा प्रयत्न करा.`,
  },
  enter: {
    en: (l) => `Enter your ${/^[A-Z][a-z]/.test(l) ? l[0].toLowerCase() + l.slice(1) : l}.`,
    hi: (l) => `अपनी ${l} दर्ज करें।`,
    gu: (l) => `તમારો ${l} દાખલ કરો.`,
    mr: (l) => `तुमचा ${l} टाका.`,
  },
};
const fmt = (key, lang, v) => (FMT[key][lang] || FMT[key].en)(v);

// ---------------------------------------------------------------------------
// Option lists
// ---------------------------------------------------------------------------
const DISTRICTS = [
  ["lucknow", L("Lucknow", "लखनऊ", "લખનઉ", "लखनौ")],
  ["kanpur_nagar", L("Kanpur Nagar", "कानपुर नगर", "કાનપુર નગર", "कानपूर नगर")],
  ["varanasi", L("Varanasi", "वाराणसी", "વારાણસી", "वाराणसी")],
  ["prayagraj", L("Prayagraj", "प्रयागराज", "પ્રયાગરાજ", "प्रयागराज")],
  ["agra", L("Agra", "आगरा", "આગ્રા", "आग्रा")],
  ["ghaziabad", L("Ghaziabad", "गाज़ियाबाद", "ગાઝિયાબાદ", "गाझियाबाद")],
  ["gautam_buddh_nagar", L("Gautam Buddh Nagar", "गौतम बुद्ध नगर", "ગૌતમ બુદ્ધ નગર", "गौतम बुद्ध नगर")],
  ["meerut", L("Meerut", "मेरठ", "મેરઠ", "मेरठ")],
  ["gorakhpur", L("Gorakhpur", "गोरखपुर", "ગોરખપુર", "गोरखपूर")],
  ["bareilly", L("Bareilly", "बरेली", "બરેલી", "बरेली")],
  ["aligarh", L("Aligarh", "अलीगढ़", "અલીગઢ", "अलीगड")],
  ["moradabad", L("Moradabad", "मुरादाबाद", "મુરાદાબાદ", "मुरादाबाद")],
  ["jhansi", L("Jhansi", "झाँसी", "ઝાંસી", "झाशी")],
  ["ayodhya", L("Ayodhya", "अयोध्या", "અયોધ્યા", "अयोध्या")],
  ["mathura", L("Mathura", "मथुरा", "મથુરા", "मथुरा")],
  ["saharanpur", L("Saharanpur", "सहारनपुर", "સહારનપુર", "सहारनपूर")],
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
  maritals: [
    ["single", L("Single", "अविवाहित", "અપરિણીત", "अविवाहित")],
    ["married", L("Married", "विवाहित", "પરિણીત", "विवाहित")],
    ["widowed", L("Widowed", "विधवा / विधुर", "વિધવા / વિધુર", "विधवा / विधुर")],
    ["divorced", L("Divorced / separated", "तलाकशुदा / अलग", "છૂટાછેડા / અલગ", "घटस्फोटित / विभक्त")],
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
    ["worker", L("Construction / daily worker", "निर्माण / दिहाड़ी मज़दूर", "બાંધકામ / દૈનિક મજૂર", "बांधकाम / रोजंदारी कामगार")],
    ["unemployed", L("Unemployed", "बेरोज़गार", "બેરોજગાર", "बेरोजगार")],
    ["employed", L("Employed / self-employed", "नौकरीपेशा / स्वरोज़गार", "નોકરિયાત / સ્વરોજગાર", "नोकरदार / स्वयंरोजगार")],
    ["homemaker", L("Homemaker", "गृहिणी", "ગૃહિણી", "गृहिणी")],
  ],
};
const opts = (list, lang) => list.map(([id, t]) => ({ id, title: tr(t, lang) }));

// ---------------------------------------------------------------------------
// Department catalogue. Service types:
//   bill        -> LOOKUP -> BILL_DETAILS (pay)            kind: "challan" for traffic challans
//   status      -> LOOKUP -> RESULT                        r: which result builder
//   grievance   -> GRIEVANCE -> RESULT (ticket)            warn: show "call 112" notice
//   eligibility -> ELIGIBILITY -> RESULT                    set: which scheme list
//   locate      -> LOCATE (district + option) -> RESULT     kind: hosp | seed | mandi | jobs
//   info        -> INFO (helpline numbers)                  kind: women | police | health
//   faq         -> FAQ_LIST -> FAQ_ANSWER
// ---------------------------------------------------------------------------
const FAQ_TITLE = L("FAQs", "सामान्य प्रश्न", "વારંવાર પૂછાતા પ્રશ્નો", "नेहमीचे प्रश्न");
const OTHER = L("Other", "अन्य", "અન્ય", "इतर");
const CONSUMER = L("Consumer", "उपभोक्ता", "ગ્રાહક", "ग्राहक");
const APP_NO = L("Application number", "आवेदन संख्या", "અરજી નંબર", "अर्ज क्रमांक");
const REG_NO = L("Registration number", "पंजीकरण संख्या", "નોંધણી નંબર", "नोंदणी क्रमांक");
const VEHICLE_NO = L("Vehicle number", "वाहन संख्या", "વાહન નંબર", "वाहन क्रमांक");
const faqSvc = (meta) => ({ id: "faq", type: "faq", title: FAQ_TITLE, meta });
const appStatus = (title, meta) => ({ id: "app_status", type: "status", r: "app", title, meta, input_label: APP_NO });

const DEPARTMENTS = [
  {
    id: "electricity", code: "ELE",
    name: L("Electricity Department", "विद्युत विभाग", "વીજળી વિભાગ", "वीज विभाग"),
    tagline: L("Pay bill, new connection, power complaints", "बिल भुगतान, नया कनेक्शन, बिजली शिकायत",
      "બિલ ચુકવણી, નવું જોડાણ, વીજળી ફરિયાદ", "बिल भरणा, नवीन जोडणी, वीज तक्रार"),
    services: [
      { id: "pay_bill", type: "bill",
        title: L("Pay Electricity Bill", "बिजली बिल भरें", "વીજળી બિલ ભરો", "वीज बिल भरा"),
        meta: L("View dues and pay by UPI", "बकाया देखें, UPI से भुगतान करें", "બાકી જુઓ, UPI થી ચૂકવો", "थकबाकी पहा, UPI ने भरा"),
        input_label: L("Account number", "खाता संख्या", "ખાતા નંબર", "खाते क्रमांक"), bill_label: CONSUMER,
        period: L("Oct – Nov 2026", "अक्टूबर – नवंबर 2026", "ઓક્ટોબર – નવેમ્બર 2026", "ऑक्टोबर – नोव्हेंबर 2026") },
      { ...appStatus(L("New Connection Status", "नए कनेक्शन की स्थिति", "નવા જોડાણની સ્થિતિ", "नवीन जोडणीची स्थिती"),
        L("Track your application", "अपने आवेदन को ट्रैक करें", "તમારી અરજી ટ્રેક કરો", "तुमच्या अर्जाचा मागोवा घ्या")), id: "new_connection" },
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
      faqSvc(L("Tariff, new connection", "टैरिफ, नया कनेक्शन", "ટેરિફ, નવું જોડાણ", "दर, नवीन जोडणी")),
    ],
    faqs: [
      { id: "new_conn",
        q: L("How do I apply for a new connection?", "नए कनेक्शन के लिए आवेदन कैसे करें?", "નવા જોડાણ માટે અરજી કેવી રીતે કરવી?", "नवीन जोडणीसाठी अर्ज कसा करावा?"),
        a: L("Apply online on the department portal or at your sub-division office with ID proof and ownership or rental proof.",
          "विभाग के पोर्टल पर या उपखंड कार्यालय में पहचान प्रमाण और स्वामित्व या किराया प्रमाण के साथ आवेदन करें।",
          "વિભાગના પોર્ટલ પર અથવા પેટા-વિભાગ કચેરીમાં ઓળખનો પુરાવો અને માલિકી કે ભાડાના પુરાવા સાથે અરજી કરો.",
          "विभागाच्या पोर्टलवर किंवा उपविभाग कार्यालयात ओळखपत्र आणि मालकी किंवा भाडे पुराव्यासह अर्ज करा.") },
      { id: "high_bill",
        q: L("Why is my bill higher than usual?", "मेरा बिल सामान्य से ज़्यादा क्यों है?", "મારું બિલ સામાન્ય કરતાં વધુ કેમ છે?", "माझे बिल नेहमीपेक्षा जास्त का आहे?"),
        a: L("Higher consumption moves you into a higher tariff slab. If you suspect a meter fault, use **Report Power Issue → Meter not working**.",
          "ज़्यादा खपत होने पर ऊँचा टैरिफ स्लैब लागू होता है। मीटर खराब लगे तो **बिजली समस्या दर्ज करें → मीटर काम नहीं कर रहा** चुनें।",
          "વધુ વપરાશથી ઊંચો ટેરિફ સ્લેબ લાગુ પડે છે. મીટરમાં ખામી લાગે તો **વીજળી સમસ્યા નોંધાવો → મીટર કામ કરતું નથી** પસંદ કરો.",
          "जास्त वापरामुळे जास्त दराचा टप्पा लागू होतो. मीटर बिघडल्याचा संशय असल्यास **वीज समस्येची तक्रार करा → मीटर काम करत नाही** निवडा.") },
    ],
  },
  {
    id: "urban", code: "NAG",
    name: L("Urban Development", "नगर विकास (नगर निगम)", "શહેરી વિકાસ (નગર નિગમ)", "नगर विकास (महानगरपालिका)"),
    tagline: L("Nagar Nigam: house tax, water tax, certificates, complaints", "नगर निगम: गृहकर, जलकर, प्रमाण पत्र, शिकायतें",
      "નગર નિગમ: ઘરવેરો, પાણી વેરો, પ્રમાણપત્ર, ફરિયાદ", "महानगरपालिका: घरपट्टी, पाणीपट्टी, प्रमाणपत्रे, तक्रारी"),
    services: [
      { id: "house_tax", type: "bill",
        title: L("Pay House Tax", "गृहकर भरें", "ઘરવેરો ભરો", "घरपट्टी भरा"),
        meta: L("Property tax for 2026–27", "2026–27 का संपत्ति कर", "2026–27 નો મિલકત વેરો", "2026–27 चा मालमत्ता कर"),
        input_label: L("House tax ID", "गृहकर आईडी", "ઘરવેરા આઈડી", "घरपट्टी आयडी"), bill_label: L("Owner", "स्वामी", "માલિક", "मालक"),
        period: L("2026–27", "2026–27", "2026–27", "2026–27") },
      { id: "water_tax", type: "bill",
        title: L("Pay Water Tax", "जलकर भरें", "પાણી વેરો ભરો", "पाणीपट्टी भरा"),
        meta: L("Water and sewer charges", "जल और सीवर शुल्क", "પાણી અને ગટર વેરો", "पाणी व मलनिःसारण शुल्क"),
        input_label: L("Water connection no.", "जल कनेक्शन संख्या", "પાણી જોડાણ નંબર", "पाणी जोडणी क्रमांक"), bill_label: CONSUMER,
        period: L("Oct – Dec 2026", "अक्टूबर – दिसंबर 2026", "ઓક્ટોબર – ડિસેમ્બર 2026", "ऑक्टोबर – डिसेंबर 2026") },
      { id: "birth_death", type: "status", r: "cert",
        title: L("Birth / Death Certificate", "जन्म / मृत्यु प्रमाण पत्र", "જન્મ / મૃત્યુ પ્રમાણપત્ર", "जन्म / मृत्यू प्रमाणपत्र"),
        meta: L("Check status and download", "स्थिति देखें और डाउनलोड करें", "સ્થિતિ જુઓ અને ડાઉનલોડ કરો", "स्थिती पहा व डाउनलोड करा"),
        input_label: REG_NO },
      { id: "civic_complaint", type: "grievance", sla_days: 3,
        title: L("Civic Complaint", "नागरिक शिकायत", "નાગરિક ફરિયાદ", "नागरी तक्रार"),
        meta: L("Garbage, streetlight, roads, drains", "कचरा, स्ट्रीटलाइट, सड़क, नाली", "કચરો, સ્ટ્રીટલાઇટ, રસ્તા, ગટર", "कचरा, पथदिवे, रस्ते, गटार"),
        categories: [
          L("Garbage not collected", "कचरा नहीं उठाया गया", "કચરો ઉપાડાયો નથી", "कचरा उचलला नाही"),
          L("Streetlight not working", "स्ट्रीटलाइट खराब है", "સ્ટ્રીટલાઇટ બંધ છે", "पथदिवा बंद आहे"),
          L("Pothole / damaged road", "गड्ढा / टूटी सड़क", "ખાડો / તૂટેલો રસ્તો", "खड्डा / खराब रस्ता"),
          L("Drain overflow", "नाली ओवरफ्लो", "ગટર ઉભરાય છે", "गटार तुंबले"),
          L("Stray animals", "आवारा पशु", "રખડતાં પશુ", "भटकी जनावरे"),
        ] },
      faqSvc(L("House tax, trade licence", "गृहकर, व्यापार लाइसेंस", "ઘરવેરો, વેપાર લાઇસન્સ", "घरपट्टी, व्यापार परवाना")),
    ],
    faqs: [
      { id: "trade_licence",
        q: L("How do I renew my trade licence?", "व्यापार लाइसेंस का नवीनीकरण कैसे करें?", "વેપાર લાઇસન્સ કેવી રીતે રિન્યૂ કરવું?", "व्यापार परवान्याचे नूतनीकरण कसे करावे?"),
        a: L("Renew online before 31 March each year using your licence number. A late fee applies after the due date.",
          "हर वर्ष 31 मार्च से पहले लाइसेंस संख्या से ऑनलाइन नवीनीकरण करें। अंतिम तिथि के बाद विलंब शुल्क लगता है।",
          "દર વર્ષે 31 માર્ચ પહેલાં લાઇસન્સ નંબરથી ઓનલાઇન રિન્યૂ કરો. છેલ્લી તારીખ પછી લેટ ફી લાગે છે.",
          "दरवर्षी 31 मार्चपूर्वी परवाना क्रमांक वापरून ऑनलाइन नूतनीकरण करा. मुदतीनंतर विलंब शुल्क लागते.") },
      { id: "house_tax_calc",
        q: L("How is house tax calculated?", "गृहकर की गणना कैसे होती है?", "ઘરવેરાની ગણતરી કેવી રીતે થાય છે?", "घरपट्टी कशी मोजली जाते?"),
        a: L("It depends on the covered area, type of construction, use (residential or commercial) and the zone rate notified by the Nagar Nigam.",
          "यह निर्मित क्षेत्रफल, निर्माण के प्रकार, उपयोग (आवासीय या व्यावसायिक) और नगर निगम द्वारा अधिसूचित ज़ोन दर पर निर्भर करता है।",
          "તે બાંધકામ ક્ષેત્રફળ, બાંધકામનો પ્રકાર, ઉપયોગ (રહેણાંક કે વ્યાપારી) અને નગર નિગમે જાહેર કરેલા ઝોન દર પર આધાર રાખે છે.",
          "ते बांधकाम क्षेत्रफळ, बांधकामाचा प्रकार, वापर (निवासी किंवा व्यावसायिक) आणि महानगरपालिकेने अधिसूचित केलेल्या विभाग दरावर अवलंबून असते.") },
    ],
  },
  {
    id: "transport", code: "TRN",
    name: L("Transport", "परिवहन", "વાહનવ્યવહાર", "परिवहन"),
    tagline: L("View RC, challan, PUC, driving licence", "RC, चालान, PUC, ड्राइविंग लाइसेंस", "RC, ચલણ, PUC, ડ્રાઇવિંગ લાઇસન્સ", "RC, चलन, PUC, वाहन परवाना"),
    services: [
      { id: "view_rc", type: "status", r: "rc", example: "UP32AB1234",
        title: L("View RC Details", "RC विवरण देखें", "RC વિગતો જુઓ", "RC तपशील पहा"),
        meta: L("Owner, fitness, insurance validity", "स्वामी, फिटनेस, बीमा वैधता", "માલિક, ફિટનેસ, વીમા માન્યતા", "मालक, फिटनेस, विमा वैधता"),
        input_label: VEHICLE_NO },
      { id: "challan", type: "bill", kind: "challan", example: "UP32AB1234",
        title: L("Check and Pay Challan", "चालान देखें और भरें", "ચલણ જુઓ અને ભરો", "चलन पहा व भरा"),
        meta: L("View pending e-challans and pay", "लंबित ई-चालान देखें और भुगतान करें", "બાકી ઈ-ચલણ જુઓ અને ચૂકવો", "प्रलंबित ई-चलन पहा व भरा"),
        input_label: VEHICLE_NO },
      { id: "puc", type: "status", r: "puc", example: "UP32AB1234",
        title: L("Pollution (PUC) Certificate", "प्रदूषण (PUC) प्रमाण पत्र", "પ્રદૂષણ (PUC) પ્રમાણપત્ર", "प्रदूषण (PUC) प्रमाणपत्र"),
        meta: L("Check PUC validity", "PUC वैधता देखें", "PUC માન્યતા જુઓ", "PUC वैधता पहा"),
        input_label: VEHICLE_NO },
      { id: "dl_status", type: "status", r: "dl", example: "UP3220210012345",
        title: L("Driving Licence Status", "ड्राइविंग लाइसेंस स्थिति", "ડ્રાઇવિંગ લાઇસન્સ સ્થિતિ", "वाहन परवाना स्थिती"),
        meta: L("Validity and class of vehicle", "वैधता और वाहन श्रेणी", "માન્યતા અને વાહન વર્ગ", "वैधता व वाहन वर्ग"),
        input_label: L("DL number", "डीएल संख्या", "ડીએલ નંબર", "डीएल क्रमांक") },
      faqSvc(L("RC transfer, licence renewal", "RC हस्तांतरण, लाइसेंस नवीनीकरण", "RC ટ્રાન્સફર, લાઇસન્સ રિન્યૂ", "RC हस्तांतरण, परवाना नूतनीकरण")),
    ],
    faqs: [
      { id: "rc_transfer",
        q: L("How do I transfer vehicle ownership?", "वाहन स्वामित्व कैसे हस्तांतरित करें?", "વાહનની માલિકી કેવી રીતે ટ્રાન્સફર કરવી?", "वाहनाची मालकी कशी हस्तांतरित करावी?"),
        a: L("Apply online with Form 29 and 30, the original RC, insurance, PUC and ID of buyer and seller. Visit the RTO if asked.",
          "फॉर्म 29 और 30, मूल RC, बीमा, PUC और क्रेता-विक्रेता के पहचान पत्र के साथ ऑनलाइन आवेदन करें। कहे जाने पर RTO जाएँ।",
          "ફોર્મ 29 અને 30, મૂળ RC, વીમો, PUC અને ખરીદનાર-વેચનારના ઓળખપત્ર સાથે ઓનલાઇન અરજી કરો. કહેવામાં આવે તો RTO જાઓ.",
          "फॉर्म 29 व 30, मूळ RC, विमा, PUC आणि खरेदीदार-विक्रेत्याचे ओळखपत्र यांसह ऑनलाइन अर्ज करा. सांगितल्यास RTO ला भेट द्या.") },
      { id: "dl_renewal",
        q: L("When should I renew my driving licence?", "ड्राइविंग लाइसेंस का नवीनीकरण कब करें?", "ડ્રાઇવિંગ લાઇસન્સ ક્યારે રિન્યૂ કરવું?", "वाहन परवान्याचे नूतनीकरण कधी करावे?"),
        a: L("You can apply up to one year before your licence expires.", "लाइसेंस समाप्त होने से एक वर्ष पहले तक आवेदन कर सकते हैं।",
          "લાઇસન્સ પૂરું થાય તેના એક વર્ષ પહેલાં સુધી અરજી કરી શકો છો.", "परवाना संपण्यापूर्वी एक वर्षापर्यंत अर्ज करू शकता.") },
    ],
  },
  {
    id: "women_child", code: "WCD",
    name: L("Women & Child Development", "महिला एवं बाल विकास", "મહિલા અને બાળ વિકાસ", "महिला व बालविकास"),
    tagline: L("Schemes, support requests, safety helplines", "योजनाएँ, सहायता अनुरोध, सुरक्षा हेल्पलाइन",
      "યોજનાઓ, સહાય વિનંતી, સુરક્ષા હેલ્પલાઇન", "योजना, मदत विनंती, सुरक्षा हेल्पलाइन"),
    services: [
      { id: "eligibility", type: "eligibility", set: "women",
        title: L("Check Scheme Eligibility", "योजना पात्रता जाँचें", "યોજના પાત્રતા તપાસો", "योजना पात्रता तपासा"),
        meta: L("Schemes for women and girls", "महिलाओं और बालिकाओं की योजनाएँ", "મહિલાઓ અને દીકરીઓ માટેની યોજનાઓ", "महिला व मुलींसाठी योजना") },
      appStatus(L("Application Status", "आवेदन की स्थिति", "અરજીની સ્થિતિ", "अर्जाची स्थिती"),
        L("Track your scheme application", "अपने योजना आवेदन को ट्रैक करें", "તમારી યોજના અરજી ટ્રેક કરો", "तुमच्या योजना अर्जाचा मागोवा घ्या")),
      { id: "support", type: "grievance", sla_days: 1, warn: true,
        title: L("Request Support", "सहायता अनुरोध", "સહાય માટે વિનંતી", "मदतीची विनंती"),
        meta: L("Harassment, domestic violence, dowry", "उत्पीड़न, घरेलू हिंसा, दहेज", "હેરાનગતિ, ઘરેલુ હિંસા, દહેજ", "छळ, कौटुंबिक हिंसाचार, हुंडा"),
        categories: [
          L("Harassment (non-emergency)", "उत्पीड़न (गैर-आपात)", "હેરાનગતિ (બિન-કટોકટી)", "छळ (आपत्कालीन नसलेला)"),
          L("Domestic violence support", "घरेलू हिंसा सहायता", "ઘરેલુ હિંસા સહાય", "कौटुंबिक हिंसाचार मदत"),
          L("Dowry related", "दहेज संबंधी", "દહેજ સંબંધિત", "हुंड्याशी संबंधित"),
          L("Workplace harassment", "कार्यस्थल पर उत्पीड़न", "કાર્યસ્થળે હેરાનગતિ", "कामाच्या ठिकाणी छळ"),
          L("Child marriage concern", "बाल विवाह की सूचना", "બાળલગ્નની માહિતી", "बालविवाहाची माहिती"),
        ] },
      { id: "helplines", type: "info", kind: "women",
        title: L("Women Safety Helplines", "महिला सुरक्षा हेल्पलाइन", "મહિલા સુરક્ષા હેલ્પલાઇન", "महिला सुरक्षा हेल्पलाइन"),
        meta: L("1090, 181, 112, 1098", "1090, 181, 112, 1098", "1090, 181, 112, 1098", "1090, 181, 112, 1098") },
      faqSvc(L("Confidentiality, payments", "गोपनीयता, भुगतान", "ગુપ્તતા, ચુકવણી", "गोपनीयता, पेमेंट")),
    ],
    faqs: [
      { id: "confidential",
        q: L("Is my complaint kept confidential?", "क्या मेरी शिकायत गोपनीय रहती है?", "શું મારી ફરિયાદ ગુપ્ત રહે છે?", "माझी तक्रार गोपनीय राहते का?"),
        a: L("Yes. Your details are shared only with the officer handling your case. In an emergency, always call 112.",
          "हाँ। आपका विवरण केवल आपके मामले को देखने वाले अधिकारी के साथ साझा किया जाता है। आपात स्थिति में हमेशा 112 पर कॉल करें।",
          "હા. તમારી વિગતો ફક્ત તમારો કેસ સંભાળતા અધિકારી સાથે જ શેર થાય છે. કટોકટીમાં હંમેશા 112 પર કૉલ કરો.",
          "होय. तुमची माहिती फक्त तुमचे प्रकरण हाताळणाऱ्या अधिकाऱ्याला दिली जाते. आपत्कालीन परिस्थितीत नेहमी 112 वर कॉल करा.") },
      { id: "payment",
        q: L("How is the scheme benefit paid?", "योजना का लाभ कैसे मिलता है?", "યોજનાનો લાભ કેવી રીતે મળે છે?", "योजनेचा लाभ कसा मिळतो?"),
        a: L("Directly to the bank account linked to Aadhaar (DBT), in instalments where the scheme allows.",
          "सीधे आधार से जुड़े बैंक खाते में (DBT), जहाँ योजना में प्रावधान हो वहाँ किस्तों में।",
          "સીધા આધાર સાથે જોડાયેલા બેંક ખાતામાં (DBT), યોજનામાં જોગવાઈ હોય ત્યાં હપ્તામાં.",
          "थेट आधारशी जोडलेल्या बँक खात्यात (DBT), योजनेत तरतूद असल्यास हप्त्यांमध्ये.") },
    ],
  },
  {
    id: "social_welfare", code: "SWD",
    name: L("Social Welfare", "समाज कल्याण", "સમાજ કલ્યાણ", "समाज कल्याण"),
    tagline: L("Pensions, scholarships, application status", "पेंशन, छात्रवृत्ति, आवेदन स्थिति", "પેન્શન, શિષ્યવૃત્તિ, અરજીની સ્થિતિ", "निवृत्तीवेतन, शिष्यवृत्ती, अर्ज स्थिती"),
    services: [
      { id: "eligibility", type: "eligibility", set: "social",
        title: L("Check Scheme Eligibility", "योजना पात्रता जाँचें", "યોજના પાત્રતા તપાસો", "योजना पात्रता तपासा"),
        meta: L("Pension and scholarship schemes", "पेंशन और छात्रवृत्ति योजनाएँ", "પેન્શન અને શિષ્યવૃત્તિ યોજનાઓ", "निवृत्तीवेतन व शिष्यवृत्ती योजना") },
      appStatus(L("Pension / Scholarship Status", "पेंशन / छात्रवृत्ति स्थिति", "પેન્શન / શિષ્યવૃત્તિ સ્થિતિ", "निवृत्तीवेतन / शिष्यवृत्ती स्थिती"),
        L("Track your application", "अपने आवेदन को ट्रैक करें", "તમારી અરજી ટ્રેક કરો", "तुमच्या अर्जाचा मागोवा घ्या")),
      faqSvc(L("Documents, payments", "दस्तावेज़, भुगतान", "દસ્તાવેજો, ચુકવણી", "कागदपत्रे, पेमेंट")),
    ],
    faqs: [
      { id: "documents",
        q: L("What documents are generally needed?", "आमतौर पर कौन-से दस्तावेज़ चाहिए?", "સામાન્ય રીતે કયા દસ્તાવેજો જોઈએ?", "साधारणपणे कोणती कागदपत्रे लागतात?"),
        a: L("Aadhaar, income certificate, caste certificate (if applicable), bank passbook linked to Aadhaar and a photograph.",
          "आधार, आय प्रमाण पत्र, जाति प्रमाण पत्र (यदि लागू हो), आधार से जुड़ी बैंक पासबुक और फ़ोटो।",
          "આધાર, આવકનો દાખલો, જાતિનો દાખલો (જો લાગુ પડે), આધાર સાથે જોડાયેલી બેંક પાસબુક અને ફોટો.",
          "आधार, उत्पन्नाचा दाखला, जातीचा दाखला (लागू असल्यास), आधारशी जोडलेले बँक पासबुक आणि फोटो.") },
    ],
  },
  {
    id: "agriculture", code: "AGR",
    name: L("Agriculture", "कृषि", "કૃષિ", "कृषी"),
    tagline: L("Seeds, fertiliser, mandi prices, farmer support", "बीज, खाद, मंडी भाव, किसान सहायता", "બીજ, ખાતર, મંડી ભાવ, ખેડૂત સહાય", "बियाणे, खते, बाजारभाव, शेतकरी सहाय्य"),
    services: [
      { id: "kisan", type: "status", r: "kisan",
        title: L("Farmer Income Support", "किसान आय सहायता", "ખેડૂત આવક સહાય", "शेतकरी उत्पन्न सहाय्य"),
        meta: L("Instalment and eKYC status", "किस्त और ई-केवाईसी स्थिति", "હપ્તો અને ઈ-કેવાયસી સ્થિતિ", "हप्ता व ई-केवायसी स्थिती"),
        input_label: REG_NO },
      { id: "seed_stock", type: "locate", kind: "seed",
        title: L("Seed and Fertiliser Stock", "बीज और खाद उपलब्धता", "બીજ અને ખાતરનો સ્ટોક", "बियाणे व खत साठा"),
        meta: L("Availability at stores near you", "आपके पास की दुकानों पर उपलब्धता", "તમારી નજીકની દુકાનોમાં ઉપલબ્ધતા", "जवळच्या दुकानांतील उपलब्धता"),
        option_label: L("Item", "सामग्री", "વસ્તુ", "वस्तू"),
        options: [
          ["wheat_seed", L("Wheat seed", "गेहूँ बीज", "ઘઉંનું બીજ", "गहू बियाणे")],
          ["mustard_seed", L("Mustard seed", "सरसों बीज", "રાઈનું બીજ", "मोहरी बियाणे")],
          ["urea", L("Urea", "यूरिया", "યુરિયા", "युरिया")],
          ["dap", L("DAP", "डीएपी", "ડીએપી", "डीएपी")],
        ] },
      { id: "mandi", type: "locate", kind: "mandi",
        title: L("Mandi Prices", "मंडी भाव", "મંડી ભાવ", "बाजारभाव"),
        meta: L("Today's rates in your district", "आपके ज़िले के आज के भाव", "તમારા જિલ્લાના આજના ભાવ", "तुमच्या जिल्ह्यातील आजचे भाव"),
        option_label: L("Crop", "फसल", "પાક", "पीक"),
        options: [
          ["wheat", L("Wheat", "गेहूँ", "ઘઉં", "गहू")],
          ["paddy", L("Paddy", "धान", "ડાંગર", "भात")],
          ["mustard", L("Mustard", "सरसों", "રાઈ", "मोहरी")],
          ["potato", L("Potato", "आलू", "બટાકા", "बटाटा")],
          ["maize", L("Maize", "मक्का", "મકાઈ", "मका")],
        ] },
      { id: "crop_claim", type: "status", r: "claim",
        title: L("Crop Insurance Claim", "फसल बीमा दावा", "પાક વીમા દાવો", "पीक विमा दावा"),
        meta: L("Track your claim", "अपने दावे को ट्रैक करें", "તમારો દાવો ટ્રેક કરો", "तुमच्या दाव्याचा मागोवा घ्या"),
        input_label: L("Claim number", "दावा संख्या", "દાવા નંબર", "दावा क्रमांक") },
      { id: "eligibility", type: "eligibility", set: "agri",
        title: L("Farmer Scheme Eligibility", "किसान योजना पात्रता", "ખેડૂત યોજના પાત્રતા", "शेतकरी योजना पात्रता"),
        meta: L("Subsidies and support schemes", "अनुदान और सहायता योजनाएँ", "સબસિડી અને સહાય યોજનાઓ", "अनुदान व सहाय्य योजना") },
      faqSvc(L("Soil testing, subsidies", "मिट्टी जाँच, अनुदान", "જમીન ચકાસણી, સબસિડી", "माती परीक्षण, अनुदान")),
    ],
    faqs: [
      { id: "soil",
        q: L("How do I get my soil tested?", "मिट्टी की जाँच कैसे कराएँ?", "જમીનની ચકાસણી કેવી રીતે કરાવવી?", "मातीचे परीक्षण कसे करावे?"),
        a: L("Give a soil sample at your block agriculture office or soil testing lab. You get a soil health card with fertiliser advice.",
          "ब्लॉक कृषि कार्यालय या मृदा परीक्षण प्रयोगशाला में मिट्टी का नमूना दें। आपको खाद की सलाह के साथ मृदा स्वास्थ्य कार्ड मिलेगा।",
          "બ્લોક કૃષિ કચેરી કે જમીન ચકાસણી પ્રયોગશાળામાં માટીનો નમૂનો આપો. તમને ખાતરની સલાહ સાથે જમીન આરોગ્ય કાર્ડ મળશે.",
          "तालुका कृषी कार्यालयात किंवा माती परीक्षण प्रयोगशाळेत मातीचा नमुना द्या. तुम्हाला खतांच्या सल्ल्यासह मृदा आरोग्य पत्रिका मिळेल.") },
    ],
  },
  {
    id: "health", code: "HLT",
    name: L("Health & Family Welfare", "स्वास्थ्य एवं परिवार कल्याण", "આરોગ્ય અને પરિવાર કલ્યાણ", "आरोग्य व कुटुंब कल्याण"),
    tagline: L("Hospitals, health card, ambulance", "अस्पताल, हेल्थ कार्ड, एम्बुलेंस", "હોસ્પિટલ, હેલ્થ કાર્ડ, એમ્બ્યુલન્સ", "रुग्णालये, हेल्थ कार्ड, रुग्णवाहिका"),
    services: [
      { id: "hospitals", type: "locate", kind: "hosp",
        title: L("Find Nearest Hospital", "नज़दीकी अस्पताल खोजें", "નજીકની હોસ્પિટલ શોધો", "जवळचे रुग्णालय शोधा"),
        meta: L("Government hospitals and health centres", "सरकारी अस्पताल और स्वास्थ्य केंद्र", "સરકારી હોસ્પિટલ અને આરોગ્ય કેન્દ્ર", "शासकीय रुग्णालये व आरोग्य केंद्रे"),
        option_label: L("Type", "प्रकार", "પ્રકાર", "प्रकार"),
        options: [
          ["any", L("Any", "कोई भी", "કોઈપણ", "कोणतेही")],
          ["dh", L("District hospital", "ज़िला अस्पताल", "જિલ્લા હોસ્પિટલ", "जिल्हा रुग्णालय")],
          ["chc", L("Community health centre", "सामुदायिक स्वास्थ्य केंद्र", "સામુદાયિક આરોગ્ય કેન્દ્ર", "सामुदायिक आरोग्य केंद्र")],
          ["phc", L("Primary health centre", "प्राथमिक स्वास्थ्य केंद्र", "પ્રાથમિક આરોગ્ય કેન્દ્ર", "प्राथमिक आरोग्य केंद्र")],
        ] },
      { id: "health_card", type: "status", r: "hcard",
        title: L("Health Card Status", "हेल्थ कार्ड स्थिति", "હેલ્થ કાર્ડ સ્થિતિ", "हेल्थ कार्ड स्थिती"),
        meta: L("Cover and family members", "कवर और परिवार के सदस्य", "કવર અને પરિવારના સભ્યો", "संरक्षण व कुटुंबातील सदस्य"),
        input_label: L("Health card number", "हेल्थ कार्ड संख्या", "હેલ્થ કાર્ડ નંબર", "हेल्थ कार्ड क्रमांक") },
      { id: "helplines", type: "info", kind: "health",
        title: L("Ambulance and Helplines", "एम्बुलेंस और हेल्पलाइन", "એમ્બ્યુલન્સ અને હેલ્પલાઇન", "रुग्णवाहिका व हेल्पलाइन"),
        meta: L("108, 102, 112", "108, 102, 112", "108, 102, 112", "108, 102, 112") },
      { id: "health_complaint", type: "grievance", sla_days: 2,
        title: L("Health Service Complaint", "स्वास्थ्य सेवा शिकायत", "આરોગ્ય સેવા ફરિયાદ", "आरोग्य सेवा तक्रार"),
        meta: L("Staff, medicines, cleanliness", "स्टाफ़, दवाइयाँ, सफ़ाई", "સ્ટાફ, દવાઓ, સ્વચ્છતા", "कर्मचारी, औषधे, स्वच्छता"),
        categories: [
          L("Doctor not available", "डॉक्टर उपलब्ध नहीं", "ડૉક્ટર ઉપલબ્ધ નથી", "डॉक्टर उपलब्ध नाहीत"),
          L("Medicines not available", "दवाइयाँ उपलब्ध नहीं", "દવાઓ ઉપલબ્ધ નથી", "औषधे उपलब्ध नाहीत"),
          L("Cleanliness issue", "सफ़ाई की समस्या", "સ્વચ્છતાની સમસ્યા", "स्वच्छतेची समस्या"),
          L("Ambulance delay", "एम्बुलेंस में देरी", "એમ્બ્યુલન્સમાં વિલંબ", "रुग्णवाहिकेस विलंब"),
          OTHER,
        ] },
      faqSvc(L("Free medicines, health card", "निःशुल्क दवा, हेल्थ कार्ड", "મફત દવા, હેલ્થ કાર્ડ", "मोफत औषधे, हेल्थ कार्ड")),
    ],
    faqs: [
      { id: "free_medicines",
        q: L("Are medicines free at government hospitals?", "क्या सरकारी अस्पतालों में दवाइयाँ निःशुल्क हैं?", "શું સરકારી હોસ્પિટલોમાં દવાઓ મફત છે?", "शासकीय रुग्णालयांत औषधे मोफत आहेत का?"),
        a: L("Essential medicines are provided free at government hospitals and health centres.",
          "सरकारी अस्पतालों और स्वास्थ्य केंद्रों पर आवश्यक दवाइयाँ निःशुल्क दी जाती हैं।",
          "સરકારી હોસ્પિટલો અને આરોગ્ય કેન્દ્રો પર આવશ્યક દવાઓ મફત આપવામાં આવે છે.",
          "शासकीय रुग्णालये व आरोग्य केंद्रांवर आवश्यक औषधे मोफत दिली जातात.") },
    ],
  },
  {
    id: "police", code: "POL",
    name: L("Home (Police)", "गृह (पुलिस)", "ગૃહ (પોલીસ)", "गृह (पोलीस)"),
    tagline: L("Complaints, FIR status, verification", "शिकायत, FIR स्थिति, सत्यापन", "ફરિયાદ, FIR સ્થિતિ, ચકાસણી", "तक्रार, FIR स्थिती, पडताळणी"),
    services: [
      { id: "police_complaint", type: "grievance", sla_days: 3, warn: true,
        title: L("Register Complaint", "शिकायत दर्ज करें", "ફરિયાદ નોંધાવો", "तक्रार नोंदवा"),
        meta: L("Non-emergency complaints only", "केवल गैर-आपात शिकायतें", "ફક્ત બિન-કટોકટી ફરિયાદો", "फक्त आपत्कालीन नसलेल्या तक्रारी"),
        categories: [
          L("Theft", "चोरी", "ચોરી", "चोरी"),
          L("Lost article / document", "खोई वस्तु / दस्तावेज़", "ખોવાયેલ વસ્તુ / દસ્તાવેજ", "हरवलेली वस्तू / कागदपत्र"),
          L("Cyber fraud", "साइबर धोखाधड़ी", "સાયબર છેતરપિંડી", "सायबर फसवणूक"),
          L("Noise / public nuisance", "शोर / सार्वजनिक उपद्रव", "ઘોંઘાટ / જાહેર ઉપદ્રવ", "आवाज / सार्वजनिक उपद्रव"),
          OTHER,
        ] },
      { id: "fir_status", type: "status", r: "fir",
        title: L("Complaint / FIR Status", "शिकायत / FIR स्थिति", "ફરિયાદ / FIR સ્થિતિ", "तक्रार / FIR स्थिती"),
        meta: L("Track your complaint or FIR", "शिकायत या FIR ट्रैक करें", "ફરિયાદ કે FIR ટ્રેક કરો", "तक्रार किंवा FIR चा मागोवा घ्या"),
        input_label: L("Complaint / FIR no.", "शिकायत / FIR संख्या", "ફરિયાદ / FIR નંબર", "तक्रार / FIR क्रमांक") },
      { id: "verification", type: "status", r: "verify",
        title: L("Verification Status", "सत्यापन स्थिति", "ચકાસણી સ્થિતિ", "पडताळणी स्थिती"),
        meta: L("Tenant, character, employee", "किरायेदार, चरित्र, कर्मचारी", "ભાડૂઆત, ચારિત્ર્ય, કર્મચારી", "भाडेकरू, चारित्र्य, कर्मचारी"),
        input_label: L("Request number", "अनुरोध संख्या", "વિનંતી નંબર", "विनंती क्रमांक") },
      { id: "helplines", type: "info", kind: "police",
        title: L("Emergency Numbers", "आपातकालीन नंबर", "ઇમરજન્સી નંબર", "आपत्कालीन क्रमांक"),
        meta: L("112, 1930, 1090, 1076", "112, 1930, 1090, 1076", "112, 1930, 1090, 1076", "112, 1930, 1090, 1076") },
      faqSvc(L("Lost documents, cyber fraud", "खोए दस्तावेज़, साइबर धोखाधड़ी", "ખોવાયેલા દસ્તાવેજ, સાયબર છેતરપિંડી", "हरवलेली कागदपत्रे, सायबर फसवणूक")),
    ],
    faqs: [
      { id: "lost",
        q: L("I lost my phone or documents. What do I do?", "मेरा फ़ोन या दस्तावेज़ खो गए। क्या करूँ?", "મારો ફોન કે દસ્તાવેજ ખોવાઈ ગયા. શું કરું?", "माझा फोन किंवा कागदपत्रे हरवली. काय करू?"),
        a: L("Register a lost article report. The report number can be used to apply for duplicate documents.",
          "खोई वस्तु की रिपोर्ट दर्ज करें। रिपोर्ट संख्या से डुप्लिकेट दस्तावेज़ के लिए आवेदन कर सकते हैं।",
          "ખોવાયેલી વસ્તુનો રિપોર્ટ નોંધાવો. રિપોર્ટ નંબરથી ડુપ્લિકેટ દસ્તાવેજ માટે અરજી કરી શકો છો.",
          "हरवलेल्या वस्तूची नोंद करा. नोंद क्रमांक वापरून दुय्यम कागदपत्रांसाठी अर्ज करता येतो.") },
      { id: "cyber",
        q: L("I was cheated online. What should I do first?", "ऑनलाइन धोखा हुआ। सबसे पहले क्या करूँ?", "ઓનલાઇન છેતરપિંડી થઈ. પહેલા શું કરું?", "ऑनलाइन फसवणूक झाली. आधी काय करू?"),
        a: L("Call 1930 immediately so the money can be blocked, then register a complaint here or on the cyber crime portal.",
          "तुरंत 1930 पर कॉल करें ताकि पैसे रोके जा सकें, फिर यहाँ या साइबर क्राइम पोर्टल पर शिकायत दर्ज करें।",
          "તરત 1930 પર કૉલ કરો જેથી પૈસા રોકી શકાય, પછી અહીં અથવા સાયબર ક્રાઇમ પોર્ટલ પર ફરિયાદ નોંધાવો.",
          "पैसे थांबवता यावेत म्हणून लगेच 1930 वर कॉल करा, नंतर इथे किंवा सायबर गुन्हे पोर्टलवर तक्रार नोंदवा.") },
    ],
  },
  {
    id: "revenue", code: "REV",
    name: L("Revenue", "राजस्व", "મહેસૂલ", "महसूल"),
    tagline: L("Certificates, land records, grievances", "प्रमाण पत्र, भूलेख, शिकायतें", "પ્રમાણપત્ર, જમીન રેકર્ડ, ફરિયાદ", "प्रमाणपत्रे, भूमी अभिलेख, तक्रारी"),
    services: [
      { id: "cert_status", type: "status", r: "cert",
        title: L("Certificate Status", "प्रमाण पत्र की स्थिति", "પ્રમાણપત્રની સ્થિતિ", "प्रमाणपत्राची स्थिती"),
        meta: L("Income, caste, domicile", "आय, जाति, निवास", "આવક, જાતિ, રહેઠાણ", "उत्पन्न, जात, अधिवास"),
        input_label: APP_NO },
      { id: "khatauni", type: "status", r: "land",
        title: L("Land Record (Khatauni)", "भूलेख (खतौनी)", "જમીન રેકર્ડ (ખતૌની)", "भूमी अभिलेख (खतौनी)"),
        meta: L("Owner, area, mutation status", "स्वामी, क्षेत्रफल, दाखिल-खारिज", "માલિક, ક્ષેત્રફળ, નામફેર", "मालक, क्षेत्रफळ, फेरफार"),
        input_label: L("Khata / Gata number", "खाता / गाटा संख्या", "ખાતા / ગાટા નંબર", "खाते / गाटा क्रमांक") },
      { id: "revenue_grievance", type: "grievance", sla_days: 7,
        title: L("Raise a Grievance", "शिकायत दर्ज करें", "ફરિયાદ નોંધાવો", "तक्रार नोंदवा"),
        meta: L("Delays, mutation, encroachment", "देरी, दाखिल-खारिज, अतिक्रमण", "વિલંબ, નામફેર, દબાણ", "विलंब, फेरफार, अतिक्रमण"),
        categories: [
          L("Certificate delayed", "प्रमाण पत्र में देरी", "પ્રમાણપત્રમાં વિલંબ", "प्रमाणपत्रास विलंब"),
          L("Mutation pending", "दाखिल-खारिज लंबित", "નામફેર બાકી", "फेरफार प्रलंबित"),
          L("Land record correction", "भूलेख सुधार", "જમીન રેકર્ડ સુધારો", "जमीन अभिलेख दुरुस्ती"),
          L("Encroachment", "अतिक्रमण", "દબાણ", "अतिक्रमण"),
          OTHER,
        ] },
      faqSvc(L("Fees, timelines", "शुल्क, समय-सीमा", "ફી, સમયમર્યાદા", "शुल्क, कालमर्यादा")),
    ],
    faqs: [
      { id: "income_cert",
        q: L("How long does an income certificate take?", "आय प्रमाण पत्र में कितना समय लगता है?", "આવકનો દાખલો મળતાં કેટલો સમય લાગે?", "उत्पन्नाचा दाखला मिळायला किती वेळ लागतो?"),
        a: L("Usually 7–15 working days after the application reaches the Lekhpal / Tehsil office.",
          "आवेदन लेखपाल / तहसील कार्यालय पहुँचने के बाद आमतौर पर 7–15 कार्य दिवस।",
          "અરજી લેખપાલ / તાલુકા કચેરીએ પહોંચ્યા પછી સામાન્ય રીતે 7–15 કામકાજના દિવસ.",
          "अर्ज लेखपाल / तहसील कार्यालयात पोहोचल्यानंतर साधारणपणे 7–15 कामकाजाचे दिवस.") },
    ],
  },
  {
    id: "food", code: "FCS",
    name: L("Food & Civil Supplies", "खाद्य एवं रसद", "અન્ન અને નાગરિક પુરવઠો", "अन्न व नागरी पुरवठा"),
    tagline: L("Ration entitlement, ration shop complaints", "राशन पात्रता, राशन दुकान शिकायत", "રેશન હકદારી, રેશન દુકાન ફરિયાદ", "रेशन हक्क, रेशन दुकान तक्रार"),
    services: [
      { id: "entitlement", type: "status", r: "ent",
        title: L("Monthly Entitlement", "मासिक राशन", "માસિક રેશન", "मासिक रेशन"),
        meta: L("This month's ration quota", "इस महीने का राशन कोटा", "આ મહિનાનો રેશન જથ્થો", "या महिन्याचा रेशन कोटा"),
        input_label: L("Ration card number", "राशन कार्ड संख्या", "રેશન કાર્ડ નંબર", "रेशन कार्ड क्रमांक") },
      { id: "pds_complaint", type: "grievance", sla_days: 2,
        title: L("Ration Shop Complaint", "राशन दुकान शिकायत", "રેશન દુકાન ફરિયાદ", "रेशन दुकान तक्रार"),
        meta: L("Shop closed, short weight, quality", "दुकान बंद, कम तौल, गुणवत्ता", "દુકાન બંધ, ઓછું વજન, ગુણવત્તા", "दुकान बंद, कमी वजन, दर्जा"),
        categories: [
          L("Shop closed during hours", "समय पर दुकान बंद", "સમયસર દુકાન બંધ", "वेळेत दुकान बंद"),
          L("Short weighment", "कम तौल", "ઓછું વજન", "कमी वजन"),
          L("Poor quality items", "खराब गुणवत्ता का सामान", "નબળી ગુણવત્તાનો માલ", "निकृष्ट दर्जाचे धान्य"),
          L("Add / remove family member", "परिवार सदस्य जोड़ें / हटाएँ", "કુટુંબ સભ્ય ઉમેરો / દૂર કરો", "कुटुंब सदस्य जोडा / काढा"),
          OTHER,
        ] },
      faqSvc(L("New card, portability", "नया कार्ड, पोर्टेबिलिटी", "નવું કાર્ડ, પોર્ટેબિલિટી", "नवीन कार्ड, पोर्टेबिलिटी")),
    ],
    faqs: [
      { id: "portability",
        q: L("Can I take my ration from any shop?", "क्या मैं किसी भी दुकान से राशन ले सकता हूँ?", "શું હું કોઈ પણ દુકાનેથી રેશન લઈ શકું?", "मी कोणत्याही दुकानातून रेशन घेऊ शकतो का?"),
        a: L("Yes. Under One Nation One Ration Card you can collect from any fair price shop with biometric verification.",
          "हाँ। वन नेशन वन राशन कार्ड के तहत बायोमेट्रिक सत्यापन से किसी भी उचित दर दुकान से राशन ले सकते हैं।",
          "હા. વન નેશન વન રેશન કાર્ડ હેઠળ બાયોમેટ્રિક ચકાસણીથી કોઈ પણ વાજબી ભાવની દુકાનેથી રેશન લઈ શકો છો.",
          "होय. एक देश एक रेशन कार्ड योजनेअंतर्गत बायोमेट्रिक पडताळणीने कोणत्याही रास्त भाव दुकानातून रेशन घेऊ शकता.") },
    ],
  },
  {
    id: "labour", code: "LAB",
    name: L("Labour & Employment", "श्रम एवं सेवायोजन", "શ્રમ અને રોજગાર", "कामगार व रोजगार"),
    tagline: L("Worker registration, schemes, job fairs", "श्रमिक पंजीकरण, योजनाएँ, रोज़गार मेले", "શ્રમિક નોંધણી, યોજનાઓ, રોજગાર મેળા", "कामगार नोंदणी, योजना, रोजगार मेळावे"),
    services: [
      { id: "worker_reg", type: "status", r: "labour",
        title: L("Worker Registration Status", "श्रमिक पंजीकरण स्थिति", "શ્રમિક નોંધણી સ્થિતિ", "कामगार नोंदणी स्थिती"),
        meta: L("Validity and renewal", "वैधता और नवीनीकरण", "માન્યતા અને રિન્યૂ", "वैधता व नूतनीकरण"),
        input_label: REG_NO },
      { id: "eligibility", type: "eligibility", set: "labour",
        title: L("Worker Scheme Eligibility", "श्रमिक योजना पात्रता", "શ્રમિક યોજના પાત્રતા", "कामगार योजना पात्रता"),
        meta: L("Schemes for registered workers", "पंजीकृत श्रमिकों की योजनाएँ", "નોંધાયેલા શ્રમિકો માટેની યોજનાઓ", "नोंदणीकृत कामगारांसाठी योजना") },
      { id: "job_fairs", type: "locate", kind: "jobs",
        title: L("Job Fairs Near You", "आपके पास रोज़गार मेले", "તમારી નજીક રોજગાર મેળા", "जवळचे रोजगार मेळावे"),
        meta: L("Upcoming rozgar melas", "आगामी रोज़गार मेले", "આગામી રોજગાર મેળા", "आगामी रोजगार मेळावे"),
        option_label: L("Sector", "क्षेत्र", "ક્ષેત્ર", "क्षेत्र"),
        options: [
          ["any", L("Any", "कोई भी", "કોઈપણ", "कोणतेही")],
          ["manufacturing", L("Manufacturing", "विनिर्माण", "ઉત્પાદન", "उत्पादन")],
          ["retail", L("Retail", "खुदरा", "છૂટક વેપાર", "किरकोळ विक्री")],
          ["it", L("IT / BPO", "आईटी / बीपीओ", "આઈટી / બીપીઓ", "आयटी / बीपीओ")],
          ["construction", L("Construction", "निर्माण", "બાંધકામ", "बांधकाम")],
        ] },
      { id: "wage_complaint", type: "grievance", sla_days: 7,
        title: L("Wage / Workplace Complaint", "मज़दूरी / कार्यस्थल शिकायत", "વેતન / કાર્યસ્થળ ફરિયાદ", "मजुरी / कामाचे ठिकाण तक्रार"),
        meta: L("Unpaid wages, unsafe work", "मज़दूरी न मिलना, असुरक्षित काम", "વેતન ન મળવું, અસુરક્ષિત કામ", "मजुरी न मिळणे, असुरक्षित काम"),
        categories: [
          L("Wages not paid", "मज़दूरी नहीं मिली", "વેતન મળ્યું નથી", "मजुरी मिळाली नाही"),
          L("Below minimum wage", "न्यूनतम मज़दूरी से कम", "લઘુત્તમ વેતનથી ઓછું", "किमान वेतनापेक्षा कमी"),
          L("Unsafe workplace", "असुरक्षित कार्यस्थल", "અસુરક્ષિત કાર્યસ્થળ", "असुरक्षित कामाचे ठिकाण"),
          L("Child labour", "बाल श्रम", "બાળ મજૂરી", "बालमजुरी"),
          OTHER,
        ] },
      faqSvc(L("Registration, renewal", "पंजीकरण, नवीनीकरण", "નોંધણી, રિન્યૂ", "नोंदणी, नूतनीकरण")),
    ],
    faqs: [
      { id: "who_can_register",
        q: L("Who can register as a construction worker?", "निर्माण श्रमिक के रूप में कौन पंजीकरण करा सकता है?", "બાંધકામ શ્રમિક તરીકે કોણ નોંધણી કરાવી શકે?", "बांधकाम कामगार म्हणून कोण नोंदणी करू शकतो?"),
        a: L("Workers aged 18–60 who have done construction work for at least 90 days in the past year.",
          "18–60 वर्ष के वे श्रमिक जिन्होंने पिछले वर्ष कम से कम 90 दिन निर्माण कार्य किया हो।",
          "18–60 વર્ષના એવા શ્રમિકો જેમણે ગયા વર્ષે ઓછામાં ઓછા 90 દિવસ બાંધકામનું કામ કર્યું હોય.",
          "18–60 वयोगटातील कामगार ज्यांनी मागील वर्षी किमान 90 दिवस बांधकाम काम केले आहे.") },
    ],
  },
  {
    id: "rural", code: "RDP",
    name: L("Rural Development & Panchayat", "ग्राम्य विकास एवं पंचायती राज", "ગ્રામ વિકાસ અને પંચાયત", "ग्रामविकास व पंचायत राज"),
    tagline: L("Rural housing, job card, village complaints", "ग्रामीण आवास, जॉब कार्ड, गाँव की शिकायतें", "ગ્રામીણ આવાસ, જોબ કાર્ડ, ગામની ફરિયાદો", "ग्रामीण घरकुल, जॉब कार्ड, गावातील तक्रारी"),
    services: [
      { ...appStatus(L("Rural Housing Status", "ग्रामीण आवास स्थिति", "ગ્રામીણ આવાસ સ્થિતિ", "ग्रामीण घरकुल स्थिती"),
        L("Sanction and instalments", "स्वीकृति और किस्तें", "મંજૂરી અને હપ્તા", "मंजुरी व हप्ते")), id: "housing", r: "housing" },
      { id: "job_card", type: "status", r: "jobcard",
        title: L("Job Card and Wages", "जॉब कार्ड और मज़दूरी", "જોબ કાર્ડ અને વેતન", "जॉब कार्ड व मजुरी"),
        meta: L("Days worked, wage payments", "काम के दिन, मज़दूरी भुगतान", "કામના દિવસ, વેતન ચુકવણી", "कामाचे दिवस, मजुरी पेमेंट"),
        input_label: L("Job card number", "जॉब कार्ड संख्या", "જોબ કાર્ડ નંબર", "जॉब कार्ड क्रमांक") },
      { id: "village_complaint", type: "grievance", sla_days: 5,
        title: L("Village Complaint", "गाँव की शिकायत", "ગામની ફરિયાદ", "गावातील तक्रार"),
        meta: L("Handpump, road, drain, toilet", "हैंडपंप, सड़क, नाली, शौचालय", "હેન્ડપંપ, રસ્તો, ગટર, શૌચાલય", "हातपंप, रस्ता, गटार, शौचालय"),
        categories: [
          L("Handpump not working", "हैंडपंप खराब है", "હેન્ડપંપ બંધ છે", "हातपंप बंद आहे"),
          L("Village road damaged", "गाँव की सड़क टूटी है", "ગામનો રસ્તો તૂટેલો છે", "गावातील रस्ता खराब आहे"),
          L("Drain / sanitation", "नाली / स्वच्छता", "ગટર / સ્વચ્છતા", "गटार / स्वच्छता"),
          L("Streetlight not working", "स्ट्रीटलाइट खराब है", "સ્ટ્રીટલાઇટ બંધ છે", "पथदिवा बंद आहे"),
          L("Community toilet issue", "सामुदायिक शौचालय की समस्या", "સામુદાયિક શૌચાલયની સમસ્યા", "सामुदायिक शौचालयाची समस्या"),
        ] },
      faqSvc(L("Job card, housing", "जॉब कार्ड, आवास", "જોબ કાર્ડ, આવાસ", "जॉब कार्ड, घरकुल")),
    ],
    faqs: [
      { id: "job_card",
        q: L("How do I get a job card?", "जॉब कार्ड कैसे बनवाएँ?", "જોબ કાર્ડ કેવી રીતે મેળવવું?", "जॉब कार्ड कसे मिळवावे?"),
        a: L("Apply to your Gram Panchayat with a photo and Aadhaar of adult family members. The card should be issued within 15 days.",
          "परिवार के वयस्क सदस्यों की फ़ोटो और आधार के साथ ग्राम पंचायत में आवेदन करें। कार्ड 15 दिन में जारी होना चाहिए।",
          "કુટુંબના પુખ્ત સભ્યોના ફોટો અને આધાર સાથે ગ્રામ પંચાયતમાં અરજી કરો. કાર્ડ 15 દિવસમાં મળવું જોઈએ.",
          "कुटुंबातील प्रौढ सदस्यांचे फोटो व आधार यांसह ग्रामपंचायतीकडे अर्ज करा. कार्ड 15 दिवसांत मिळायला हवे.") },
    ],
  },
];

// Helpline numbers shown on INFO screens. CONFIRM WITH THE DEPARTMENT BEFORE GO-LIVE.
const HELPLINES = {
  women: [
    ["1090", L("Women Power Line", "वूमेन पावर लाइन", "વુમન પાવર લાઇન", "वुमन पॉवर लाईन")],
    ["181", L("Women Helpline", "महिला हेल्पलाइन", "મહિલા હેલ્પલાઇન", "महिला हेल्पलाइन")],
    ["112", L("Emergency (Police, Fire, Ambulance)", "आपातकाल (पुलिस, अग्निशमन, एम्बुलेंस)", "કટોકટી (પોલીસ, ફાયર, એમ્બ્યુલન્સ)", "आपत्कालीन (पोलीस, अग्निशमन, रुग्णवाहिका)")],
    ["1098", L("Childline", "चाइल्डलाइन", "ચાઇલ્ડલાઇન", "चाइल्डलाईन")],
  ],
  police: [
    ["112", L("Emergency", "आपातकाल", "કટોકટી", "आपत्कालीन")],
    ["1930", L("Cyber crime helpline", "साइबर अपराध हेल्पलाइन", "સાયબર ક્રાઇમ હેલ્પલાઇન", "सायबर गुन्हे हेल्पलाइन")],
    ["1090", L("Women Power Line", "वूमेन पावर लाइन", "વુમન પાવર લાઇન", "वुमन पॉवर लाईन")],
    ["1076", L("CM Helpline", "मुख्यमंत्री हेल्पलाइन", "મુખ્યમંત્રી હેલ્પલાઇન", "मुख्यमंत्री हेल्पलाईन")],
  ],
  health: [
    ["108", L("Ambulance (emergency)", "एम्बुलेंस (आपातकाल)", "એમ્બ્યુલન્સ (કટોકટી)", "रुग्णवाहिका (आपत्कालीन)")],
    ["102", L("Ambulance for pregnant women and infants", "गर्भवती महिलाओं और शिशुओं के लिए एम्बुलेंस", "સગર્ભા મહિલાઓ અને શિશુઓ માટે એમ્બ્યુલન્સ", "गर्भवती महिला व अर्भकांसाठी रुग्णवाहिका")],
    ["112", L("Emergency", "आपातकाल", "કટોકટી", "आपत्कालीन")],
  ],
};

// Sample schemes for the eligibility demo. Names and rules are ILLUSTRATIVE.
const LOW = (a) => ["below_1l", "1l_2_5l"].includes(a.income);
const YOUNG = (a) => ["18_25", "26_40"].includes(a.age_group);
const S = (name, benefit, rule) => ({ name, benefit, rule });
const SCHEMES = {
  social: [
    S(L("Old Age Pension", "वृद्धावस्था पेंशन", "વૃદ્ધાવસ્થા પેન્શન", "वृद्धापकाळ निवृत्तीवेतन"),
      L("Monthly pension by DBT", "DBT द्वारा मासिक पेंशन", "DBT દ્વારા માસિક પેન્શન", "DBT द्वारे मासिक निवृत्तीवेतन"),
      (a) => a.age_group === "60_plus" && LOW(a)),
    S(L("Disability Pension", "दिव्यांग पेंशन", "દિવ્યાંગ પેન્શન", "दिव्यांग निवृत्तीवेतन"),
      L("Monthly pension", "मासिक पेंशन", "માસિક પેન્શન", "मासिक निवृत्तीवेतन"),
      (a) => a.disability === true || a.disability === "true"),
    S(L("Post-Matric Scholarship", "पोस्ट-मैट्रिक छात्रवृत्ति", "પોસ્ટ-મેટ્રિક શિષ્યવૃત્તિ", "मॅट्रिकोत्तर शिष्यवृत्ती"),
      L("Fees and maintenance allowance", "शुल्क और निर्वाह भत्ता", "ફી અને નિર્વાહ ભથ્થું", "शुल्क व निर्वाह भत्ता"),
      (a) => a.occupation === "student" && a.community !== "general" && a.income !== "above_8l"),
  ],
  women: [
    S(L("Widow Pension", "विधवा पेंशन", "વિધવા પેન્શન", "विधवा निवृत्तीवेतन"),
      L("Monthly pension", "मासिक पेंशन", "માસિક પેન્શન", "मासिक निवृत्तीवेतन"),
      (a) => a.gender === "female" && a.marital === "widowed" && LOW(a)),
    S(L("Girl Child Support Scheme", "बालिका सहायता योजना", "દીકરી સહાય યોજના", "मुलगी सहाय्य योजना"),
      L("Support in stages from birth to graduation", "जन्म से स्नातक तक चरणों में सहायता", "જન્મથી સ્નાતક સુધી તબક્કાવાર સહાય", "जन्मापासून पदवीपर्यंत टप्प्याटप्प्याने मदत"),
      (a) => a.gender === "female" && ["below_18", "18_25"].includes(a.age_group) && a.income !== "above_8l"),
    S(L("Maternity Support", "मातृत्व सहायता", "માતૃત્વ સહાય", "मातृत्व सहाय्य"),
      L("Cash support for pregnant women", "गर्भवती महिलाओं को नकद सहायता", "સગર્ભા મહિલાઓને રોકડ સહાય", "गर्भवती महिलांना रोख मदत"),
      (a) => a.gender === "female" && a.marital === "married" && YOUNG(a)),
    S(L("Women Self-Help Group Support", "महिला स्वयं सहायता समूह सहायता", "મહિલા સ્વ-સહાય જૂથ સહાય", "महिला बचत गट सहाय्य"),
      L("Training and low-interest loans", "प्रशिक्षण और कम ब्याज पर ऋण", "તાલીમ અને ઓછા વ્યાજની લોન", "प्रशिक्षण व कमी व्याजाचे कर्ज"),
      (a) => a.gender === "female" && !["below_18", "60_plus"].includes(a.age_group)),
  ],
  agri: [
    S(L("Farmer Income Support", "किसान आय सहायता", "ખેડૂત આવક સહાય", "शेतकरी उत्पन्न सहाय्य"),
      L("Yearly income support in instalments", "किस्तों में वार्षिक आय सहायता", "હપ્તામાં વાર્ષિક આવક સહાય", "हप्त्यांमध्ये वार्षिक उत्पन्न सहाय्य"),
      (a) => a.occupation === "farmer"),
    S(L("Crop Insurance", "फसल बीमा", "પાક વીમો", "पीक विमा"),
      L("Low-premium insurance for crops", "कम प्रीमियम पर फसल बीमा", "ઓછા પ્રીમિયમે પાક વીમો", "कमी हप्त्यात पीक विमा"),
      (a) => a.occupation === "farmer"),
    S(L("Farm Machinery Subsidy", "कृषि यंत्र अनुदान", "ખેત ઓજાર સબસિડી", "कृषी यंत्र अनुदान"),
      L("Subsidy on tractors and equipment", "ट्रैक्टर और उपकरणों पर अनुदान", "ટ્રેક્ટર અને સાધનો પર સબસિડી", "ट्रॅक्टर व उपकरणांवर अनुदान"),
      (a) => a.occupation === "farmer" && a.income !== "above_8l"),
    S(L("Solar Pump Subsidy", "सोलर पंप अनुदान", "સોલર પંપ સબસિડી", "सौर पंप अनुदान"),
      L("Subsidy on solar irrigation pumps", "सौर सिंचाई पंप पर अनुदान", "સૌર સિંચાઈ પંપ પર સબસિડી", "सौर सिंचन पंपावर अनुदान"),
      (a) => a.occupation === "farmer"),
  ],
  labour: [
    S(L("Construction Worker Welfare", "निर्माण श्रमिक कल्याण", "બાંધકામ શ્રમિક કલ્યાણ", "बांधकाम कामगार कल्याण"),
      L("Health, accident and housing support", "स्वास्थ्य, दुर्घटना और आवास सहायता", "આરોગ્ય, અકસ્માત અને આવાસ સહાય", "आरोग्य, अपघात व घरकुल सहाय्य"),
      (a) => a.occupation === "worker"),
    S(L("Worker Child Education Assistance", "श्रमिक बाल शिक्षा सहायता", "શ્રમિક બાળ શિક્ષણ સહાય", "कामगार बाल शिक्षण सहाय्य"),
      L("Scholarship for workers' children", "श्रमिकों के बच्चों को छात्रवृत्ति", "શ્રમિકોના બાળકોને શિષ્યવૃત્તિ", "कामगारांच्या मुलांना शिष्यवृत्ती"),
      (a) => a.occupation === "worker"),
    S(L("Unemployment Assistance", "बेरोज़गारी भत्ता", "બેરોજગારી ભથ્થું", "बेरोजगारी भत्ता"),
      L("Monthly stipend for job seekers", "नौकरी चाहने वालों को मासिक भत्ता", "નોકરી શોધનારાઓને માસિક ભથ્થું", "नोकरी शोधणाऱ्यांना मासिक भत्ता"),
      (a) => a.occupation === "unemployed" && YOUNG(a)),
  ],
};

const STAGES = [
  L("Received", "प्राप्त", "પ્રાપ્ત", "प्राप्त"),
  L("Under verification", "सत्यापन जारी", "ચકાસણી ચાલુ", "पडताळणी सुरू"),
  L("Approved", "स्वीकृत", "મંજૂર", "मंजूर"),
  L("Benefit released", "लाभ जारी", "લાભ જમા", "लाभ जमा"),
];
const CERT_STAGES = [STAGES[1], STAGES[2], L("Issued", "जारी", "જારી", "जारी")];
const FIR_STAGES = [
  L("Registered", "दर्ज", "નોંધાયેલ", "नोंदवले"),
  L("Under investigation", "जाँच जारी", "તપાસ ચાલુ", "तपास सुरू"),
  L("Charge sheet filed", "आरोप पत्र दाखिल", "ચાર્જશીટ દાખલ", "दोषारोपपत्र दाखल"),
  L("Closed", "बंद", "બંધ", "बंद"),
];
const VERIFY_TYPES = [
  L("Tenant verification", "किरायेदार सत्यापन", "ભાડૂઆત ચકાસણી", "भाडेकरू पडताळणी"),
  L("Character certificate", "चरित्र प्रमाण पत्र", "ચારિત્ર્ય પ્રમાણપત્ર", "चारित्र्य प्रमाणपत्र"),
  L("Employee verification", "कर्मचारी सत्यापन", "કર્મચારી ચકાસણી", "कर्मचारी पडताळणी"),
];
const VERIFY_STAGES = [
  L("Pending at police station", "थाने पर लंबित", "પોલીસ સ્ટેશને બાકી", "पोलीस ठाण्यात प्रलंबित"),
  L("Field verification done", "क्षेत्रीय सत्यापन पूर्ण", "ક્ષેત્રીય ચકાસણી પૂર્ણ", "क्षेत्रीय पडताळणी पूर्ण"),
  L("Completed", "पूर्ण", "પૂર્ણ", "पूर्ण"),
];
const CLAIM_STAGES = [
  L("Survey done", "सर्वे पूर्ण", "સર્વે પૂર્ણ", "सर्वेक्षण पूर्ण"),
  L("Approved", "स्वीकृत", "મંજૂર", "मंजूर"),
  L("Paid to bank account", "बैंक खाते में भुगतान", "બેંક ખાતામાં ચૂકવેલ", "बँक खात्यात जमा"),
];
const HOUSING_STAGES = [
  L("Sanctioned", "स्वीकृत", "મંજૂર", "मंजूर"),
  L("1st instalment released", "पहली किस्त जारी", "પહેલો હપ્તો જમા", "पहिला हप्ता जमा"),
  L("2nd instalment released", "दूसरी किस्त जारी", "બીજો હપ્તો જમા", "दुसरा हप्ता जमा"),
  L("House completed", "आवास पूर्ण", "આવાસ પૂર્ણ", "घरकुल पूर्ण"),
];
const OFFENCES = [
  L("Over-speeding", "तेज़ रफ़्तार", "વધુ ઝડપ", "अतिवेग"),
  L("Riding without helmet", "बिना हेलमेट", "હેલ્મેટ વગર", "हेल्मेटशिवाय"),
  L("Red light jumping", "रेड लाइट जंप", "રેડ લાઇટ ભંગ", "लाल दिवा तोडणे"),
  L("No seat belt", "सीट बेल्ट नहीं", "સીટ બેલ્ટ નહીં", "सीट बेल्ट नाही"),
];
const VEHICLES = ["Maruti Suzuki Swift", "Hero Splendor Plus", "Tata Nexon", "Honda Activa 6G", "Mahindra Bolero"];
const FUELS = [L("Petrol", "पेट्रोल", "પેટ્રોલ", "पेट्रोल"), L("Diesel", "डीज़ल", "ડીઝલ", "डिझेल"), L("CNG", "सीएनजी", "સીએનજી", "सीएनजी")];
const POLICE_STATIONS = ["Hazratganj, Lucknow", "Kotwali, Varanasi", "Sector 20, Gautam Buddh Nagar", "Civil Lines, Prayagraj"];
const VILLAGES = ["Rampur", "Bhitauli", "Saraiya", "Madhopur"];
const SAMPLE_NAMES = ["Rajesh Kumar", "Sunita Devi", "Amit Verma", "Pooja Yadav", "Mohd. Irfan", "Neha Singh", "Ramesh Pal", "Anjali Mishra"];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const clip = (s, n) => ([...s].length > n ? [...s].slice(0, n - 1).join("") + "…" : s);
const findDept = (id) => DEPARTMENTS.find((d) => d.id === id);
const findService = (dept, id) => dept && dept.services.find((s) => s.id === id);
const districtName = (id, lang) => { const d = DISTRICTS.find(([k]) => k === id); return d ? tr(d[1], lang) : id; };
const optionName = (svc, id, lang) => { const o = (svc.options || []).find(([k]) => k === id); return o ? tr(o[1], lang) : id; };
function hash(str) {
  let h = 2166136261;
  for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return Math.abs(h);
}
const pick = (arr, h) => arr[h % arr.length];
const mask = (n) => n.split(" ").map((w, i) => (i === 0 ? w[0] + "****" : w)).join(" ");
const inr = (n) => "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const dateIn = (offsetDays, lang) => new Date(Date.now() + offsetDays * 864e5)
  .toLocaleDateString(LOCALE[lang] || "en-IN", { day: "2-digit", month: "short", year: "numeric" });

function logoFor(deptId) {
  // Drop a small square PNG (<100 KB) at assets/<department_id>.png to show a logo.
  const p = path.join(__dirname, "assets", `${deptId}.png`);
  return fs.existsSync(p) ? fs.readFileSync(p).toString("base64") : null;
}
function ticketNo(dept) {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `GRV-${dept.code}-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
}
const grievances = new Map(); // in-memory store for the demo (not kept between Vercel requests)

// ---------------------------------------------------------------------------
// Status result builders: (svc, ref, hash, lang) -> { heading, rows, note }
// ---------------------------------------------------------------------------
const RESULTS = {
  app: (s, v, h) => ({ heading: UI.app_status, rows: [[UI.app_no, v], [UI.service, s.title], [UI.status, pick(STAGES, h)], [UI.last_updated, (lang) => dateIn(-(h % 6), lang)]] }),
  cert: (s, v, h) => ({ heading: UI.cert_status, rows: [[UI.app_no, v], [UI.service, s.title], [UI.status, pick(CERT_STAGES, h)], [UI.last_updated, (lang) => dateIn(-(h % 5), lang)]], note: UI.cert_note }),
  rc: (s, v, h) => ({ heading: UI.rc_heading, rows: [[UI.vehicle_no, v], [UI.owner, mask(pick(SAMPLE_NAMES, h))], [UI.vehicle, pick(VEHICLES, h)], [UI.fuel, pick(FUELS, h)],
    [UI.registered_on, (lang) => dateIn(-(800 + h % 1500), lang)], [UI.fitness_till, (lang) => dateIn(400 + h % 900, lang)],
    [UI.insurance_till, (lang) => dateIn(20 + h % 300, lang)], [UI.rc_status, UI.active]] }),
  puc: (s, v, h) => { const x = h % 3 === 0; return { heading: UI.puc_heading, rows: [[UI.vehicle_no, v], [UI.cert_no, "UP" + (100000 + h % 899999)],
    [UI.tested_on, (lang) => dateIn(x ? -200 : -40, lang)], [UI.valid_till, (lang) => dateIn(x ? -17 : 140, lang)], [UI.status, x ? UI.expired : UI.valid]], note: x ? UI.puc_note : null }; },
  dl: (s, v, h) => ({ heading: UI.dl_heading, rows: [[UI.dl_no, v], [UI.name, mask(pick(SAMPLE_NAMES, h))], [UI.vehicle_class, "LMV, MCWG"],
    [UI.valid_till, (lang) => dateIn(900 + h % 2000, lang)], [UI.status, UI.active]] }),
  kisan: (s, v, h) => { const ok = h % 4 !== 0; return { heading: UI.kisan_heading, rows: [[UI.reg_no, v], [UI.farmer, mask(pick(SAMPLE_NAMES, h))],
    [UI.district, (lang) => tr(pick(DISTRICTS, h)[1], lang)], [UI.last_instalment, (lang) => `${inr(2000)} · ${dateIn(-18, lang)}`],
    [UI.ekyc, ok ? UI.completed : UI.pending], [UI.land_records, UI.verified]], note: ok ? null : UI.ekyc_note }; },
  claim: (s, v, h) => ({ heading: UI.claim_heading, rows: [[UI.claim_no, v], [UI.crop, UI.wheat_rabi], [UI.status, pick(CLAIM_STAGES, h)], [UI.claim_amount, inr(8000 + h % 20000)]] }),
  hcard: (s, v, h) => ({ heading: UI.hcard_heading, rows: [[UI.card_no, v], [UI.head_of_family, mask(pick(SAMPLE_NAMES, h))], [UI.members_covered, String(3 + h % 4)],
    [UI.cover, UI.cover_value], [UI.status, UI.active]], note: UI.hcard_note }),
  fir: (s, v, h) => ({ heading: UI.fir_heading, rows: [[UI.number, v], [UI.police_station, pick(POLICE_STATIONS, h)], [UI.status, pick(FIR_STAGES, h)],
    [UI.last_updated, (lang) => dateIn(-(h % 9), lang)]] }),
  verify: (s, v, h) => ({ heading: UI.verify_heading, rows: [[UI.request_no, v], [UI.type, pick(VERIFY_TYPES, h)], [UI.status, pick(VERIFY_STAGES, h)]] }),
  land: (s, v, h) => ({ heading: UI.land_heading, rows: [[UI.khata_no, v], [UI.village, pick(VILLAGES, h)], [UI.tehsil, (lang) => "Sadar, " + tr(pick(DISTRICTS, h)[1], lang)],
    [UI.owner, mask(pick(SAMPLE_NAMES, h))], [UI.area, (lang) => `${(0.2 + (h % 90) / 100).toFixed(3)} ${tr(UI.hectare, lang)}`], [UI.mutation, UI.no_pending_mutation]] }),
  ent: (s, v, h) => { const m = 1 + h % 5; return { heading: UI.entitlement_heading, rows: [[UI.ration_card, v], [UI.card_holder, mask(pick(SAMPLE_NAMES, h))],
    [UI.members, String(m)], [UI.wheat, `${m * 3} kg`], [UI.rice, `${m * 2} kg`], [UI.collected, h % 2 ? UI.yes : UI.not_yet]] }; },
  labour: (s, v, h) => { const due = h % 3 === 0; return { heading: UI.labour_heading, rows: [[UI.reg_no, v], [UI.worker, mask(pick(SAMPLE_NAMES, h))],
    [UI.category, UI.construction_worker], [UI.valid_till, (lang) => dateIn(due ? 20 : 300, lang)], [UI.status, due ? UI.renewal_due : UI.active]], note: due ? UI.renewal_note : null }; },
  housing: (s, v, h) => ({ heading: UI.housing_heading, rows: [[UI.app_no, v], [UI.beneficiary, mask(pick(SAMPLE_NAMES, h))], [UI.status, pick(HOUSING_STAGES, h)],
    [UI.geotag, h % 2 ? UI.done_status : UI.pending]] }),
  jobcard: (s, v, h) => ({ heading: UI.jobcard_heading, rows: [[UI.jobcard_no, v], [UI.household_head, mask(pick(SAMPLE_NAMES, h))], [UI.days_worked, String(10 + h % 80)],
    [UI.last_wage, (lang) => `${inr(1500 + h % 2500)} · ${dateIn(-(3 + h % 20), lang)}`]] }),
};
// A row value may be text, L(...) or a function of lang.
const val = (v, lang) => (typeof v === "function" ? v(lang) : tr(v, lang));
const render = (rows, lang) => rows.map(([k, v]) => `**${tr(k, lang)}:** ${val(v, lang)}`).join("\n");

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
    case "status": {
      const label = tr(svc.input_label, lang);
      return {
        screen: "LOOKUP",
        data: {
          lang,
          op: svc.type === "bill" ? "fetch_bill" : "fetch_status",
          department_id: dept.id,
          service_id: svc.id,
          heading: tr(svc.title, lang),
          helper: fmt("enter", lang, label) + (svc.example ? ` (${svc.example})` : ""),
          input_label: label,
          button_label: tr(svc.type === "status" ? UI.check_status : svc.kind === "challan" ? UI.check_challans : UI.fetch_bill, lang),
        },
      };
    }
    case "grievance":
      return {
        screen: "GRIEVANCE",
        data: {
          lang,
          department_id: dept.id,
          service_id: svc.id,
          heading: `${tr(dept.name, lang)} – ${tr(svc.title, lang)}`,
          show_notice: !!svc.warn,
          notice: tr(UI.emergency_notice, lang),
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
          heading: tr(svc.title, lang),
          intro: tr(UI.elig_intro, lang),
          l_age: tr(UI.age_group, lang),
          l_gender: tr(UI.gender, lang),
          l_marital: tr(UI.marital, lang),
          l_income: tr(UI.income, lang),
          l_community: tr(UI.community, lang),
          l_occupation: tr(UI.occupation, lang),
          l_disability: tr(UI.disability, lang),
          button: tr(UI.check_elig, lang),
          ages: opts(OPTIONS.ages, lang),
          genders: opts(OPTIONS.genders, lang),
          maritals: opts(OPTIONS.maritals, lang),
          incomes: opts(OPTIONS.incomes, lang),
          communities: opts(OPTIONS.communities, lang),
          occupations: opts(OPTIONS.occupations, lang),
        },
      };
    case "locate":
      return {
        screen: "LOCATE",
        data: {
          lang,
          department_id: dept.id,
          service_id: svc.id,
          heading: tr(svc.title, lang),
          l_district: tr(UI.district, lang),
          l_option: tr(svc.option_label, lang),
          button: tr(UI.search, lang),
          districts: opts(DISTRICTS, lang),
          options: opts(svc.options, lang),
        },
      };
    case "info":
      return {
        screen: "INFO",
        data: {
          lang,
          department_id: dept.id,
          heading: tr(svc.title, lang),
          body: HELPLINES[svc.kind].map(([n, t]) => `**${n}** – ${tr(t, lang)}`).join("\n") + "\n\n" + tr(UI.free_24x7, lang),
          button: tr(UI.done, lang),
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
const invalid = (ref) => String(ref).length < 4 || /^0+$/.test(ref) || !/^[A-Z0-9\-\/]+$/.test(ref);

function fetchBill(dept, svc, ref, screen, lang) {
  const v = String(ref || "").trim().toUpperCase();
  if (invalid(v)) return { screen, data: { error_message: fmt("not_found", lang, v) } };
  // ---- Replace with the department billing / e-challan API ----
  const h = hash(svc.id + v);
  let amount, rows, heading;
  if (svc.kind === "challan") {
    amount = pick([1000, 500, 2000, 1000, 5000], h);
    heading = UI.pending_challan;
    rows = [[UI.vehicle_no, v], [UI.challan_no, "UPCH" + (1000000 + h % 8999999)], [UI.offence, pick(OFFENCES, h)],
      [UI.date, (l) => dateIn(-(5 + h % 40), l)], [UI.place, (l) => tr(pick(DISTRICTS, h)[1], l)], [UI.amount, inr(amount)], [UI.status, UI.unpaid]];
  } else {
    amount = 200 + (h % 480000) / 100;
    heading = UI.your_bill;
    rows = [[UI.department, dept.name], [svc.bill_label, mask(pick(SAMPLE_NAMES, h))], [svc.input_label, v],
      [UI.period, svc.period], [UI.amount_due, inr(amount)], [UI.due_date, (l) => dateIn(14, l)]];
  }
  return {
    screen: "BILL_DETAILS",
    data: {
      lang,
      department_id: dept.id,
      service_id: svc.id,
      reference_no: v,
      amount: amount.toFixed(2),
      heading: tr(heading, lang),
      summary: render(rows, lang),
      caption: tr(UI.pay_caption, lang),
      button: tr(UI.proceed_to_pay, lang),
    },
  };
}

function fetchStatus(dept, svc, ref, screen, lang) {
  const v = String(ref || "").trim().toUpperCase();
  if (invalid(v)) return { screen, data: { error_message: fmt("not_found", lang, v) } };
  if (grievances.has(v)) {
    const g = grievances.get(v);
    return result(lang, "status_checked", dept.id, v, tr(UI.complaint_status, lang), render([
      [UI.ticket_no, v], [UI.category, g.category], [UI.status, UI.assigned], [UI.raised_on, (l) => g.date.toLocaleDateString(LOCALE[l])],
    ], lang));
  }
  // ---- Replace with the department status APIs ----
  const r = RESULTS[svc.r](svc, v, hash(svc.id + v));
  const body = render(r.rows, lang) + (r.note ? "\n\n" + tr(r.note, lang) : "");
  return result(lang, "status_checked", dept.id, v, tr(r.heading, lang), body);
}

function submitGrievance(dept, svc, p, lang) {
  const idx = Number(String(p.category).replace("c", ""));
  const category = svc.categories[idx] || p.category;
  const ticket = ticketNo(dept);
  const photoCount = Array.isArray(p.photos) ? p.photos.length : 0;
  // ---- Replace with the grievance portal / CRM API. Photos arrive encrypted;
  //      see README "Handling photos" for decrypting them from the CDN. ----
  grievances.set(ticket, { dept: dept.id, category, district: p.district, locality: p.locality, description: p.description, date: new Date() });
  return result(lang, "grievance_registered", dept.id, ticket, tr(UI.complaint_registered, lang), render([
    [UI.ticket_no, ticket], [UI.department, dept.name], [UI.category, category],
    [UI.location, `${p.locality}, ${districtName(p.district, lang)}`], [UI.photo_attached, photoCount ? UI.yes : UI.no],
    [UI.expected, (l) => fmt("within", l, svc.sla_days)],
  ], lang) + "\n\n" + tr(UI.track_note, lang));
}

function checkEligibility(dept, svc, p, lang) {
  const matches = (SCHEMES[svc.set] || []).filter((s) => s.rule(p));
  const body = matches.length
    ? [fmt("may_eligible", lang, matches.length), "", ...matches.map((s) => `• **${tr(s.name, lang)}** – ${tr(s.benefit, lang)}`), "", fmt("elig_footer", lang)].join("\n")
    : tr(UI.none_body, lang);
  return result(lang, "eligibility_checked", dept.id, matches.map((s) => s.name.en).join("; ") || "none",
    tr(matches.length ? UI.schemes_heading : UI.none_heading, lang), body);
}

function locate(dept, svc, p, lang) {
  // ---- Replace with the department's facility / stock / price APIs ----
  const d = districtName(p.district, lang);
  const o = optionName(svc, p.option, lang);
  const h = hash(svc.id + p.district + p.option);
  let heading, rows, note;
  if (svc.kind === "hosp") {
    heading = `${tr(UI.hosp_heading, lang)} · ${d}`;
    const all = [["dh", `${tr(UI.district_hospital, lang)}, ${d}`, UI.open_247], ["chc", `${tr(UI.chc, lang)}, ${d}`, UI.opd_hours],
      ["phc", `${tr(UI.phc, lang)}, ${pick(VILLAGES, h)}`, UI.opd_only]];
    rows = all.filter(([t]) => p.option === "any" || p.option === t).map(([, n, v]) => [n, v]);
    note = UI.hosp_note;
  } else if (svc.kind === "seed") {
    heading = `${o} · ${d}`;
    rows = [[UI.seed_store, (l) => `${tr(UI.available, l)} · ${20 + h % 40} ${tr(UI.bags, l)}`],
      [UI.coop, (l) => h % 2 ? `${tr(UI.low_stock, l)} · ${3 + h % 8} ${tr(UI.bags, l)}` : `${tr(UI.available, l)} · ${15 + h % 30} ${tr(UI.bags, l)}`],
      [UI.dealer, UI.available]];
    note = UI.seed_note;
  } else if (svc.kind === "mandi") {
    const base = { wheat: 2450, paddy: 2300, mustard: 5900, potato: 1100, maize: 2100 }[p.option] || 2000;
    const price = base + (h % 120) - 60;
    heading = `${o} · ${d} ${tr(UI.mandi, lang)}`;
    rows = [[UI.modal_price, (l) => `${inr(price)} ${tr(UI.per_quintal, l)}`], [UI.min_price, inr(price - 90)], [UI.max_price, inr(price + 110)], [UI.updated, (l) => dateIn(0, l)]];
    note = UI.mandi_note;
  } else {
    heading = `${tr(UI.jobs_heading, lang)} · ${d}`;
    rows = [[`${tr(UI.rozgar_mela, lang)}, ${d}`, (l) => `${dateIn(9, l)} · ${15 + h % 30} ${tr(UI.employers, l)}`],
      [`${tr(UI.openings, lang)} (${o})`, String(60 + h % 200)], [UI.registration, UI.free_reg]];
    note = UI.jobs_note;
  }
  return result(lang, "locate_checked", dept.id, `${p.district}:${p.option}`, heading, render(rows, lang) + "\n\n" + tr(note, lang));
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
  if (action === "INIT" || action === "BACK") {
    // Optional shortcut: a flow_token like "dept=transport;lang=hi;user=9198..."
    // opens the Flow directly on that department's services.
    const token = String(req.flow_token || "");
    const tLang = (token.match(/lang=(en|hi|gu|mr)/) || [])[1];
    const tDept = findDept((token.match(/dept=([a-z_]+)/) || [])[1]);
    if (tDept) return servicesScreen(tDept, tLang || "en");
    if (tLang) return departmentScreen(tLang);
    return languageScreen();
  }
  if (action !== "data_exchange") throw new Error(`Unhandled action ${action}`);

  const lang = LANGS.includes(data.lang) ? data.lang : "en";
  if (data.op === "select_language") return departmentScreen(lang);

  const dept = findDept(data.department_id);
  if (!dept) return departmentScreen(lang);
  const svc = findService(dept, data.service_id);

  switch (data.op) {
    case "select_department": return servicesScreen(dept, lang);
    case "select_service": return svc ? serviceEntryScreen(dept, svc, lang) : servicesScreen(dept, lang);
    case "fetch_bill": return fetchBill(dept, svc, data.reference_no, screen, lang);
    case "fetch_status": return fetchStatus(dept, svc, data.reference_no, screen, lang);
    case "submit_grievance": return submitGrievance(dept, svc, data, lang);
    case "check_eligibility": return checkEligibility(dept, svc, data, lang);
    case "locate": return locate(dept, svc, data, lang);
    case "faq_answer": {
      const f = dept.faqs.find((x) => x.id === data.faq_id) || dept.faqs[0];
      return { screen: "FAQ_ANSWER", data: { lang, department_id: dept.id, question: tr(f.q, lang), answer: tr(f.a, lang), button: tr(UI.done, lang) } };
    }
    default:
      throw new Error(`Unknown op ${data.op}`);
  }
}

module.exports = { handleFlowRequest, DEPARTMENTS, LANGS };
