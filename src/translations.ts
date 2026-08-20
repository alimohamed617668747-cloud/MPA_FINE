export type AppLanguage = 'en' | 'so';

const textNodeOriginals = new WeakMap<Text, string>();
const textNodeLastApplied = new WeakMap<Text, string>();

const somaliTranslations: Record<string, string> = {
  'Management System': 'Nidaamka Maamulka',
  'Operational Suite': 'Qaybta Hawlgallada',
  'Logistics Profilers': 'Macluumaadka Saadka',
  'Systems & Audits': 'Nidaamyada & Hubinta',
  'Dashboard': 'Dashboard',
  'Violation Management': 'Maamulka Xadgudubyada',
  'Warning Management': 'Maamulka Digniinaha',
  'Fine Management': 'Maamulka Ganaaxyada',
  'Payment Management': 'Maamulka Lacag-bixinta',
  'Appeal Management': 'Maamulka Racfaannada',
  'Repeat Offenders': 'Ku Celceliyayaasha',
  'Employee Violations': 'Xadgudubyada Shaqaalaha',
  'Vehicle Violations': 'Xadgudubyada Gaadiidka',
  'Contractor Violations': 'Xadgudubyada Qandaraaslayaasha',
  'Visitor Violations': 'Xadgudubyada Booqdayaasha',
  'Evidence Center': 'Xarunta Caddeymaha',
  'Reports': 'Warbixinnada',
  'Settings': 'Dejinta',
  'Panel': 'Guddi',
  'Live Updates': 'Cusbooneysiin Toos ah',
  'Safety Status': 'Xaaladda Badqabka',
  'Condition Yellow': 'Xaalad Jaalle',
  'Recent System Events': 'Dhacdooyinka Nidaamka ee Dhow',
  'Mark read': 'Calaamadee la akhriyey',
  'Just now': 'Hadda',
  'Mark notifications read': 'Calaamadee ogeysiisyada in la akhriyey',
  'Translate': 'Turjun',
  'English': 'Ingiriisi',
  'Somali': 'Soomaali',

  'Mogadishu Port Security & HSE Operations': 'Amniga Dekedda Muqdisho & Hawlaha HSE',
  'Port Security, Safety & Fine Console': 'Koontaroolka Amniga, Badqabka & Ganaaxyada Dekedda',
  'Real-time monitoring of Health, Safety, and Environment (HSE) violations, speed radar triggers, warning escalation thresholds, and fine payments for port workers, contractors, and vehicles.': 'La socod waqtiga-dhabta ah ee xadgudubyada HSE, digniinaha xawaaraha, heerarka digniinta, iyo bixinta ganaaxyada shaqaalaha, qandaraaslayaasha iyo gaadiidka dekedda.',
  'Register Violation': 'Diiwaan geli xadgudub',
  'Register New Violation': 'Diiwaan geli xadgudub cusub',
  'Generate Reports': 'Samee warbixinno',
  'Key Performance Indicators': 'Tilmaamayaasha Muhiimka ah',
  'Total Violations': 'Wadarta xadgudubyada',
  'Active Warnings': 'Digniinaha firfircoon',
  'Total Fines': 'Wadarta ganaaxyada',
  'Workers Caught': 'Shaqaale la qabtay',
  'Vehicles Flagged': 'Gaadiid la calaamadeeyay',
  'Contractor Issues': 'Arrimaha qandaraaslayaasha',
  'Visitors Warned': 'Booqdayaal la digay',
  'Violations by Department': 'Xadgudubyada waax kasta',
  'PPE Safety Incidents': 'Dhacdooyinka badqabka PPE',
  'Active Speed Rules': 'Xeerarka xawaaraha ee shaqeynaya',
  'Recent Violations Log': 'Diiwaanka xadgudubyada dhow',
  'Search or filter through recent safety violations submitted by safety officers.': 'Raadi ama shaandhee xadgudubyadii badqabka ee dhowaan saraakiishu soo gudbiyeen.',
  'All Departments': 'Dhammaan waaxyaha',
  'Violator Details': 'Faahfaahinta qofka',
  'Department': 'Waaxda',
  'Violation Details': 'Faahfaahinta xadgudubka',
  'Date & Time': 'Taariikh & waqti',
  'Officer': 'Sarkaal',
  'Status': 'Xaalad',
  'Actions': 'Ficillo',
  'Inspect Details': 'Eeg faahfaahinta',
  'No violations match the current search or filters.': 'Ma jiro xadgudub u dhigma raadinta ama shaandhada hadda.',
  'No records found': 'Diiwaanno lama helin',
  'Audit logs': 'Diiwaannada hubinta',
  'Live': 'Toos',
  'PPE Breakdown': 'Kala saarista PPE',
  'Safety Trend': 'Isbeddelka badqabka',
  'Radar Trigger': 'Digniinta radar-ka',
  'Walking Zone': 'Aagga socodka',
  'Operational Yard': 'Barxadda hawlgalka',
  'Restricted Zone': 'Aag xaddidan',
  'Automatic radar cameras active:': 'Kaamirooyinka radar-ka otomaatiga ah:',
  'Yard limit: 20': 'Xadka barxadda: 20',

  'Violation Registration & Approval Center': 'Xarunta Diiwaangelinta & Ansixinta Xadgudubyada',
  'Register HSE violations, upload evidence, and approve warnings or automated fines.': 'Diiwaan geli xadgudubyada HSE, geli caddeyn, ansixi digniino ama ganaaxyo otomaatig ah.',
  'Pending Review': 'Sugaya dib-u-eegis',
  'Approved Violations': 'Xadgudubyo la ansixiyay',
  'Rejected Cases': 'Kiisas la diiday',
  'Total Logged': 'Wadarta la diiwaangeliyay',
  'All Categories': 'Dhammaan qaybaha',
  'PPE Violations': 'Xadgudubyada PPE',
  'Work Safety': 'Badqabka shaqada',
  'All Statuses': 'Dhammaan xaaladaha',
  'Approved': 'La ansixiyay',
  'Pending': 'Sugaya',
  'Rejected': 'La diiday',
  'ID': 'Aqoonsi',
  'Violator': 'Qofka xadgudbay',
  'Violation Category': 'Qaybta xadgudubka',
  'Description': 'Sharaxaad',
  'Date/Time': 'Taariikh/Waqti',
  'No violations registered matching your search criteria.': 'Ma jiraan xadgudubyo u dhigma raadintaada.',
  'New Violation': 'Xadgudub cusub',
  'Cancel': 'Jooji',
  'Save': 'Kaydi',
  'Close File': 'Xir faylka',
  'Case Investigation File': 'Faylka baaritaanka kiiska',
  'Primary Evidence Photo': 'Sawirka caddeynta koowaad',
  'Approval Status:': 'Xaaladda ansixinta:',
  'Entity Company': 'Shirkadda qofka',
  'Infraction Details': 'Faahfaahinta jebinta',
  'Location / Venue': 'Goobta',
  'Reporting HSE Officer': 'Sarkaalka HSE ee soo sheegay',
  'Violation Narrative Log:': 'Diiwaanka sharaxaadda xadgudubka:',
  'Witness:': 'Markhaati:',
  'Confidential Remarks:': 'Faallooyin qarsoodi ah:',
  'Manager Action Panel Required': 'Falka maamulaha ayaa loo baahan yahay',
  'Approve & Update Ledgers': 'Ansixi & cusbooneysii diiwaannada',
  'Reject Report': 'Diid warbixinta',

  'Warnings Center': 'Xarunta Digniinaha',
  'Active Employee Warnings': 'Digniinaha shaqaalaha ee firfircoon',
  'Monthly Reset': 'Dib-u-dejin bille ah',
  'Trigger Monthly Reset': 'Bilow dib-u-dejinta billaha ah',
  'Warning Level': 'Heerka digniinta',
  'Employee': 'Shaqaale',
  'Vehicle': 'Gaari',
  'Contractor': 'Qandaraasle',
  'Visitor': 'Booqde',
  'Date': 'Taariikh',
  'Reason': 'Sabab',
  'Active': 'Firfircoon',
  'Reset': 'Dib loo dejiyay',

  'Fine Control Center': 'Xarunta xakameynta ganaaxyada',
  'Fine Settings': 'Dejinta ganaaxyada',
  'Fine Amount': 'Qaddarka ganaaxa',
  'Amount': 'Qaddar',
  'Due Date': 'Taariikhda kama dambaysta ah',
  'Issue Date': 'Taariikhda bixinta',
  'Paid': 'La bixiyay',
  'Overdue': 'Waqtigiisu dhaafay',
  'Unpaid': 'Aan la bixin',
  'Waived': 'Laga dhaafay',
  'Pay Now': 'Hadda bixi',
  'Record Payment': 'Diiwaan geli lacag-bixin',
  'Payment Status': 'Xaaladda lacag-bixinta',
  'Payment Method': 'Habka lacag-bixinta',
  'Reference': 'Tixraac',
  'Submit Payment': 'Gudbi lacag-bixin',

  'Appeals Center': 'Xarunta racfaannada',
  'Appeal Reason': 'Sababta racfaanka',
  'Review Appeal': 'Dib u eeg racfaanka',
  'Approve Appeal': 'Ansixi racfaanka',
  'Reject Appeal': 'Diid racfaanka',
  'Evidence Files': 'Faylasha caddeynta',
  'Upload Evidence': 'Geli caddeyn',
  'File Name': 'Magaca faylka',
  'Uploaded By': 'Waxaa geliyay',
  'Reports Center': 'Xarunta warbixinnada',
  'Export': 'Dhoofin',
  'Print': 'Daabac',
  'Edit': 'Wax ka beddel',
  'Delete': 'Tirtir',
  'System Settings': 'Dejinta nidaamka',
  'User Role': 'Doorka user-ka',
  'Audit Logs': 'Diiwaannada hubinta',
  'Backup System': 'Kaydi nidaamka',
  'Simulate Backup': 'Tijaabi kaydin',
  'Search': 'Raadi',
  'Filter': 'Shaandhee',
  'Close': 'Xir',
  'Submit': 'Gudbi',
  'Update': 'Cusbooneysii',
  'Review': 'Dib-u-eeg',
  'Details': 'Faahfaahin',
  'Name': 'Magac',
  'Company': 'Shirkad',
  'Location': 'Goob',
  'Category': 'Qayb',
  'Risk Level': 'Heerka khatarta',
  'Low': 'Hoose',
  'Medium': 'Dhexdhexaad',
  'High': 'Sare',
  'Critical': 'Halis',
  'Photo': 'Sawir',
  'Video': 'Muuqaal',
  'Documents': 'Dukumiintiyo',
  'Witnesses': 'Markhaatiyaal',
  'Signature': 'Saxiix',
  'Supervisor Name': 'Magaca kormeeraha',
  'HSE Manager Name': 'Magaca maamulaha HSE',
  'Employee ID': 'Aqoonsiga shaqaalaha',
  'Vehicle Plate Number': 'Nambarka taarikada gaariga',
  'Vehicle Type': 'Nooca gaariga',
  'Company Name': 'Magaca shirkadda',
  'Driver Name': 'Magaca darawalka',
  'Internal Remarks / Notes': 'Faallooyin / Qoraallo gudaha ah',
  'Open': 'Furan',
  'Under Review': 'Dib-u-eegis ku jira',
  'Pending Payment': 'Sugaya lacag-bixin',
  'Closed': 'Xiran',
  'View': 'Eeg',
  'PDF Download': 'Soo dejiso PDF',
  'Save Changes': 'Kaydi isbeddellada',
  'Edit Violation': 'Wax ka beddel xadgudubka',
  'Violation Type': 'Nooca xadgudubka',
  'Violator Name': 'Magaca xadgudbaha',
  'Full Name *': 'Magaca oo buuxa *',
  'Time': 'Waqti',
  'Location *': 'Goobta *',
  'Company / Contractor': 'Shirkad / Qandaraasle',
  'Position / Job Title': 'Jagada / Shaqada',
  'Phone Number': 'Lambarka telefoonka',
  'Offender Type': 'Nooca xadgudbaha',
  'Violation Description *': 'Sharaxaadda xadgudubka *',
  'Rule / Policy Violated': 'Xeerka / Siyaasadda la jebiyey',
  'Evidence': 'Caddeyn',
  'Evidence Preview': 'Muuqaalka caddeynta',
  'Evidence Linked Successfully': 'Caddeynta si guul leh ayaa loogu xiray',
  'Upload photo, video, or document': 'Geli sawir, muuqaal ama dukumiinti',
  'Action Taken': 'Tallaabada la qaaday',
  'Fine Information': 'Macluumaadka ganaaxa',
  'Fine Number': 'Lambarka ganaaxa',
  'Reported By': 'Waxaa soo sheegay',
  'Approval': 'Ansixin',
  'Other': 'Kale',
  'Other violation type': 'Nooc kale oo xadgudub ah',
  'Other action taken': 'Tallaabo kale oo la qaaday',
  'First Warning': 'Digniinta koowaad',
  'Final Warning': 'Digniinta ugu dambaysa',
  'Fine Issued': 'Ganaax la bixiyey',
  'Work Stoppage': 'Shaqo joojin',
  'Safety Training Required': 'Tababar badqab ayaa loo baahan yahay',
  'Suspension': 'Shaqo ka joojin',
  '1. Violation Information': '1. Macluumaadka xadgudubka',
  '2. Offender Information': '2. Macluumaadka xadgudbaha',
  '3. Violation Type': '3. Nooca xadgudubka',
  '4. Violation Details': '4. Faahfaahinta xadgudubka',
  '5. Evidence': '5. Caddeynta',
  '6. Vehicle Information (If Applicable)': '6. Macluumaadka gaariga (haddii ay khusayso)',
  '7. Action Taken': '7. Tallaabada la qaaday',
  '8. Fine Information': '8. Macluumaadka ganaaxa',
  '9. Reported By': '9. Waxaa soo sheegay',
  '10. Approval': '10. Ansixinta',
  'Search by name, ID, violation description, code or location...': 'Ku raadi magac, aqoonsi, sharaxaad, kood ama goob...',
  'Describe the violation observed...': 'Sharax xadgudubka la arkay...',
  'Policy or rule reference': 'Tixraaca siyaasadda ama xeerka',
  'Witness name(s)': 'Magaca markhaatiga/markhaatiyaasha',
  'Reporter name': 'Magaca qofka soo sheegay',
  'Write remarks or notes...': 'Ku qor faallooyinka ama qoraallada...',
  'Confidential remarks for review officer...': 'Faallooyin qarsoodi ah oo loogu talagalay sarkaalka dib-u-eegista...',

  // Registration forms and shared choices
  'Violation Information': 'Macluumaadka xadgudubka',
  'Offender Information': 'Macluumaadka xadgudbaha',
  'Monthly Warning & Fine Level': 'Heerka Digniinta & Ganaaxa Billaha ah',
  'Additional Action (Optional)': 'Tallaabo Dheeraad ah (Ikhtiyaari)',
  'Violation Description / Subtype': 'Sharaxaadda / Nooca-hoosaadka xadgudubka',
  'Reporting Officer': 'Sarkaalka soo sheegay',
  'Reporter Employee ID': 'Aqoonsiga shaqaalaha soo sheegay',
  'Reporter Date': 'Taariikhda warbixinta',
  'Reporter Signature': 'Saxiixa qofka soo sheegay',
  'Approval Date': 'Taariikhda ansixinta',
  'Approval Signature': 'Saxiixa ansixinta',
  'Violation Status': 'Xaaladda xadgudubka',
  'PPE Violation': 'Xadgudubka PPE',
  'Speed Violation': 'Xadgudubka xawaaraha',
  'Wrong Parking': 'Baarkin khaldan',
  'Unsafe Vehicle Position': 'Joogsi gaari oo aan ammaan ahayn',
  'Smoking in Hazard Area': 'Sigaar ku cabbid aag halis ah',
  'Using an Unauthorized Area as a Toilet': 'Musqul ahaan u isticmaalid meel aan loo oggolayn',
  'No Helmet': 'Koofiyad badbaado la’aan',
  'No Safety Vest': 'Jaakadda badbaadada la’aan',
  'No Safety Shoes': 'Kabo badbaado la’aan',
  'No Gloves': 'Galoofyo la’aan',
  'No Eye Protection': 'Ilaalinta indhaha la’aan',
  'Truck': 'Gaari xamuul',
  'Forklift': 'Forklift',
  'Light Vehicle': 'Gaari yar',
  'Blocking Road': 'Jidka oo la xiray',
  'Blocking Emergency Exit': 'Albaabka gurmadka oo la xiray',
  'Parking in Restricted Area': 'Baarkin aag xaddidan',
  'People under vehicle': 'Dad gaariga hoostiisa jooga',
  'Person Lying Under the Vehicle': 'Qof gaariga hoostiisa jiifa',
  'Working under vehicle without safety': 'Gaariga hoostiisa oo lagu shaqaynayo badbaado la’aan',
  'Vehicle left without wheel chocks': 'Gaari laga tagay iyada oo aan taayirrada la xannibin',
  'Fuel Area': 'Aagga shidaalka',
  'Chemical Area': 'Aagga kiimikooyinka',
  'Gas Cylinder Area': 'Aagga haamaha gaaska',
  'Other No Smoking Area': 'Aag kale oo sigaarku ka mamnuuc yahay',
  'Urinating in an Unauthorized Area': 'Ku kaadid meel aan loo oggolayn',
  'Defecating in an Unauthorized Area': 'Ku saxaroodid meel aan loo oggolayn',
  'Bathing in an Unauthorized Area': 'Ku qubaysasho meel aan loo oggolayn',
  'Last Warning': 'Digniinta ugu dambaysa',
  'Fine Amount ($)': 'Qaddarka ganaaxa ($)',
  'Fine Amount:': 'Qaddarka ganaaxa:',
  'Payment Status:': 'Xaaladda lacag-bixinta:',
  'Violation ID': 'Aqoonsiga xadgudubka',
  'Describe the violation observed': 'Sharax xadgudubka la arkay',

  // Fine and payment forms
  'Financial Fine & Penalty Ledger': 'Diiwaanka Ganaaxyada iyo Ciqaabaha Maaliyadeed',
  'Fine Pricing Config': 'Dejinta Qiimaha Ganaaxyada',
  'Automated Radar Speed Thresholds': 'Xuduudaha Xawaaraha Radar-ka Otomaatiga ah',
  'Configured Safety Fine Matrix': 'Jadwalka Qiimaha Ganaaxyada Badbaadada',
  'All Invoices': 'Dhammaan qaansheegyada',
  'Unpaid / Pending': 'Aan la bixin / Sugaya',
  'Cleared / Paid': 'La xaqiijiyey / La bixiyey',
  'Overdue Invoices': 'Qaansheegyada waqtigu dhaafay',
  'Cancelled': 'La joojiyey',
  'Associated Case': 'Kiiska la xiriira',
  'Infraction Type': 'Nooca xadgudubka',
  'Amount Due': 'Lacagta lagu leeyahay',
  'Invoice Status': 'Xaaladda qaansheegta',
  'Process Payment': 'Diiwaan geli lacag-bixinta',
  'Invoice Closed': 'Qaansheegta waa xiran tahay',
  'No fine invoices found matching criteria.': 'Lama helin ganaax u dhigma shuruudaha raadinta.',
  'HSE Fine pricing matrix': 'Jadwalka qiimaha ganaaxyada HSE',
  'Edit corporate scale penalty values (USD).': 'Wax ka beddel qiimaha ganaaxyada shirkadda (USD).',
  'Helmet Fine ($)': 'Ganaaxa koofiyadda ($)',
  'Safety Vest Fine ($)': 'Ganaaxa jaakadda badbaadada ($)',
  'Safety Shoes Fine ($)': 'Ganaaxa kabaha badbaadada ($)',
  'Overspeed Fine ($)': 'Ganaaxa xawaare-dhaafka ($)',
  'Smoking Fine ($)': 'Ganaaxa sigaarka ($)',
  'Parking Breach ($)': 'Ganaaxa baarkinka ($)',
  'Restricted Area Breach ($)': 'Ganaaxa aagga xaddidan ($)',
  'Save Penalty Matrix': 'Kaydi jadwalka ganaaxyada',
  'Port Fine Payments & Revenue Center': 'Xarunta Lacag-bixinta Ganaaxyada & Dakhliga Dekedda',
  'Receive Custom Payment': 'Qaado lacag-bixin',
  'Total Revenue Collected': 'Wadarta dakhliga la ururiyey',
  'Active Pending Invoices': 'Qaansheegyada sugaya ee firfircoon',
  'Overdue Port Citations': 'Ganaaxyada dekedda ee waqtigu dhaafay',
  'Cleared Invoices Ledger': 'Diiwaanka qaansheegyada la bixiyey',
  'Receipt Number': 'Lambarka rasiidka',
  'Fine Invoice ID': 'Aqoonsiga qaansheegta ganaaxa',
  'Payer / Violator Name': 'Magaca bixiyaha / xadgudbaha',
  'Amount Cleared': 'Lacagta la bixiyey',
  'Method': 'Habka',
  'Transaction Code': 'Koodhka macaamilka',
  'Clearance Date': 'Taariikhda bixinta',
  'Receipt Print': 'Daabacaadda rasiidka',
  'Print Receipt': 'Daabac rasiidka',
  'Fine Citation to Clear *': 'Ganaaxa la bixinayo *',
  '-- Choose outstanding fine --': '-- Dooro ganaax aan la bixin --',
  'Payer Name:': 'Magaca bixiyaha:',
  'Payment Method *': 'Habka lacag-bixinta *',
  'Cash Ledger': 'Lacag caddaan ah',
  'Bank Wire Transfer': 'Wareejin bangi',
  'Mobile Money (EvcPlus/SomNet)': 'Lacagta moobilka (EvcPlus/SomNet)',
  'Reference Number': 'Lambarka tixraaca',
  'Auto-generated if empty': 'Si otomaatig ah ayaa loo samaynayaa haddii uu madhan yahay',
  'Record Receipt & Clear Pass': 'Kaydi rasiidka oo fasax gelitaanka',
  'Back to Payments': 'Ku noqo lacag-bixinnada',
  'Print Paper Receipt': 'Daabac rasiidka waraaqda',
  'FINE PAID & CLEARED': 'GANAAXA WAA LA BIXIYEY',
  'Barrier Pass Re-activated': 'Fasaxa gelitaanka dib ayaa loo hawlgeliyey',
  'Pass Code:': 'Koodhka fasaxa:',
  'Fine Ref ID:': 'Tixraaca ganaaxa:',
  'Issued To:': 'Waxaa lagu qoray:',
  'Method:': 'Habka:',
  'Trans Ref:': 'Tixraaca macaamilka:',
  'Cleared On:': 'La bixiyey:',
  'Authorized:': 'Ansixiyey:',
  'Total Cleared:': 'Wadarta la bixiyey:',

  // Remaining management screens and system settings
  'All Levels': 'Dhammaan heerarka',
  'All Types': 'Dhammaan noocyada',
  'All Risk Levels': 'Dhammaan heerarka khatarta',
  'All Appeals': 'Dhammaan racfaannada',
  'Pending Appeals': 'Racfaannada sugaya',
  'Appeal Number': 'Lambarka racfaanka',
  'Claimant': 'Racfaanlaha',
  'Decision': 'Go’aanka',
  'Target Citation': 'Ganaaxa la racfaanay',
  'Review Officer': 'Sarkaalka dib-u-eegista',
  'Approved / Dismissed': 'La ansixiyey / La laalay',
  'Rejected / Upheld': 'La diiday / La adkeeyey',
  'View Record': 'Eeg diiwaanka',
  'Evidence Photo': 'Sawirka caddeynta',
  'Photographic Evidence': 'Caddeynta sawirka',
  'Archive Safety Evidence': 'Kaydka caddeymaha badbaadada',
  'File Type': 'Nooca faylka',
  'Associated Case ID *': 'Aqoonsiga kiiska la xiriira *',
  'Evidence File Name *': 'Magaca faylka caddeynta *',
  'Add evidence photo': 'Ku dar sawirka caddeynta',
  'Download PDF with QR': 'Soo dejiso PDF leh QR',
  'Secure Record Verification': 'Xaqiijinta diiwaanka ammaan ah',
  'System Configuration & Audit Security': 'Dejinta Nidaamka & Hubinta Amniga',
  'Active User': 'Isticmaalaha firfircoon',
  'Assigned Role': 'Doorka loo qoondeeyey',
  'Dark & Light Appearance': 'Muuqaalka madow & iftiinka',
  'Automatic Backup Frequency': 'Joogtaynta kaydinta otomaatiga ah',
  'Last Backup Cycle': 'Kaydintii ugu dambaysay',
  'Last Safe State': 'Xaaladdii ammaan ee ugu dambaysay',
  'Event Action': 'Falka dhacdada',
  'Timestamp': 'Waqtiga dhacdada',
  'IP Address': 'Cinwaanka IP',
  'Log ID': 'Aqoonsiga diiwaanka',
  'Active Status': 'Xaalad firfircoon',
  'ON': 'SHIDAN',
  'Simulate Secure Backup': 'Tijaabi kaydin ammaan ah',
  'Search audit logs...': 'Raadi diiwaannada hubinta...',
};

