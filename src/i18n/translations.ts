import type {
  AssistantState,
  ConversationStep,
  Gender,
  IronAdherence,
  LanguageMode,
  ResolvedLanguage,
  VisitType,
} from '../types/asha'

export interface Translations {
  appName: string
  greeting: string
  tagline: string
  offlineBanner: string
  onlineStatus: string
  offlineStatus: string
  queuedCount: (n: number) => string
  syncNow: string
  allUploaded: string
  uploadedBadge: string
  queuedBadge: string
  todayVisits: string
  pendingFollowUps: string
  missedVisits: string
  startVisit: string
  demoMode: string
  demoNote: string
  recentRecords: string
  noRecentRecords: string
  privacyNote: string
  navHome: string
  navRecords: string
  navReports: string
  navSettings: string
  bpWarningBanner: string
  bpNormalBadge: string
  bpHighBadge: string
  assistantStates: Record<AssistantState, string>
  stepOf: (current: number, total: number) => string
  questions: Record<ConversationStep, string>
  questionHints: Partial<Record<ConversationStep, string>>
  validationErrors: {
    name: string
    gender: string
    age: string
    pregnant: string
    pregnancyMonths: string
    ironTablets: string
    bloodPressure: string
    visitType: string
    followUpNeeded: string
    followUpDate: string
  }
  speechErrors: {
    noSpeech: string
    notAllowed: string
    network: string
    aborted: string
    generic: string
    pausedAfterSilence: string
    retryButton: string
  }
  commandsHint: string
  liveTranscriptLabel: string
  interimLabel: string
  recordSoFarTitle: string
  reviewTitle: string
  notSavedWarning: string
  confirmAndSave: string
  readAloud: string
  cancelVisit: string
  reAskByVoice: string
  editField: string
  tapToEditHint: string
  typedFallbackLabel: string
  typedFallbackPlaceholder: string
  sendAnswer: string
  tapMicToSpeak: string
  listeningLabel: string
  pausedTapMic: string
  quickCommands: {
    yes: string
    no: string
    repeat: string
    skip: string
    back: string
  }
  fields: {
    beneficiaryName: string
    gender: string
    age: string
    isPregnant: string
    pregnancyMonths: string
    ironTablets: string
    bloodPressure: string
    visitType: string
    followUpNeeded: string
    followUpDate: string
    notes: string
  }
  genderOptions: Record<Gender, string>
  ironOptions: Record<IronAdherence, string>
  visitTypeOptions: Record<VisitType, string>
  yes: string
  no: string
  skippedLabel: string
  missingRequiredLabel: string
  needsReviewLabel: string
  confirmedLabel: string
  recordsTitle: string
  searchByNamePlaceholder: string
  filterAllDates: string
  filterToday: string
  filterWeek: string
  filterFlaggedOnly: string
  noMatchingRecords: string
  recordDetailsTitle: string
  back: string
  reportsTitle: string
  dailySummary: string
  weeklySummary: string
  perBeneficiaryHistory: string
  noPendingFollowUps: string
  noMissedVisits: string
  settingsTitle: string
  languageLabel: string
  bpThresholdLabel: string
  systolicLimitLabel: string
  diastolicLimitLabel: string
  connectivityLabel: string
  simulateOffline: string
  simulateOnline: string
  resetDemoData: string
  savedToast: string
  syncedToast: (n: number) => string
  cancelledToast: string
  demoSavedToast: string
}

