import type {
  PortfolioProject,
  RetainerPlan,
  ServiceOffering,
  SiteSettings,
  SoftwareProduct,
  SupportFaq,
} from '../types';

export const DEFAULT_SETTINGS: SiteSettings = {
  brandName: 'MRDATA TECH',
  tagline: 'BUILD · SECURE · SUPPORT',
  whatsappNumber: '+255 XXX XXX XXX',
  phone: '+255 XXX XXX XXX',
  email: 'hello@mrdatatech.co.tz (Editable)',
  location: 'Tanzania — Office address editable in Admin Settings',
  businessHoursEn: 'Mon – Sat, 08:30 – 18:00 EAT',
  businessHoursSw: 'Jumatatu – Jumamosi, 08:30 – 18:00 EAT',
  mpesaPaybill: 'Editable M-Pesa Lipa Number (Set in Admin)',
  tigoPaybill: 'Editable Mixx by Yas / Tigo Pesa Number (Set in Admin)',
  airtelPaybill: 'Editable Airtel Money Number (Set in Admin)',
  bankDetails: 'Editable Bank Name · Account Name · Account Number (Set in Admin)',
};

export const INITIAL_PRODUCTS: SoftwareProduct[] = [
  {
    id: 'prod-pharmacy',
    slug: 'pharmacy-management-system',
    name: 'Pharmacy Management System',
    nameSw: 'Mfumo wa Usimamizi wa Famasia',
    category: 'Pharmacy',
    status: 'Available',
    version: 'Release 2.4',
    connectivity: 'Offline-First + Cloud Sync',
    summaryEn:
      'Built for retail pharmacies and dispensaries to manage POS billing, FEFO batch control, expiry alerts, and audited stock movement reliably—even offline.',
    summarySw:
      'Umeundwa kwa famasia na maduka ya dawa kusimamia mauzo (POS), ufuatiliaji wa batch kwa FEFO, tahadhari za muda wa matumizi, na rekodi za stoo hata bila mtandao.',
    descriptionEn:
      'A dedicated pharmacy operations platform designed for Tanzanian community pharmacies and multi-branch dispensaries. Keep dispensing fast with barcode scanning, enforce First-Expired First-Out (FEFO) stock rotation, maintain granular user role permissions, and keep full local database backups.',
    descriptionSw:
      'Mfumo kamili wa uendeshaji wa famasia kwa maduka ya dawa nchini Tanzania. Rahisisha utoaji wa dawa kwa barcode scanner, tumia utaratibu wa FEFO kupunguza hasara ya dawa kuisha muda, dhibiti ruhusa za watumiaji, na hifadhi nakala za data ndani na mtandaoni.',
    highlightsEn: [
      'Fast POS with barcode scanning',
      'FEFO batch & expiry alerts',
      'Offline-first local database & backups',
      'Role-based access & full audit logs',
    ],
    highlightsSw: [
      'Mauzo ya haraka (POS) na barcode scanner',
      'Udhibiti wa batch (FEFO) na tahadhari za expiry',
      'Hufanya kazi bila mtandao na backup za kiotomatiki',
      'Majukumu ya watumiaji na rekodi za ukaguzi',
    ],
    featuresEn: [
      'Point of Sale (POS) dispensing & receipt printing',
      'Drug inventory with generic & brand name indexing',
      'Batch number tracking & supplier ledger',
      'Configurable expiry alerts (30 / 60 / 90 days)',
      'Automatic FEFO (First-Expired, First-Out) dispensing order',
      'USB & wireless barcode scanner support',
      'Daily, weekly, and monthly sales & margin reports',
      'Role-based access control (Admin, Pharmacist, Cashier)',
      'Tamper-evident audit logs for edits, voids, and discounts',
      'Scheduled encrypted database backup & restore',
      'Offline-first local operation with optional branch sync',
    ],
    featuresSw: [
      'Sehemu ya mauzo (POS) na kuchapisha risiti',
      'Orodha ya dawa kwa jina la kisayansi na la kibiashara',
      'Ufuatiliaji wa namba ya batch na wasambazaji',
      'Tahadhari za dawa zinazoisha muda (siku 30 / 60 / 90)',
      'Mpangilio wa FEFO (inayoisha mapema inauzwa kwanza)',
      'Msaada wa barcode scanner za USB na wireless',
      'Ripoti za mauzo na faida za kila siku, wiki, na mwezi',
      'Mgawanyo wa majukumu (Msimamizi, Mfamasia, Mhasibu)',
      'Kumbukumbu za ukaguzi (audit logs) kwa mabadiliko yote',
      'Backup za kiotomatiki zilizofungwa kwa usalama',
      'Kufanya kazi offline na kuunganisha matawi mtandaoni',
    ],
    requirementsEn: [
      'Windows 10/11 or Linux desktop / local server (min 8 GB RAM, SSD)',
      'Optional thermal receipt printer (58mm or 80mm)',
      'Optional 1D/2D barcode scanner',
      'Internet optional (needed only for cloud backup / multi-branch sync)',
    ],
    requirementsSw: [
      'Kompyuta ya Windows 10/11 au Linux (RAM kuanzia 8 GB, SSD)',
      'Printa ya risiti ya thermal (58mm au 80mm) — hiari',
      'Barcode scanner ya 1D/2D — hiari',
      'Mtandao ni hiari (unahitajika tu kwa backup ya mtandaoni / matawi)',
    ],
    tiers: [
      {
        key: 'single',
        labelEn: 'Single Branch',
        labelSw: 'Tawi Moja',
        priceTzs: 850000,
        annualSupportTzs: 250000,
        descriptionEn: '1 pharmacy location, up to 3 POS terminals, setup & training.',
        descriptionSw: 'Duka 1, hadi kompyuta 3 za mauzo, ufungaji na mafunzo.',
      },
      {
        key: 'multi',
        labelEn: 'Multi-Branch',
        labelSw: 'Matawi Mengi',
        priceTzs: 1650000,
        annualSupportTzs: 480000,
        descriptionEn: 'Up to 5 branches, centralized inventory reporting & sync.',
        descriptionSw: 'Hadi matawi 5, ripoti za pamoja na usawazishaji wa stoo.',
      },
      {
        key: 'lifetime',
        labelEn: 'Enterprise / Lifetime',
        labelSw: 'Biashara / Maisha',
        priceTzs: 2900000,
        annualSupportTzs: 650000,
        descriptionEn: 'Unlimited terminals, custom receipt/report templates, priority SLA.',
        descriptionSw: 'Kompyuta zisizo na kikomo, ripoti maalum, msaada wa kipaumbele.',
      },
    ],
    faqs: [
      {
        qEn: 'Does it keep working when internet goes down?',
        qSw: 'Je, inaendelea kufanya kazi mtandao ukikatika?',
        aEn: 'Yes. Sales, inventory lookups, and receipt printing run on your local database with zero internet dependency. Sync resumes automatically when connectivity returns.',
        aSw: 'Ndiyo. Mauzo, ukaguzi wa stoo, na uchapishaji wa risiti hufanya kazi ndani ya mfumo wako bila kuhitaji mtandao. Usawazishaji huendelea mtandao ukirudi.',
      },
      {
        qEn: 'How are expiry losses prevented?',
        qSw: 'Inasaidiaje kupunguza hasara ya dawa kuisha muda?',
        aEn: 'Every purchase is recorded with its batch and expiry date. At checkout, the system prioritizes earliest-expiring stock (FEFO) and flags approaching expiries on the dashboard.',
        aSw: 'Kila mzigo mpya huingizwa na batch na tarehe ya mwisho wa matumizi. Wakati wa kuuza, mfumo hupendekeza batch inayoisha mapema zaidi (FEFO) na kutoa tahadhari.',
      },
    ],
    previewVariant: 'pharmacy',
    featured: true,
  },
  {
    id: 'prod-school',
    slug: 'school-management-system',
    name: 'School Management System',
    nameSw: 'Mfumo wa Usimamizi wa Shule',
    category: 'Education',
    status: 'Available',
    version: 'Release 1.9',
    connectivity: 'Hybrid LAN / Cloud',
    summaryEn:
      'Unified administration for primary and secondary schools covering student registration, fee tracking, exam grading, and automated report cards.',
    summarySw:
      'Usimamizi mmoja wa shule za msingi na sekondari kwa usajili wa wanafunzi, malipo ya ada, mitihani, na ripoti za matokeo.',
    descriptionEn:
      'Replace fragmented spreadsheets and manual ledgers with a clean, auditable school administration platform. Bursars monitor fee balances per term, teachers enter marks efficiently, and administrators generate formatted academic and financial reports in minutes.',
    descriptionSw:
      'Badilisha faili zilizotawanyika za Excel na daftari za mikono na mfumo salama wa shule. Wahasibu hufuatilia salio la ada kwa muhula, walimu huingiza alama kwa urahisi, na uongozi hupata ripoti za kitaaluma na kifedha kwa haraka.',
    highlightsEn: [
      'Student & guardian registration',
      'Term fees ledger & receipts',
      'Exam marks & grade computation',
      'Printable report cards & summaries',
    ],
    highlightsSw: [
      'Usajili wa wanafunzi na wazazi',
      'Daftari la ada za muhula na risiti',
      'Uingizaji wa alama na ukokotoaji wa madaraja',
      'Uchapishaji wa ripoti za matokeo',
    ],
    featuresEn: [
      'Structured student registration, admission numbers & class streams',
      'Guardian contact records and attendance logs',
      'Configurable tuition & fee structures per grade level',
      'Installment payment tracking, balances & printable receipts',
      'Exam cycle setup, subject weighting & automatic grade calculation',
      'Class ranking and subject performance analysis',
      'Batch PDF-ready student report card generation',
      'Role permissions for Head Teacher, Bursar, and Teachers',
      'Exportable financial and academic summaries',
    ],
    featuresSw: [
      'Usajili wa wanafunzi, namba za usajili, na mikondo ya madarasa',
      'Mawasiliano ya wazazi na rekodi za mahudhurio',
      'Mpangilio wa ada kulingana na darasa',
      'Ufuatiliaji wa malipo ya awamu, madeni na risiti',
      'Usimamizi wa mitihani na ukokotoaji wa alama kiotomatiki',
      'Mpangilio wa nafasi na uchambuzi wa ufaulu kwa somo',
      'Uandaaji wa ripoti za wanafunzi tayari kuchapishwa',
      'Ruhusa za Mkuu wa Shule, Mhasibu na Walimu',
      'Ripoti za kifedha na kitaaluma zinazoweza kupakuliwa',
    ],
    requirementsEn: [
      'Local LAN server or cloud hosting (VPS with min 4 GB RAM)',
      'Modern web browser (Chrome, Edge, Firefox) on staff computers',
      'Standard A4 printer for report cards and fee statements',
    ],
    requirementsSw: [
      'Seva ya ndani (LAN) au hosting ya mtandaoni (VPS yenye RAM 4 GB)',
      'Kivinjari cha kisasa (Chrome, Edge, Firefox)',
      'Printa ya A4 kwa ripoti na taarifa za ada',
    ],
    tiers: [
      {
        key: 'single',
        labelEn: 'Single Campus',
        labelSw: 'Kampasi Moja',
        priceTzs: 1200000,
        annualSupportTzs: 360000,
        descriptionEn: 'Up to 600 students, full academic & fees modules.',
        descriptionSw: 'Hadi wanafunzi 600, moduli zote za taaluma na ada.',
      },
      {
        key: 'multi',
        labelEn: 'Multi-Campus',
        labelSw: 'Kampasi Nyingi',
        priceTzs: 2200000,
        annualSupportTzs: 600000,
        descriptionEn: 'Up to 3 school campuses with unified bursar reporting.',
        descriptionSw: 'Hadi kampasi 3 zenye ripoti za pamoja za kifedha.',
      },
      {
        key: 'lifetime',
        labelEn: 'Institution Lifetime',
        labelSw: 'Taasisi / Maisha',
        priceTzs: 3600000,
        annualSupportTzs: 800000,
        descriptionEn: 'Unlimited students, custom grading scales & staff onboarding.',
        descriptionSw: 'Wanafunzi wasio na kikomo, mifumo maalum ya alama na mafunzo.',
      },
    ],
    faqs: [
      {
        qEn: 'Can we import our existing student list from Excel?',
        qSw: 'Je, tunaweza kuingiza orodha yetu ya wanafunzi kutoka Excel?',
        aEn: 'Yes. During onboarding we provide a clean CSV/Excel import template so student records and opening fee balances migrate smoothly.',
        aSw: 'Ndiyo. Wakati wa ufungaji tunatoa kiolezo cha CSV/Excel ili kuhamisha rekodi za wanafunzi na salio la ada kwa urahisi.',
      },
      {
        qEn: 'Are NECTA-style grading formats supported?',
        qSw: 'Je, inakubali mfumo wa madaraja wa Tanzania?',
        aEn: 'Grading boundaries and division rules are configurable per school level, covering primary, O-Level, and A-Level formats.',
        aSw: 'Viwango vya alama na madaraja vinaweza kupangwa kulingana na ngazi ya shule (msingi, O-Level, au A-Level).',
      },
    ],
    previewVariant: 'school',
    featured: true,
  },
  {
    id: 'prod-business',
    slug: 'business-management-system',
    name: 'Business Management System',
    nameSw: 'Mfumo wa Usimamizi wa Biashara',
    category: 'Business',
    status: 'Available',
    version: 'Release 2.1',
    connectivity: 'Web & Local Server',
    summaryEn:
      'Control inventory, daily sales, operating expenses, and real-time profit reporting for retail shops, hardware stores, and wholesale distributors.',
    summarySw:
      'Dhibiti stoo, mauzo ya kila siku, matumizi ya uendeshaji, na ripoti za faida kwa maduka ya rejareja, hardware, na wasambazaji.',
    descriptionEn:
      'A practical operations suite built for growing Tanzanian enterprises that need tight visibility over stock levels, cash flow, credit customers, and monthly expenses without unnecessary ERP bloat.',
    descriptionSw:
      'Mfumo imara kwa biashara zinazokua nchini Tanzania zinazohitaji udhibiti sahihi wa stoo, mzunguko wa fedha, wateja wa mkopo, na matumizi ya kila mwezi bila ugumu usio wa lazima.',
    highlightsEn: [
      'Real-time inventory & low-stock alerts',
      'Sales & credit customer ledger',
      'Expense tracking & categories',
      'Clear profit & loss summaries',
    ],
    highlightsSw: [
      'Ufuatiliaji wa stoo na tahadhari za kupungua',
      'Mauzo na daftari la wateja wa mkopo',
      'Ufuatiliaji wa matumizi kwa makundi',
      'Ripoti zilizo wazi za faida na hasara',
    ],
    featuresEn: [
      'Multi-unit inventory control (piece, carton, kg, litre)',
      'Low-stock reorder thresholds & stock adjustment logs',
      'Fast invoicing, cash sales & partial credit tracking',
      'Supplier purchase orders & goods received notes',
      'Categorized operating expenses (rent, utilities, payroll, transport)',
      'Daily cash drawer reconciliation & payment method breakdown',
      'Monthly profit, margin, and financial overview reports',
      'Role-based staff accounts with discount limits',
    ],
    featuresSw: [
      'Udhibiti wa stoo kwa vipimo mbalimbali (pc, katoni, kg, lita)',
      'Tahadhari za bidhaa zinazokaribia kuisha',
      'Ankara za haraka, mauzo ya taslimu na mkopo',
      'Oda za manunuzi na mapokezi ya mzigo',
      'Matumizi kwa makundi (kodi, umeme, mishahara, usafiri)',
      'Mapatano ya fedha za siku kwa kila njia ya malipo',
      'Ripoti za faida na muhtasari wa kifedha wa mwezi',
      'Akaunti za wafanyakazi zenye mipaka ya punguzo',
    ],
    requirementsEn: [
      'Desktop/laptop with Windows, macOS, or Linux (browser-based or LAN)',
      'Optional thermal printer and barcode reader',
      '4 GB RAM minimum recommended',
    ],
    requirementsSw: [
      'Kompyuta yenye Windows, macOS, au Linux',
      'Printa ya risiti na barcode reader — hiari',
      'RAM kuanzia 4 GB inapendekezwa',
    ],
    tiers: [
      {
        key: 'single',
        labelEn: 'Single Shop',
        labelSw: 'Duka Moja',
        priceTzs: 750000,
        annualSupportTzs: 220000,
        descriptionEn: '1 business location, core inventory, sales & expense tools.',
        descriptionSw: 'Eneo 1 la biashara, stoo, mauzo na matumizi.',
      },
      {
        key: 'multi',
        labelEn: 'Multi-Store',
        labelSw: 'Maduka Mengi',
        priceTzs: 1450000,
        annualSupportTzs: 420000,
        descriptionEn: 'Up to 4 shops/warehouses with stock transfer tracking.',
        descriptionSw: 'Hadi maduka au maghala 4 na uhamisho wa bidhaa.',
      },
      {
        key: 'lifetime',
        labelEn: 'Enterprise / Lifetime',
        labelSw: 'Biashara / Maisha',
        priceTzs: 2600000,
        annualSupportTzs: 580000,
        descriptionEn: 'Custom reporting, unlimited staff seats & priority support.',
        descriptionSw: 'Ripoti maalum, watumiaji wasio na kikomo na msaada wa haraka.',
      },
    ],
    faqs: [
      {
        qEn: 'Can I track customer debts and partial payments?',
        qSw: 'Je, ninaweza kufuatilia madeni ya wateja na malipo ya awamu?',
        aEn: 'Yes. Each credit sale updates the customer balance automatically and logs partial repayments with dates and payment channels.',
        aSw: 'Ndiyo. Kila mauzo ya mkopo husasisha salio la mteja kiotomatiki na kurekodi malipo ya awamu kwa tarehe na njia ya malipo.',
      },
    ],
    previewVariant: 'business',
    featured: true,
  },
];