const translatedValues = new Set(Object.values(somaliTranslations));
const translationEntries = Object.entries(somaliTranslations)
  .sort(([left], [right]) => right.length - left.length);

const normalize = (value: string) => value.replace(/\s+/g, ' ').trim();

const translateValue = (value: string, language: AppLanguage) => {
  const normalized = normalize(value);
  if (!normalized || translatedValues.has(normalized)) return value;
  if (language === 'en') return value;

  const translated = somaliTranslations[normalized];
  if (translated) return value.replace(normalized, translated);

  // Dynamic UI strings often contain a name, number, date, or record code.
  // Translate their known static phrases while preserving the live data.
  let result = value;
  for (const [english, somali] of translationEntries) {
    if (english.length < 3 || !result.includes(english)) continue;
    result = result.split(english).join(somali);
  }
  return result;
};

const translateTextNode = (node: Text, language: AppLanguage) => {
  if (!node.textContent || !normalize(node.textContent)) return;
  const current = node.textContent;
  const previousApplied = textNodeLastApplied.get(node);
  const storedOriginal = textNodeOriginals.get(node);
  const original = storedOriginal === undefined || (previousApplied !== undefined && current !== previousApplied)
    ? current
    : storedOriginal;
  textNodeOriginals.set(node, original);
  const translated = language === 'en' ? original : translateValue(original, language);
  textNodeLastApplied.set(node, translated);
  if (current !== translated) node.textContent = translated;
};