const EN: Translations = {
  appName: 'ASHA Voice Record',
  greeting: 'Namaste, ASHA Didi',
  tagline: 'Guided voice visits on your phone',
  offlineBanner: 'You are offline. Records stay saved safely on this phone.',
  onlineStatus: 'Online',
  offlineStatus: 'Offline',
  queuedCount: (n) => `${n} queued`,
  syncNow: 'Sync Now',
  allUploaded: 'All synced',
  uploadedBadge: 'Uploaded',
  queuedBadge: 'Queued',
  todayVisits: "Today's Visits",
  pendingFollowUps: 'Pending Follow-ups',
  missedVisits: 'Missed Visits',
  startVisit: 'Start Visit',
  demoMode: 'Play Demo Sample',
  demoNote: 'Walks through a guided Sunita visit without a microphone',
  recentRecords: 'Recent Records',
  noRecentRecords: 'No visit records yet. Tap Start Visit to begin.',
  privacyNote: 'Privacy: All health data stays on this device only.',
  navHome: 'Home',
  navRecords: 'Records',
  navReports: 'Reports',
  navSettings: 'Settings',
  bpWarningBanner:
    'Reading above warning limit. Refer for review by a healthcare professional.',
  bpNormalBadge: 'Normal BP',
  bpHighBadge: 'Above Limit',
  assistantStates: {
    speaking: 'Speaking',
    listening: 'Listening',
    thinking: 'Thinking',
    paused: 'Paused',
  },
  stepOf: (current, total) => `Step ${current} of ${total}`,
  questions: {
    name: 'What is the beneficiary name?',
    gender: 'What is the gender? Male, female, or other?',
    age: 'What is the age in years?',
    pregnant: 'Is she pregnant? Yes or no?',
    pregnancyMonths: 'How many months pregnant? (1 to 9)',
    ironTablets: 'How is iron tablet intake? Regular, irregular, or none?',
    bloodPressure: 'What is the blood pressure reading?',
    visitType: 'What is the visit type? ANC, PNC, follow-up, or general?',
    followUpNeeded: 'Is a follow-up visit needed? Yes or no?',
    followUpDate: 'What is the next follow-up date?',
    notes: 'Any short notes? You can also say skip.',
    review: 'Please review the record below. Is this correct?',
  },
  questionHints: {
    name: 'Tip: You can say multiple details at once, e.g. "Sunita, female, 28, BP 150 over 100"',
    bloodPressure: 'Say e.g. "150 over 100" or "one fifty by hundred"',
    visitType: 'ANC is auto-suggested only when pregnant',
    notes: 'Say "skip" if no extra notes are needed',
  },
  validationErrors: {
    name: 'Please say or type the beneficiary name.',
    gender: 'Please say male, female, or other.',
    age: 'Age must be between 0 and 120 years. Please try again.',
    pregnant: 'Please answer yes or no for pregnancy.',
    pregnancyMonths: 'Pregnancy months must be between 1 and 9. Please try again.',
    ironTablets: 'Please say regular, irregular, or none.',
    bloodPressure:
      'Blood pressure must have systolic 70–260 and diastolic 40–160 (systolic higher than diastolic).',
    visitType: 'Please say ANC, PNC, follow-up, or general.',
    followUpNeeded: 'Please say yes or no for follow-up.',
    followUpDate: 'Please say a date like "5 December" or "tomorrow".',
  },
  speechErrors: {
    noSpeech: 'I could not hear you, please speak closer and try again.',
    notAllowed:
      'Microphone permission was denied. Please allow mic access or type below.',
    network:
      'Speech service had a network issue. You can retry or type your answer below.',
    aborted: 'Microphone stopped. Tap Retry or the mic button to speak again.',
    generic: 'Could not capture audio. Please try again or type below.',
    pausedAfterSilence:
      'No speech heard after two prompts. Tap the microphone button when ready.',
    retryButton: 'Retry Mic',
  },
  commandsHint: 'Voice commands: repeat, skip, back, correct <field>, cancel',
  liveTranscriptLabel: 'Live Transcript',
  interimLabel: 'Hearing...',
  recordSoFarTitle: 'Record So Far',
  reviewTitle: 'Review Visit Record',
  notSavedWarning: 'Not saved yet. Say "Yes", "Haan", or "Hoy" or tap Confirm.',
  confirmAndSave: 'Confirm & Save',
  readAloud: 'Read Aloud',
  cancelVisit: 'Cancel',
  reAskByVoice: 'Re-ask by Voice',
  editField: 'Edit',
  tapToEditHint: '2 unclear attempts. Use the input below to enter directly:',
  typedFallbackLabel: 'Type answer (works without mic)',
  typedFallbackPlaceholder: 'Type answer or command (e.g. "140 over 90", "skip", "back")',
  sendAnswer: 'Send',
  tapMicToSpeak: 'Tap Mic to Speak',
  listeningLabel: 'Listening...',
  pausedTapMic: 'Mic Paused — Tap to Resume',
  quickCommands: {
    yes: 'Yes / Hoy',
    no: 'No / Nahi',
    repeat: 'Repeat',
    skip: 'Skip',
    back: 'Back',
  },
  fields: {
    beneficiaryName: 'Name',
    gender: 'Gender',
    age: 'Age',
    isPregnant: 'Pregnant',
    pregnancyMonths: 'Pregnancy Months',
    ironTablets: 'Iron Tablets',
    bloodPressure: 'Blood Pressure',
    visitType: 'Visit Type',
    followUpNeeded: 'Follow-up Needed',
    followUpDate: 'Follow-up Date',
    notes: 'Notes',
  },
  genderOptions: {
    female: 'Female',
    male: 'Male',
    other: 'Other',
  },
  ironOptions: {
    regular: 'Regular',
    irregular: 'Irregular',
    none: 'None',
  },
  visitTypeOptions: {
    ANC: 'ANC',
    PNC: 'PNC',
    'Follow-up': 'Follow-up',
    General: 'General',
  },
  yes: 'Yes',
  no: 'No',
  skippedLabel: 'Skipped',
  missingRequiredLabel: 'Pending',
  needsReviewLabel: 'Check',
  confirmedLabel: 'OK',
  recordsTitle: 'Saved Visit Records',
  searchByNamePlaceholder: 'Search beneficiary by name...',
  filterAllDates: 'All Dates',
  filterToday: 'Today',
  filterWeek: 'Last 7 Days',
  filterFlaggedOnly: 'Flagged BP Only',
  noMatchingRecords: 'No matching visit records found.',
  recordDetailsTitle: 'Visit Details',
  back: 'Back',
  reportsTitle: 'Reports & Follow-ups',
  dailySummary: 'Daily Summary (Today)',
  weeklySummary: 'Weekly Summary (Last 7 Days)',
  perBeneficiaryHistory: 'Per-Beneficiary History',
  noPendingFollowUps: 'No pending follow-ups.',
  noMissedVisits: 'No missed visits.',
  settingsTitle: 'Settings',
  languageLabel: 'Language / भाषा',
  bpThresholdLabel: 'BP Warning Threshold (mmHg)',
  systolicLimitLabel: 'Systolic Limit',
  diastolicLimitLabel: 'Diastolic Limit',
  connectivityLabel: 'Offline & Sync Simulation',
  simulateOffline: 'Switch to Offline',
  simulateOnline: 'Switch to Online',
  resetDemoData: 'Reset 3 Demo Patients',
  savedToast: 'Record saved on device',
  syncedToast: (n) => `${n} record(s) uploaded`,
  cancelledToast: 'Visit cancelled without saving',
  demoSavedToast: 'Demo visit saved on device',
}