export const INITIAL_SERVICES: ServiceOffering[] = [
  {
    id: 'srv-software',
    number: '01',
    titleEn: 'Software Development',
    titleSw: 'Uundaji wa Mifumo ya Programu',
    taglineEn: 'Custom web applications, business systems, and APIs built to fit your workflow.',
    taglineSw: 'Mifumo maalum ya wavuti, biashara, na API zinazoendana na kazi zako.',
    descriptionEn:
      'From internal operations tools and customer portals to REST APIs and database migrations, we design maintainable software engineered for long-term reliability and clear ownership.',
    descriptionSw:
      'Kuanzia mifumo ya ndani ya uendeshaji na tovuti za wateja hadi REST API na hifadhidata, tunaunda programu imara zinazodumu na rahisi kutunza.',
    deliverablesEn: [
      'Requirements scoping & system architecture',
      'Full-stack web applications & admin consoles',
      'Payment & SMS/WhatsApp API integrations',
      'Database design, documentation & team handover',
    ],
    deliverablesSw: [
      'Uchambuzi wa mahitaji na usanifu wa mfumo',
      'Programu za wavuti na dashibodi za usimamizi',
      'Muunganisho wa malipo na SMS/WhatsApp API',
      'Muundo wa hifadhidata, nyaraka na mafunzo',
    ],
    startingPriceTzs: 1500000,
    icon: 'code',
  },
  {
    id: 'srv-support',
    number: '02',
    titleEn: 'IT Support',
    titleSw: 'Msaada wa Kiufundi (IT Support)',
    taglineEn: 'Responsive troubleshooting, hardware servicing, and preventative office maintenance.',
    taglineSw: 'Utatuzi wa haraka wa hitilafu, matengenezo ya vifaa, na uangalizi wa ofisi.',
    descriptionEn:
      'Keep your team productive with structured remote and on-site technical support covering workstations, printers, POS hardware, operating system upgrades, and data recovery planning.',
    descriptionSw:
      'Weka timu yako ikifanya kazi bila kukwama kwa msaada wa karibu na wa mbali unaohusu kompyuta, printa, vifaa vya POS, masasisho ya mifumo, na uokoaji wa data.',
    deliverablesEn: [
      'Workstation & POS hardware diagnostics',
      'OS installation, patching & software setup',
      'Printer, scanner & peripheral configuration',
      'Remote helpdesk & scheduled on-site visits',
    ],
    deliverablesSw: [
      'Uchunguzi wa kompyuta na vifaa vya POS',
      'Uwekaji na usasishaji wa mifumo ya kompyuta',
      'Mipangilio ya printa, scanner na vifaa vya pembeni',
      'Msaada wa mtandaoni na ziara za ofisini',
    ],
    startingPriceTzs: 250000,
    icon: 'headset',
  },
  {
    id: 'srv-security',
    number: '03',
    titleEn: 'Cybersecurity & Networking',
    titleSw: 'Usalama wa Mtandao na Networking',
    taglineEn: 'Hardened office networks, firewalls, VLAN segmentation, and practical security reviews.',
    taglineSw: 'Mitandao imara ya ofisi, firewall, mgawanyo wa VLAN, na ukaguzi wa usalama.',
    descriptionEn:
      'Protect business data and stabilize connectivity with properly engineered LAN/Wi-Fi deployments, MikroTik/router hardening, encrypted VPN access for remote staff, and endpoint security baselines.',
    descriptionSw:
      'Linda data za biashara na imarisha mtandao kwa usakinishaji bora wa LAN/Wi-Fi, ulinzi wa router/firewall, VPN salama, na misingi ya usalama wa vifaa.',
    deliverablesEn: [
      'Structured LAN cabling & business Wi-Fi planning',
      'Firewall rules, VLANs & MikroTik hardening',
      'Site-to-site or remote-access VPN setup',
      'Security posture review & staff hygiene checklist',
    ],
    deliverablesSw: [
      'Upangaji wa nyaya za LAN na Wi-Fi ya ofisi',
      'Sheria za firewall, VLAN na ulinzi wa router',
      'Usanidi wa VPN kwa matawi au kazi za mbali',
      'Ukaguzi wa usalama na mwongozo kwa wafanyakazi',
    ],
    startingPriceTzs: 450000,
    icon: 'shield',
  },
  {
    id: 'srv-sysadmin',
    number: '04',
    titleEn: 'System Administration',
    titleSw: 'Usimamizi wa Seva na Mifumo',
    taglineEn: 'Linux servers, Docker deployments, automated backups, and uptime monitoring.',
    taglineSw: 'Seva za Linux, Docker, backup za kiotomatiki, na ufuatiliaji wa mifumo.',
    descriptionEn:
      'Reliable infrastructure keeps software online. We configure hardened Linux VPS and on-premise servers, containerized deployments with Docker, automated off-site backups, SSL certificates, and alert monitoring.',
    descriptionSw:
      'Miundombinu imara huweka programu hewani muda wote. Tunasanidi seva za Linux, Docker, backup za kiotomatiki, vyeti vya SSL, na mifumo ya tahadhari.',
    deliverablesEn: [
      'Linux (Ubuntu/Debian) server provisioning & hardening',
      'Docker Compose & reverse-proxy (Nginx/TLS) deployment',
      'Automated encrypted local & off-site backups',
      'Resource & uptime monitoring with alert routing',
    ],
    deliverablesSw: [
      'Usanidi na ulinzi wa seva za Linux (Ubuntu/Debian)',
      'Usambazaji wa programu kwa Docker na Nginx/SSL',
      'Backup za kiotomatiki za ndani na nje ya ofisi',
      'Ufuatiliaji wa seva na tahadhari za hitilafu',
    ],
    startingPriceTzs: 400000,
    icon: 'server',
  },
];