const translateElementAttributes = (element: Element, language: AppLanguage) => {
  ['placeholder', 'title', 'alt', 'aria-label'].forEach((attribute) => {
    const value = element.getAttribute(attribute);
    if (!value) return;

    const dataKey = `i18nOriginal${attribute.replace('-', '')}`;
    const htmlElement = element as HTMLElement;
    const lastKey = `${dataKey}Last`;
    const storedOriginal = htmlElement.dataset[dataKey];
    const previousApplied = htmlElement.dataset[lastKey];
    const original = storedOriginal === undefined || (previousApplied !== undefined && value !== previousApplied)
      ? value
      : storedOriginal;
    htmlElement.dataset[dataKey] = original;
    const translated = language === 'en' ? original : translateValue(original, language);
    htmlElement.dataset[lastKey] = translated;
    if (value !== translated) element.setAttribute(attribute, translated);
  });
};

export const translateTree = (root: ParentNode, language: AppLanguage) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];

  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const parent = node.parentElement;
    if (!parent || ['SCRIPT', 'STYLE', 'TEXTAREA'].includes(parent.tagName)) continue;
    textNodes.push(node);
  }

  textNodes.forEach((node) => translateTextNode(node, language));

  if (root instanceof Element) translateElementAttributes(root, language);
  root.querySelectorAll?.('[placeholder], [title], [alt], [aria-label]').forEach((element) => {
    translateElementAttributes(element, language);
  });
};

export const watchTranslations = (language: AppLanguage) => {
  translateTree(document.body, language);

  const nativeAlert = window.alert.bind(window);
  const nativeConfirm = window.confirm.bind(window);
  window.alert = (message?: unknown) => nativeAlert(translateValue(String(message ?? ''), language));
  window.confirm = (message?: string) => nativeConfirm(translateValue(String(message ?? ''), language));

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node instanceof Element || node instanceof DocumentFragment) {
          translateTree(node, language);
        } else if (node instanceof Text) {
          translateTextNode(node, language);
        }
      });

      if (mutation.type === 'characterData' && mutation.target instanceof Text) {
        translateTextNode(mutation.target, language);
      }
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  return () => {
    observer.disconnect();
    window.alert = nativeAlert;
    window.confirm = nativeConfirm;
  };
};