const MR: Translations = {
  ...EN,
  greeting: 'नमस्कार, आशा ताई',
  tagline: 'फोनवर मार्गदर्शित आवाजाद्वारे नोंद',
  offlineBanner: 'तुम्ही ऑफलाइन आहात. नोंदी या फोनवर सुरक्षित राहतात.',
  onlineStatus: 'ऑनलाइन',
  offlineStatus: 'ऑफलाइन',
  queuedCount: (n) => `${n} रांगेत`,
  syncNow: 'सिंक करा',
  allUploaded: 'सर्व सिंक झाले',
  uploadedBadge: 'अपलोड झाले',
  queuedBadge: 'रांगेत',
  todayVisits: 'आजच्या भेटी',
  pendingFollowUps: 'बाकी फॉलो-अप',
  missedVisits: 'चुकलेल्या भेटी',
  startVisit: 'भेट सुरू करा',
  demoMode: 'डेमो नमुना पहा',
  demoNote: 'माइकशिवाय सुनीता भेटीचा नमुना पहा',
  recentRecords: 'अलीकडील नोंदी',
  noRecentRecords: 'अजून नोंदी नाहीत. सुरू करण्यासाठी भेट सुरू करा दाबा.',
  privacyNote: 'गोपनीयता: सर्व आरोग्य माहिती फक्त याच फोनवर राहते.',
  navHome: 'मुख्य',
  navRecords: 'नोंदी',
  navReports: 'अहवाल',
  navSettings: 'सेटिंग्ज',
  bpWarningBanner:
    'वाचन चेतावणी मर्यादेपेक्षा जास्त आहे. आरोग्य अधिकाऱ्यांकडून तपासणीसाठी संदर्भित करा.',
  bpNormalBadge: 'सामान्य BP',
  bpHighBadge: 'मर्यादेपेक्षा जास्त',
  assistantStates: {
    speaking: 'बोलत आहे',
    listening: 'ऐकत आहे',
    thinking: 'प्रक्रिया सुरू',
    paused: 'थांबले आहे',
  },
  stepOf: (current, total) => `टप्पा ${current} पैकी ${total}`,
  questions: {
    name: 'लाभार्थीचे नाव काय आहे?',
    gender: 'लिंग कोणते? स्त्री, पुरुष की इतर?',
    age: 'वय किती वर्षे आहे?',
    pregnant: 'त्या गरोदर आहेत का? होय किंवा नाही?',
    pregnancyMonths: 'गरोदरपणाचे किती महिने आहेत? (१ ते ९)',
    ironTablets: 'लोह गोळ्या कशा घेतात? नियमित, अनियमित की घेत नाही?',
    bloodPressure: 'रक्तदाब (BP) किती आहे?',
    visitType: 'भेटीचा प्रकार कोणता? ANC, PNC, फॉलो-अप की सामान्य?',
    followUpNeeded: 'पुढील भेट आवश्यक आहे का? होय किंवा नाही?',
    followUpDate: 'पुढील भेटीची तारीख कोणती आहे?',
    notes: 'काही विशेष नोंद आहे का? पुढे जाण्यासाठी "पुढे" म्हणा.',
    review: 'खालील नोंद तपासा. ही माहिती बरोबर आहे का?',
  },
  questionHints: {
    name: 'टीप: एकाच वाक्यातही माहिती सांगू शकता, उदा. "सुनीता, स्त्री, 28, BP 150 बाय 100"',
    bloodPressure: 'उदा. "150 बाय 100" किंवा "एकशे पन्नास वर शंभर"',
    visitType: 'गरोदर असल्यास ANC सुचवले जाते',
    notes: 'आवश्यक नसल्यास "पुढे" किंवा "skip" म्हणा',
  },
  validationErrors: {
    name: 'कृपया लाभार्थीचे नाव सांगा किंवा लिहा.',
    gender: 'कृपया स्त्री, पुरुष किंवा इतर सांगा.',
    age: 'वय ० ते १२० दरम्यान असावे. कृपया पुन्हा सांगा.',
    pregnant: 'कृपया गरोदरपणासाठी होय किंवा नाही सांगा.',
    pregnancyMonths: 'गरोदरपणाचे महिने १ ते ९ दरम्यान असावेत.',
    ironTablets: 'कृपया नियमित, अनियमित किंवा घेत नाही असे सांगा.',
    bloodPressure: 'रक्तदाब सिस्टोलिक ७०–२६० आणि डायस्टोलिक ४०–१६० दरम्यान असावा.',
    visitType: 'कृपया ANC, PNC, फॉलो-अप किंवा सामान्य सांगा.',
    followUpNeeded: 'कृपया होय किंवा नाही सांगा.',
    followUpDate: 'कृपया तारीख सांगा, उदा. "उद्या" किंवा "5 डिसेंबर".',
  },
  speechErrors: {
    noSpeech: 'मला ऐकू आले नाही, कृपया जवळून बोला आणि पुन्हा प्रयत्न करा.',
    notAllowed: 'माइकची परवानगी नाकारली आहे. खाली टाइप करा किंवा परवानगी द्या.',
    network: 'नेटवर्क अडचण आली. पुन्हा प्रयत्न करा किंवा खाली टाइप करा.',
    aborted: 'माइक थांबला आहे. पुन्हा बोलण्यासाठी माइक दाबा.',
    generic: 'आवाज घेता आला नाही. पुन्हा प्रयत्न करा किंवा टाइप करा.',
    pausedAfterSilence: 'दोन वेळा आवाज आला नाही. तयार झाल्यावर माइक बटण दाबा.',
    retryButton: 'पुन्हा प्रयत्न',
  },
  commandsHint: 'आवाज आज्ञा: पुन्हा बोला, पुढे, मागे, दुरुस्त <नाव/वय>, रद्द',
  liveTranscriptLabel: 'थेट मजकूर',
  interimLabel: 'ऐकत आहे...',
  recordSoFarTitle: 'आतापर्यंतची नोंद',
  reviewTitle: 'नोंद तपासा',
  notSavedWarning: 'अजून सेव्ह नाही. "होय" म्हणा किंवा पुष्टी बटण दाबा.',
  confirmAndSave: 'पुष्टी करा आणि सेव्ह करा',
  readAloud: 'पुन्हा ऐका',
  cancelVisit: 'रद्द करा',
  reAskByVoice: 'आवाजाने पुन्हा विचारा',
  editField: 'बदला',
  tapToEditHint: '२ वेळा स्पष्ट समजले नाही. खाली टॅप करून लिहा:',
  typedFallbackLabel: 'येथे टाइप करा (माइकशिवाय पर्याय)',
  typedFallbackPlaceholder: 'उत्तर लिहा, उदा. "140 बाय 90", "पुढे", "मागे"',
  sendAnswer: 'पाठवा',
  tapMicToSpeak: 'बोलण्यासाठी माइक दाबा',
  listeningLabel: 'ऐकत आहे...',
  pausedTapMic: 'माइक थांबला — सुरू करण्यासाठी दाबा',
  quickCommands: {
    yes: 'होय',
    no: 'नाही',
    repeat: 'पुन्हा',
    skip: 'पुढे',
    back: 'मागे',
  },
  fields: {
    beneficiaryName: 'नाव',
    gender: 'लिंग',
    age: 'वय',
    isPregnant: 'गरोदर',
    pregnancyMonths: 'गरोदर महिने',
    ironTablets: 'लोह गोळ्या',
    bloodPressure: 'रक्तदाब (BP)',
    visitType: 'भेटीचा प्रकार',
    followUpNeeded: 'पुढील भेट',
    followUpDate: 'पुढील तारीख',
    notes: 'नोंदी',
  },
  genderOptions: {
    female: 'स्त्री',
    male: 'पुरुष',
    other: 'इतर',
  },
  ironOptions: {
    regular: 'नियमित',
    irregular: 'अनियमित',
    none: 'घेत नाही',
  },
  visitTypeOptions: {
    ANC: 'ANC',
    PNC: 'PNC',
    'Follow-up': 'फॉलो-अप',
    General: 'सामान्य',
  },
  yes: 'होय',
  no: 'नाही',
  skippedLabel: 'वगळले',
  missingRequiredLabel: 'बाकी',
  needsReviewLabel: 'तपासा',
  confirmedLabel: 'ठीक',
  recordsTitle: 'सेव्ह केलेल्या नोंदी',
  searchByNamePlaceholder: 'नावाने शोधा...',
  filterAllDates: 'सर्व तारखा',
  filterToday: 'आज',
  filterWeek: 'मागील ७ दिवस',
  filterFlaggedOnly: 'फक्त जास्त BP',
  noMatchingRecords: 'कोणतीही नोंद सापडली नाही.',
  recordDetailsTitle: 'भेटीचा तपशील',
  back: 'मागे',
  reportsTitle: 'अहवाल आणि फॉलो-अप',
  dailySummary: 'दैनिक सारांश (आज)',
  weeklySummary: 'साप्ताहिक सारांश (७ दिवस)',
  perBeneficiaryHistory: 'लाभार्थीनुसार इतिहास',
  noPendingFollowUps: 'बाकी फॉलो-अप नाहीत.',
  noMissedVisits: 'चुकलेल्या भेटी नाहीत.',
  settingsTitle: 'सेटिंग्ज',
  languageLabel: 'भाषा निवडा',
  bpThresholdLabel: 'BP चेतावणी मर्यादा (mmHg)',
  systolicLimitLabel: 'सिस्टोलिक मर्यादा',
  diastolicLimitLabel: 'डायस्टोलिक मर्यादा',
  connectivityLabel: 'ऑफलाइन आणि सिंक चाचणी',
  simulateOffline: 'ऑफलाइन करा',
  simulateOnline: 'ऑनलाइन करा',
  resetDemoData: '३ डेमो रुग्ण रीसेट करा',
  savedToast: 'नोंद फोनवर सेव्ह झाली',
  syncedToast: (n) => `${n} नोंद(ी) अपलोड झाल्या`,
  cancelledToast: 'नोंद सेव्ह न करता रद्द केली',
  demoSavedToast: 'डेमो भेट फोनवर सेव्ह झाली',
}