export const INITIAL_PROJECTS: PortfolioProject[] = [
  {
    id: 'prj-pharmacy',
    title: 'Pharmacy Inventory & FEFO POS Platform',
    category: 'Software',
    status: 'Completed',
    year: '2025',
    summaryEn:
      'Offline-capable pharmacy POS and batch expiry control platform tailored for community dispensaries.',
    summarySw:
      'Mfumo wa mauzo ya famasia na udhibiti wa batch/expiry unaofanya kazi hata bila mtandao.',
    problemEn:
      'Manual paper stock cards caused slow dispensing lines, untracked near-expiry drugs, and reconciliation discrepancies at shift close.',
    problemSw:
      'Kadi za karatasi zilisababisha foleni ndefu, upotevu wa dawa zilizoisha muda bila tahadhari, na tofauti katika hesabu za kufunga siku.',
    solutionEn:
      'Engineered an offline-first relational data store enforcing batch-level FEFO selection, role-gated voids/discounts, barcode lookup, and automated daily backups.',
    solutionSw:
      'Tuliunda mfumo wa hifadhidata unaofanya kazi offline ukilazimisha utaratibu wa FEFO, ruhusa maalum kwa punguzo/kufuta risiti, barcode, na backup za kila siku.',
    techStack: ['TypeScript', 'React', 'SQL', 'Thermal Printing', 'Automated Backups'],
    capabilitiesEn: [
      'Sub-second barcode item lookup at counter',
      'Batch-level expiry countdown dashboard',
      'Role-separated pharmacist and cashier permissions',
      'Immutable audit log for stock adjustments',
    ],
    capabilitiesSw: [
      'Utafutaji wa haraka wa dawa kwa barcode',
      'Dashibodi ya kufuatilia tarehe za expiry kwa batch',
      'Mgawanyo wa ruhusa za mfamasia na mhasibu',
      'Kumbukumbu zisizobadilishika za marekebisho ya stoo',
    ],
  },
  {
    id: 'prj-school',
    title: 'Multi-Term School Fees & Exams Suite',
    category: 'Software',
    status: 'In Development',
    year: '2026',
    summaryEn:
      'Streamlining student registration, installment fee ledgers, and automated report card generation.',
    summarySw:
      'Kurahisisha usajili wa wanafunzi, malipo ya ada ya awamu, na uandaaji wa ripoti za matokeo.',
    problemEn:
      'Bursars and teachers spent weeks manually combining spreadsheets across terms to verify fee arrears and print class report cards.',
    problemSw:
      'Wahasibu na walimu walitumia wiki nyingi kuunganisha faili za Excel kuhakiki madeni ya ada na kuandaa ripoti za madarasa.',
    solutionEn:
      'Designing a unified web-and-LAN portal linking student enrollment, term fee structures, subject mark sheets, and formatted print-ready report templates.',
    solutionSw:
      'Tunaendelea kuunda mfumo mmoja wa wavuti/LAN unaounganisha usajili, ada za muhula, alama za masomo, na ripoti tayari kuchapishwa.',
    techStack: ['React', 'TypeScript', 'REST API', 'Relational DB', 'PDF Reporting'],
    capabilitiesEn: [
      'Installment fee receipts & instant balance checks',
      'Configurable grading rules per school level',
      'Bulk CSV student & guardian onboarding',
    ],
    capabilitiesSw: [
      'Risiti za malipo ya awamu na salio la papo hapo',
      'Kanuni za madaraja zinazoweza kubadilishwa',
      'Uingizaji wa pamoja wa wanafunzi kwa CSV',
    ],
  },
  {
    id: 'prj-network-blueprint',
    title: 'Small Business LAN, VLAN & Backup Blueprint',
    category: 'Networking',
    status: 'Completed',
    year: '2025',
    summaryEn:
      'Reference network architecture separating staff POS, office workstations, and guest Wi-Fi safely.',
    summarySw:
      'Usanifu wa mtandao unaotenganisha POS ya wafanyakazi, kompyuta za ofisi, na Wi-Fi ya wageni kwa usalama.',
    problemEn:
      'Flat office networks exposed POS machines and local servers directly to guest devices, leading to bandwidth contention and unnecessary risk.',
    problemSw:
      'Mitandao isiyotenganishwa iliweka vifaa vya POS na seva za ndani pamoja na vifaa vya wageni, na kuleta hatari ya kiusalama na mtandao kuwa mzito.',
    solutionEn:
      'Implemented segmented VLANs, QoS bandwidth prioritization for business terminals, firewall isolation policies, and scheduled encrypted local + cloud backups.',
    solutionSw:
      'Tuliweka mgawanyo wa VLAN, vipaumbele vya kasi (QoS) kwa vifaa vya kazi, firewall, na ratiba ya backup za ndani na mtandaoni.',
    techStack: ['MikroTik RouterOS', 'VLAN Segmentation', 'WireGuard VPN', 'Linux', 'Docker'],
    capabilitiesEn: [
      'Isolated POS, staff, and guest traffic zones',
      'Encrypted remote maintenance via VPN',
      'Automated 3-2-1 backup verification routine',
    ],
    capabilitiesSw: [
      'Mgawanyo wa mtandao wa POS, wafanyakazi na wageni',
      'Ufikiaji salama wa mbali kupitia VPN',
      'Utaratibu wa backup wa 3-2-1',
    ],
  },
  {
    id: 'prj-security-hardening',
    title: 'Linux VPS Hardening & Docker Monitoring Stack',
    category: 'Security',
    status: 'Concept',
    year: '2026',
    summaryEn:
      'Standardized deployment baseline for Tanzanian SMEs hosting internal systems on cloud VPS servers.',
    summarySw:
      'Kiwango cha msingi cha ulinzi wa seva za Linux kwa biashara ndogo na za kati zinazotumia VPS.',
    problemEn:
      'Many business web apps run on unpatched single servers with root SSH logins, no firewall rules, and zero backup verification.',
    problemSw:
      'Programu nyingi za biashara huendeshwa kwenye seva zisizolindwa zenye kuingia kwa root SSH, bila firewall wala uhakiki wa backup.',
    solutionEn:
      'Blueprint package bundling SSH key hardening, UFW/fail2ban, Nginx TLS reverse proxy, containerized app stacks, and automated alerting to email/chat.',
    solutionSw:
      'Kifurushi cha usanifu kinachojumuisha ulinzi wa SSH, UFW/fail2ban, Nginx TLS, Docker, na tahadhari za kiotomatiki.',
    techStack: ['Ubuntu Server', 'Docker Compose', 'Nginx', 'UFW / Fail2ban', 'TLS'],
    capabilitiesEn: [
      'Zero-password SSH key authentication enforcement',
      'Automated TLS renewal and reverse proxy isolation',
      'Reproducible recovery playbooks',
    ],
    capabilitiesSw: [
      'Uthibitishaji wa SSH kwa funguo pekee',
      'Uwekaji upya wa vyeti vya TLS kiotomatiki',
      'Mwongozo ulio wazi wa kurejesha mfumo',
    ],
  },
];