const HI: Translations = {
  ...EN,
  greeting: 'नमस्ते, आशा दीदी',
  tagline: 'फ़ोन पर मार्गदर्शित आवाज़ से विज़िट नोट',
  offlineBanner: 'आप ऑफ़लाइन हैं। रिकॉर्ड इस फ़ोन पर सुरक्षित सेव रहते हैं।',
  onlineStatus: 'ऑनलाइन',
  offlineStatus: 'ऑफ़लाइन',
  queuedCount: (n) => `${n} कतार में`,
  syncNow: 'सिंक करें',
  allUploaded: 'सभी सिंक हो गए',
  uploadedBadge: 'अपलोड हुआ',
  queuedBadge: 'कतार में',
  todayVisits: 'आज की विज़िट',
  pendingFollowUps: 'बाकी फ़ॉलो-अप',
  missedVisits: 'छूटी हुई विज़िट',
  startVisit: 'विज़िट शुरू करें',
  demoMode: 'डेमो नमूना चलाएँ',
  demoNote: 'बिना माइक के सुनीता की विज़िट का नमूना देखें',
  recentRecords: 'हाल के रिकॉर्ड',
  noRecentRecords: 'अभी कोई रिकॉर्ड नहीं है। शुरू करने के लिए विज़िट शुरू करें दबाएँ।',
  privacyNote: 'गोपनीयता: सारा स्वास्थ्य डेटा केवल इसी फ़ोन पर रहता है।',
  navHome: 'होम',
  navRecords: 'रिकॉर्ड',
  navReports: 'रिपोर्ट',
  navSettings: 'सेटिंग्स',
  bpWarningBanner:
    'रीडिंग चेतावनी सीमा से ऊपर है। स्वास्थ्य विशेषज्ञ से जाँच के लिए रेफर करें।',
  bpNormalBadge: 'सामान्य BP',
  bpHighBadge: 'सीमा से ऊपर',
  assistantStates: {
    speaking: 'बोल रहा है',
    listening: 'सुन रहा है',
    thinking: 'समझ रहा है',
    paused: 'रुका हुआ',
  },
  stepOf: (current, total) => `चरण ${current} / ${total}`,
  questions: {
    name: 'लाभार्थी का नाम क्या है?',
    gender: 'लिंग क्या है? महिला, पुरुष या अन्य?',
    age: 'उम्र कितने साल है?',
    pregnant: 'क्या वे गर्भवती हैं? हाँ या नहीं?',
    pregnancyMonths: 'गर्भावस्था के कितने महीने हैं? (1 से 9)',
    ironTablets: 'आयरन की गोलियाँ कैसे ले रही हैं? नियमित, अनियमित या नहीं?',
    bloodPressure: 'ब्लड प्रेशर कितना है?',
    visitType: 'विज़िट का प्रकार क्या है? ANC, PNC, फ़ॉलो-अप या सामान्य?',
    followUpNeeded: 'क्या फ़ॉलो-अप विज़िट ज़रूरी है? हाँ या नहीं?',
    followUpDate: 'अगली विज़िट की तारीख क्या है?',
    notes: 'कोई अतिरिक्त नोट? छोड़ने के लिए "आगे" बोलें।',
    review: 'नीचे दी गई जानकारी जाँचें। क्या यह सही है?',
  },
  questionHints: {
    name: 'टिप: आप एक साथ कई बातें बोल सकती हैं, जैसे "सुनीता, महिला, 28, BP 150 बाय 100"',
    bloodPressure: 'जैसे "150 ओवर 100" या "एक सौ पचास बाय सौ"',
    visitType: 'गर्भवती होने पर ही ANC सुझाया जाता है',
    notes: 'जरूरत न हो तो "छोड़ो" या "skip" बोलें',
  },
  validationErrors: {
    name: 'कृपया लाभार्थी का नाम बोलें या लिखें।',
    gender: 'कृपया महिला, पुरुष या अन्य बोलें।',
    age: 'उम्र 0 से 120 वर्ष के बीच होनी चाहिए। फिर से प्रयास करें।',
    pregnant: 'कृपया गर्भावस्था के लिए हाँ या नहीं बोलें।',
    pregnancyMonths: 'गर्भावस्था के महीने 1 से 9 के बीच होने चाहिए।',
    ironTablets: 'कृपया नियमित, अनियमित या नहीं बोलें।',
    bloodPressure: 'सिस्टोलिक 70–260 और डायस्टोलिक 40–160 के बीच होना चाहिए।',
    visitType: 'कृपया ANC, PNC, फ़ॉलो-अप या सामान्य बोलें।',
    followUpNeeded: 'कृपया हाँ या नहीं बोलें।',
    followUpDate: 'कृपया तारीख बोलें, जैसे "कल" या "5 दिसंबर"।',
  },
  speechErrors: {
    noSpeech: 'मुझे सुनाई नहीं दिया, कृपया पास आकर बोलें और फिर से कोशिश करें।',
    notAllowed: 'माइक की अनुमति नहीं मिली। नीचे टाइप करें या अनुमति दें।',
    network: 'नेटवर्क समस्या आई। फिर कोशिश करें या नीचे टाइप करें।',
    aborted: 'माइक रुक गया है। फिर से बोलने के लिए माइक दबाएँ।',
    generic: 'आवाज़ रिकॉर्ड नहीं हो पाई। फिर कोशिश करें या टाइप करें।',
    pausedAfterSilence: 'दो बार आवाज़ नहीं मिली। तैयार होने पर माइक बटन दबाएँ।',
    retryButton: 'फिर कोशिश करें',
  },
  commandsHint: 'वॉइस कमांड: दोहराएँ, आगे, पीछे, सुधार <फ़ील्ड>, रद्द',
  liveTranscriptLabel: 'लाइव टेक्स्ट',
  interimLabel: 'सुन रहा है...',
  recordSoFarTitle: 'अब तक का रिकॉर्ड',
  reviewTitle: 'विज़िट रिकॉर्ड जाँचें',
  notSavedWarning: 'अभी सेव नहीं हुआ है। "हाँ" बोलें या पुष्टि दबाएँ।',
  confirmAndSave: 'पुष्टि करें और सेव करें',
  readAloud: 'पढ़कर सुनाएँ',
  cancelVisit: 'रद्द करें',
  reAskByVoice: 'आवाज़ से फिर पूछें',
  editField: 'बदलें',
  tapToEditHint: '2 बार स्पष्ट नहीं समझ आया। नीचे सीधे लिखें:',
  typedFallbackLabel: 'यहाँ लिखें (बिना माइक के विकल्प)',
  typedFallbackPlaceholder: 'जवाब लिखें, जैसे "140 ओवर 90", "छोड़ो", "पीछे"',
  sendAnswer: 'भेजें',
  tapMicToSpeak: 'बोलने के लिए माइक दबाएँ',
  listeningLabel: 'सुन रहा है...',
  pausedTapMic: 'माइक रुका है — बोलने के लिए दबाएँ',
  quickCommands: {
    yes: 'हाँ',
    no: 'नहीं',
    repeat: 'दोहराएँ',
    skip: 'छोड़ो',
    back: 'पीछे',
  },
  fields: {
    beneficiaryName: 'नाम',
    gender: 'लिंग',
    age: 'उम्र',
    isPregnant: 'गर्भवती',
    pregnancyMonths: 'गर्भावस्था के महीने',
    ironTablets: 'आयरन गोलियाँ',
    bloodPressure: 'ब्लड प्रेशर (BP)',
    visitType: 'विज़िट का प्रकार',
    followUpNeeded: 'फ़ॉलो-अप',
    followUpDate: 'अगली तारीख',
    notes: 'नोट्स',
  },
  genderOptions: {
    female: 'महिला',
    male: 'पुरुष',
    other: 'अन्य',
  },
  ironOptions: {
    regular: 'नियमित',
    irregular: 'अनियमित',
    none: 'नहीं ले रहीं',
  },
  visitTypeOptions: {
    ANC: 'ANC',
    PNC: 'PNC',
    'Follow-up': 'फ़ॉलो-अप',
    General: 'सामान्य',
  },
  yes: 'हाँ',
  no: 'नहीं',
  skippedLabel: 'छोड़ा गया',
  missingRequiredLabel: 'बाकी',
  needsReviewLabel: 'जाँचें',
  confirmedLabel: 'सही',
  recordsTitle: 'सेव किए गए रिकॉर्ड',
  searchByNamePlaceholder: 'नाम से खोजें...',
  filterAllDates: 'सभी तारीखें',
  filterToday: 'आज',
  filterWeek: 'पिछले 7 दिन',
  filterFlaggedOnly: 'सिर्फ़ बढ़ा हुआ BP',
  noMatchingRecords: 'कोई रिकॉर्ड नहीं मिला।',
  recordDetailsTitle: 'विज़िट का विवरण',
  back: 'वापस',
  reportsTitle: 'रिपोर्ट और फ़ॉलो-अप',
  dailySummary: 'दैनिक सारांश (आज)',
  weeklySummary: 'साप्ताहिक सारांश (7 दिन)',
  perBeneficiaryHistory: 'प्रति लाभार्थी इतिहास',
  noPendingFollowUps: 'कोई बाकी फ़ॉलो-अप नहीं।',
  noMissedVisits: 'कोई छूटी हुई विज़िट नहीं।',
  settingsTitle: 'सेटिंग्स',
  languageLabel: 'भाषा चुनें',
  bpThresholdLabel: 'BP चेतावनी सीमा (mmHg)',
  systolicLimitLabel: 'सिस्टोलिक सीमा',
  diastolicLimitLabel: 'डायस्टोलिक सीमा',
  connectivityLabel: 'ऑफ़लाइन और सिंक टेस्ट',
  simulateOffline: 'ऑफ़लाइन करें',
  simulateOnline: 'ऑनलाइन करें',
  resetDemoData: '3 डेमो मरीज़ रीसेट करें',
  savedToast: 'रिकॉर्ड फ़ोन पर सेव हुआ',
  syncedToast: (n) => `${n} रिकॉर्ड अपलोड हुए`,
  cancelledToast: 'विज़िट बिना सेव किए रद्द हुई',
  demoSavedToast: 'डेमो विज़िट फ़ोन पर सेव हुई',
}

export function getTranslations(
  mode: LanguageMode,
  detected: ResolvedLanguage = 'en'
): Translations {
  const effective: ResolvedLanguage = mode === 'auto' ? detected : mode
  if (effective === 'mr') return MR
  if (effective === 'hi') return HI
  return EN
}