export const RETAINER_PLANS: RetainerPlan[] = [
  {
    id: 'ret-essential',
    nameEn: 'Essential Care',
    nameSw: 'Huduma ya Msingi',
    audienceEn: 'For single-office teams & retail shops',
    audienceSw: 'Kwa ofisi moja na maduka ya rejareja',
    monthlyPriceTzs: 250000,
    annualPriceTzs: 2400000,
    featuresEn: [
      'Remote technical support (business hours)',
      'Monthly software & security patching',
      'Backup check & restore readiness review',
      'Up to 1 scheduled on-site visit per month',
    ],
    featuresSw: [
      'Msaada wa kiufundi wa mbali (saa za kazi)',
      'Masasisho ya usalama ya kila mwezi',
      'Ukaguzi wa backup na utayari wa kurejesha',
      'Ziara 1 ya ofisini kila mwezi',
    ],
  },
  {
    id: 'ret-business',
    nameEn: 'Business Infrastructure',
    nameSw: 'Miundombinu ya Biashara',
    audienceEn: 'For growing SMEs & multi-terminal operations',
    audienceSw: 'Kwa biashara zinazokua na vituo vingi',
    monthlyPriceTzs: 550000,
    annualPriceTzs: 5400000,
    highlighted: true,
    featuresEn: [
      'Priority remote & WhatsApp support channel',
      'Server, firewall & Wi-Fi health oversight',
      'Weekly encrypted off-site backup verification',
      'Up to 3 on-site visits per month',
      'Quarterly basic security posture audit',
    ],
    featuresSw: [
      'Kipaumbele kwenye msaada wa mbali na WhatsApp',
      'Uangalizi wa seva, firewall na Wi-Fi',
      'Uhakiki wa backup za mtandaoni kila wiki',
      'Hadi ziara 3 za ofisini kila mwezi',
      'Ukaguzi wa msingi wa usalama kila robo mwaka',
    ],
  },
  {
    id: 'ret-custom',
    nameEn: 'Dedicated Systems',
    nameSw: 'Mifumo Maalum',
    audienceEn: 'For multi-branch institutions & custom deployments',
    audienceSw: 'Kwa taasisi zenye matawi mengi',
    monthlyPriceTzs: 950000,
    annualPriceTzs: 9600000,
    featuresEn: [
      'Dedicated engineer contact & incident playbook',
      'Multi-branch VPN, LAN & server administration',
      'Docker & Linux VPS deployment maintenance',
      'Custom software enhancement hours included',
    ],
    featuresSw: [
      'Mhandisi maalum na mwongozo wa dharura',
      'Usimamizi wa VPN, LAN na seva za matawi mengi',
      'Matengenezo ya Docker na Linux VPS',
      'Saa maalum za maboresho ya mfumo',
    ],
  },
];

export const SUPPORT_FAQS: SupportFaq[] = [
  {
    id: 'faq-1',
    categoryEn: 'Licensing & Payment',
    categorySw: 'Leseni na Malipo',
    qEn: 'Which payment methods do you accept in Tanzania?',
    qSw: 'Mnapokea njia zipi za malipo nchini Tanzania?',
    aEn: 'We accept M-Pesa, Tigo Pesa (Mixx by Yas), Airtel Money, and direct bank transfer. After payment, enter your transaction reference in checkout so we can verify and activate your order.',
    aSw: 'Tunapokea M-Pesa, Tigo Pesa (Mixx by Yas), Airtel Money, na uhamisho wa benki. Baada ya malipo, ingiza namba ya muamala ili tuhakiki na kukabidhi leseni yako.',
  },
  {
    id: 'faq-2',
    categoryEn: 'Licensing & Payment',
    categorySw: 'Leseni na Malipo',
    qEn: 'What is the difference between a One-Time License and Annual Support?',
    qSw: 'Tofauti gani ipo kati ya Leseni ya Mara Moja na Msaada wa Mwaka?',
    aEn: 'A one-time license covers permanent use of your purchased version, installation, and initial staff training. Annual support adds ongoing updates, priority troubleshooting, and backup assistance.',
    aSw: 'Leseni ya mara moja inakupa matumizi ya kudumu ya toleo ulilonunua, ufungaji, na mafunzo ya awali. Msaada wa mwaka unaongeza masasisho, utatuzi wa haraka, na uangalizi wa backup.',
  },
  {
    id: 'faq-3',
    categoryEn: 'Technical',
    categorySw: 'Kiufundi',
    qEn: 'Do your systems work if our shop has unstable internet?',
    qSw: 'Je, mifumo yenu inafanya kazi ikiwa mtandao unasumbua?',
    aEn: 'Yes. Our Pharmacy Management System is offline-first, and our School and Business systems can be deployed on your local office LAN so daily operations never stop when the internet drops.',
    aSw: 'Ndiyo. Mfumo wa Famasia unafanya kazi offline kwanza, na mifumo ya Shule na Biashara inaweza kufungwa kwenye LAN ya ofisi ili kazi zisiathirike mtandao ukikatika.',
  },
  {
    id: 'faq-4',
    categoryEn: 'Support',
    categorySw: 'Msaada',
    qEn: 'How do we request urgent troubleshooting or data backup help?',
    qSw: 'Tunaombaje msaada wa haraka wa kiufundi au backup?',
    aEn: 'Submit a support ticket on this page with priority marked Urgent or Critical, or reach out directly via WhatsApp using the configurable contact card.',
    aSw: 'Wasilisha tiketi ya msaada hapa ukichagua kipaumbele cha Urgent au Critical, au wasiliana nasi moja kwa moja kupitia WhatsApp.',
  },
  {
    id: 'faq-5',
    categoryEn: 'Deployment',
    categorySw: 'Ufungaji',
    qEn: 'Can MRDATA TECH customize features to match our workflow?',
    qSw: 'Je, MRDATA TECH inaweza kurekebisha mfumo uendane na kazi zetu?',
    aEn: 'Yes. Use the Quotation Request form on the Pricing page to describe your required workflow, integrations, or custom reports, and we will prepare a scoped proposal in TZS.',
    aSw: 'Ndiyo. Tumia fomu ya kuomba nukuu kwenye ukurasa wa Bei kuelezea mahitaji yako, tutakuandalia pendekezo lililo wazi kwa TZS.',
  },
];
