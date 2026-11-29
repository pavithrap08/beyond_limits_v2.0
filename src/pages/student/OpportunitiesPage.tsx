import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  ExternalLink,
  ShieldCheck,
  Award,
  GraduationCap,
  Sparkles,
  FileText,
  Phone,
  CheckCircle2,
  Bookmark,
  Share2,
  Volume2,
  Info,
  Percent,
  Check,
  X,
  Building2,
  IndianRupee,
  Calendar,
  Compass,
} from 'lucide-react';
import { getCustomSchemes } from '../../utils/adminStore';
import { api } from '../../services/apiClient';

export interface Opportunity {
  id: string;
  title: string;
  department: string;
  ministry: string;
  category: 'jobs' | 'subsidies' | 'scholarships' | 'loans' | 'corporate';
  badge: string;
  badgeColor: string;
  subsidyAmount: string;
  subsidyNote: string;
  heroImage: string;
  officialPortal: string;
  portalLabel: string;
  eligibility: string[];
  disabilityTypes: string[];
  keyBenefits: string[];
  documentsRequired: string[];
  deadlineOrFrequency: string;
  helpline: string;
  summary: string;
  howToApplySteps: string[];
}

export const REAL_GOI_OPPORTUNITIES: Opportunity[] = [
  {
    id: 'goi-upsc-ssc-quota',
    title: 'Central Government & UPSC / SSC 4% Statutory Reservation',
    department: 'Department of Personnel & Training (DoPT)',
    ministry: 'Ministry of Personnel, Public Grievances & Pensions, Govt of India',
    category: 'jobs',
    badge: 'Mandatory Central Quota (RPwD Act 2016)',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-700',
    subsidyAmount: '4% Mandated Quota',
    subsidyNote: '10-Yr Age Relaxation • ₹0 Application Fee',
    heroImage: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=800&q=80',
    officialPortal: 'https://upsc.gov.in',
    portalLabel: 'Visit UPSC Official Portal',
    eligibility: [
      'Indian Citizen with ≥ 40% benchmark disability (UDID or Civil Surgeon Certificate)',
      'Age relaxation of 10 years (Up to 42 for General, 45 for OBC, 47 for SC/ST)',
      'Educational qualifications as per specific cadre (Class 10/12 for SSC CHSL/MTS, Graduate for UPSC/SSC CGL)',
    ],
    disabilityTypes: ['Blindness & Low Vision', 'Deaf & Hard of Hearing', 'Locomotor Disability', 'Autism & Learning Disabilities'],
    keyBenefits: [
      'Section 34 statutory 4% horizontal quota in all Central Ministries, Departments, and PSUs',
      '20 minutes per hour compensatory time in all written and preliminary exams',
      'Free qualified scribe assistance or option to bring own certified scribe with stipend compensation',
      'Full exemption from all examination and application processing fees',
      'Special accessible testing centres with ground-floor seating and NVDA screen reader computers',
    ],
    documentsRequired: [
      'UDID Card or Valid Disability Certificate issued by Medical Board',
      'Matriculation (10th) Certificate for Date of Birth verification',
      'Graduation / Highest Degree marksheets',
      'Recent passport-size photograph with white background and clear signature',
    ],
    deadlineOrFrequency: 'Annual recruitment cycles (Civil Services, SSC CGL, CHSL, MTS)',
    helpline: 'DoPT Helpdesk: 011-23092479 / UPSC: 011-23385271',
    summary:
      'Under Section 34 of the RPwD Act 2016, all Central Government establishments mandatorily reserve 4% of total vacancies for Divyangjan across Group A, B, C, and D cadres with 10-year age relaxations and full exam fee waivers.',
    howToApplySteps: [
      'Register with your UDID number on the official UPSC One Time Registration (OTR) portal or SSC website.',
      'Select PwBD category under Section 34 and specify required scribe or compensatory time preferences.',
      'Upload verified UDID certificate and educational credentials.',
      'Download admit card confirming zero fee and accessible exam center allotment.',
    ],
  },
  {
    id: 'goi-adip-scheme',
    title: 'ADIP Scheme: 100% Free Assistive Devices, Wheelchairs & Laptops',
    department: 'ALIMCO & DEPwD',
    ministry: 'Ministry of Social Justice and Empowerment, Govt of India',
    category: 'subsidies',
    badge: '100% Full Financial Grant',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-700',
    subsidyAmount: '100% Free Grant (Up to ₹1.75 Lakh)',
    subsidyNote: 'For Aids, Motorized Tricycles, Daisy Players & Tech',
    heroImage: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
    officialPortal: 'https://alimco.in',
    portalLabel: 'Visit ALIMCO ADIP Portal',
    eligibility: [
      'Indian citizen of any age holding ≥ 40% benchmark disability',
      'Monthly family income up to ₹22,500 receives 100% free aids; ₹22,501 to ₹30,000 receives 50% subsidy',
      'Has not received the same assistance device from Government within last 3 years (1 year for school children)',
    ],
    disabilityTypes: ['Locomotor / Mobility', 'Visual Impairment / Blindness', 'Hearing & Speech', 'Intellectual & Multiple Disabilities'],
    keyBenefits: [
      'Motorized tricycles (battery operated) with custom ramps for severe locomotor conditions',
      'High-end digital hearing aids (behind-the-ear digital programmable) with audio boots',
      'Smart canes with ultrasonic sensors, Daisy digital book players, and refreshable Braille displays',
      'Pre-loaded accessible laptops with screen readers (NVDA/JAWS) and tactile software for students',
      'Modular prosthetics, light-weight carbon fiber calipers, and custom pressure-relief wheelchair cushions',
    ],
    documentsRequired: [
      'UDID Card / Disability Certificate (40% or above)',
      'Income Certificate issued by Revenue Authority / Tehsildar / BDO',
      'Aadhaar Card as proof of identity and residence',
      'Recommendation of Doctor / Audiologist / Rehabilitation Professional',
    ],
    deadlineOrFrequency: 'Open year-round via nationwide ALIMCO distribution camps and district civil hospitals',
    helpline: 'Toll-Free National Helpline: 1800-180-5129 / ALIMCO: 0512-2770172',
    summary:
      'The Assistance to Disabled Persons for Purchase/Fitting of Aids and Appliances (ADIP) provides 100% subsidized, state-of-the-art assistive technology and durable mobility aids manufactured by ALIMCO to foster independent living and study.',
    howToApplySteps: [
      'Apply online via the DEPwD portal or attend a local ALIMCO assessment camp organized in your district.',
      'Submit UDID card, income proof, and biometric Aadhaar validation.',
      'Qualified rehabilitation officers conduct clinical fitting and ergonomics measurement.',
      'Collect your custom assistive device, warranty certificate, and free maintenance support kit.',
    ],
  },
  {
    id: 'goi-post-matric-scholarship',
    title: 'National Scholarship for Students with Disabilities (Pre & Post-Matric)',
    department: 'Department of Empowerment of Persons with Disabilities',
    ministry: 'Ministry of Social Justice and Empowerment, Govt of India',
    category: 'scholarships',
    badge: 'National Direct Benefit Transfer (DBT)',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/80 dark:text-blue-300 dark:border-blue-700',
    subsidyAmount: 'Up to ₹12,000 / Yr + Full Tuition',
    subsidyNote: 'Plus Special Disability Allowance of ₹4,000/Yr',
    heroImage: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=800&q=80',
    officialPortal: 'https://scholarships.gov.in',
    portalLabel: 'Apply on National Scholarship Portal',
    eligibility: [
      'Studying in Class IX to XII, ITI, Diploma, Undergraduate, or Postgraduate degree in a recognized institute',
      'Holding benchmark disability ≥ 40% with valid UDID / Disability certificate',
      'Parental annual income from all sources not exceeding ₹2,50,000',
    ],
    disabilityTypes: ['All 21 Disabilities recognized under RPwD Act 2016'],
    keyBenefits: [
      'Maintenance allowance: ₹8,000/yr (Day Scholar) to ₹12,000/yr (Hosteller) paid directly via Aadhaar DBT',
      '100% full reimbursement of non-refundable tuition fees and registration charges',
      'Special disability allowance of ₹2,000 to ₹4,000/yr for books, assistive supplies, and reader assistance',
      'Free reimbursement of escort/transport allowance for students with severe physical impairments',
    ],
    documentsRequired: [
      'Active bank account linked with Aadhaar number',
      'UDID Card / Valid Disability Certificate',
      'Income Certificate for current financial year',
      'Fee receipt and bonafide student verification certificate from school/college',
    ],
    deadlineOrFrequency: 'Annual intake on National Scholarship Portal (NSP) open July to December each academic year',
    helpline: 'NSP Helpdesk: 0120-6619540 / DEPwD: 011-24369054',
    summary:
      'Empowering Divyang youth to pursue higher secondary, college, and vocational education without financial hurdles. Covered under the Central Sector umbrella scheme with direct bank transfers into students’ accounts.',
    howToApplySteps: [
      'Register an applicant profile on the National Scholarship Portal (scholarships.gov.in).',
      'Select Department of Empowerment of Persons with Disabilities (DEPwD) schemes.',
      'Upload verified bonafide student certificate and UDID details.',
      'College nodal officer verifies the application online, and the scholarship is disbursed directly to your bank account.',
    ],
  },
  {
    id: 'goi-national-fellowship',
    title: 'National Fellowship for Persons with Disabilities (NFPwD for M.Phil / Ph.D.)',
    department: 'University Grants Commission (UGC) & DEPwD',
    ministry: 'Ministry of Education & Social Justice, Govt of India',
    category: 'scholarships',
    badge: 'UGC Research Fellowship',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-700',
    subsidyAmount: '₹31,000 – ₹35,000 / Month',
    subsidyNote: '+ ₹2,000/mo Escort Allowance + ₹20,500/yr Grant',
    heroImage: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
    officialPortal: 'https://www.ugc.ac.in',
    portalLabel: 'Visit UGC NFPwD Portal',
    eligibility: [
      'Enrolled or registered for full-time M.Phil or Ph.D. degree in Indian universities or research institutions',
      'Minimum 50% marks at Postgraduate level with ≥ 40% benchmark disability',
      'Selection based on academic merit and UGC-NET / CSIR-NET qualification percentiles',
    ],
    disabilityTypes: ['All RPwD Act 2016 categories'],
    keyBenefits: [
      'Junior Research Fellow (JRF): ₹31,000 per month for the initial 2 years',
      'Senior Research Fellow (SRF): ₹35,000 per month for the subsequent 3 years',
      'Escort / Reader allowance: ₹2,000 per month for visually impaired and physically challenged fellows',
      'Contingency grant: ₹10,000 to ₹20,500 per annum for research materials, surveys, and conferences',
      'House Rent Allowance (HRA) as per Central Government rates if university hostel is not availed',
    ],
    documentsRequired: [
      'Postgraduate Degree Certificate with marks sheet',
      'M.Phil / Ph.D. Admission / Registration letter from Registrar',
      'UDID Disability Certificate',
      'Proposed research synopsis signed by research supervisor',
    ],
    deadlineOrFrequency: 'Bi-annual notification by UGC; 200 dedicated research slots per year',
    helpline: 'UGC Fellowship Helpline: 011-23604446 / 011-23604200',
    summary:
      'Premier higher-education fellowship enabling scholars with disabilities to conduct breakthrough scientific, humanities, and technology research with full living and research allowances for up to 5 full years.',
    howToApplySteps: [
      'Enroll in a recognized Ph.D. or M.Phil program.',
      'Submit application on the official UGC / NTA fellowship portal when NFPwD notification opens.',
      'Attach thesis synopsis and verified disability credentials.',
      'Receive monthly DBT fellowship payments tracked through the Canara Bank Scholarship portal.',
    ],
  },
  {
    id: 'goi-ndfdc-concessional-loans',
    title: 'NDFDC 4% Concessional Loans for Self-Employment & Education',
    department: 'National Divyangjan Finance and Development Corporation (NDFDC)',
    ministry: 'Ministry of Social Justice and Empowerment, Govt of India',
    category: 'loans',
    badge: '4% to 6% Subsidized Loan',
    badgeColor: 'bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950/80 dark:text-teal-300 dark:border-teal-700',
    subsidyAmount: 'Up to ₹50 Lakh Loan @ 4% P.A.',
    subsidyNote: '1% Additional Interest Rebate for Women',
    heroImage: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=80',
    officialPortal: 'https://www.nhfdc.nic.in',
    portalLabel: 'Visit NDFDC Official Portal',
    eligibility: [
      'Any Indian citizen with 40% or more disability aged between 18 and 55 years',
      'Family income criteria: Up to ₹3 Lakh/yr in rural areas and ₹5 Lakh/yr in urban areas for concessional slabs',
      'Relevant skill training or educational background in the chosen trade/business or professional study',
    ],
    disabilityTypes: ['All 21 recognized disabilities'],
    keyBenefits: [
      'Self-employment / Micro-enterprise loans up to ₹50 Lakh at ultra-low 4% to 6% interest rate',
      'Higher Education loans: Up to ₹20 Lakh for study in India and ₹40 Lakh for study abroad',
      '1% special interest rebate given to women entrepreneurs with disabilities',
      'Flexible repayment tenure: Up to 7 to 10 years including a 1-year moratorium period during startup phase',
      'Assistance for purchasing commercial accessible vehicles, IT kiosks, printing presses, and retail ventures',
    ],
    documentsRequired: [
      'Detailed Project Report (DPR) / Business Plan or College Admission offer letter',
      'UDID Card / Disability Certificate',
      'Proof of Residence, Aadhaar card, and PAN card',
      'Quotation for machinery / assistive equipment / college fee structure',
    ],
    deadlineOrFrequency: 'Sanctioned year-round through State Channelizing Agencies (SCAs) and Regional Rural Banks',
    helpline: 'NDFDC Head Office: 0129-2226910 / Toll-Free: 1800-11-4515',
    summary:
      'The premier apex financing institution under DEPwD providing low-interest micro-finance, business startup capital, and higher education loans so Divyangjan can become independent entrepreneurs and job creators.',
    howToApplySteps: [
      'Prepare your business project proposal or collect your university admission fee schedule.',
      'Submit the loan application to your State Channelizing Agency (SCA) or participating public sector bank.',
      'SCA conducts a friendly verification and forwards the file to NDFDC for interest subsidy clearance.',
      'Loan is disbursed directly to equipment suppliers or student institution account with low-EMI repayment.',
    ],
  },
  {
    id: 'goi-ncs-special-exchanges',
    title: 'National Career Service (NCS) & 21 Special Employment Exchanges',
    department: 'Ministry of Labour and Employment',
    ministry: 'Govt of India',
    category: 'jobs',
    badge: 'Pan-India Employment Matching',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-700',
    subsidyAmount: 'Free Job Matching & Placement',
    subsidyNote: '21 Dedicated State Exchanges & 50+ Career Hubs',
    heroImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
    officialPortal: 'https://www.ncs.gov.in',
    portalLabel: 'Register on NCS Divyangjan Hub',
    eligibility: [
      'Job seekers with any recognized disability aged 18 years and above',
      'Registration is open to all educational tiers from 10th pass to engineering, computer science, and MBA graduates',
      'Valid UDID registration number',
    ],
    disabilityTypes: ['Visual', 'Hearing & Speech', 'Orthopaedic / Locomotor', 'Intellectual & Neurodiversity'],
    keyBenefits: [
      'Direct interview drives with 1,500+ pre-vetted corporate, public sector, and banking employers',
      'Personalized career counseling and accessible psychometric skill assessments',
      'Dedicated Vocational Rehabilitation Centres (VRCs) offering free work-readiness bootcamps',
      'Priority consideration in apprentice openings under the National Apprenticeship Promotion Scheme (NAPS)',
      'Free SMS and email alerts whenever government departments post 4% reserved roster vacancies',
    ],
    documentsRequired: [
      'Aadhaar Card and UDID Registration details',
      'Educational certificates and technical trade diplomas',
      'Resume highlighting core skills and preferred workstation accommodations',
    ],
    deadlineOrFrequency: 'Continuous daily job matching with quarterly Mega Job Fairs in all state capitals',
    helpline: 'NCS National Toll-Free Helpline: 1514 (Available in 10 Indian languages)',
    summary:
      'The Ministry of Labour & Employment operates the National Career Service with 21 Special Employment Exchanges and 50+ Model Career Centres specifically tailored to connect disabled job seekers with inclusive opportunities.',
    howToApplySteps: [
      'Sign up on ncs.gov.in and check the "Differently Abled / PwD" profile checkbox.',
      'Upload your skills, education, and UDID number.',
      'Browse vacancies filtered by accessibility accommodations (e.g. wheelchair accessible, screen reader compliant).',
      'Receive direct interview calls and invitation passes to regional Divyangjan Job Melas.',
    ],
  },
  {
    id: 'goi-sipda-skill-development',
    title: 'SIPDA: Free Certified Vocational Training with Monthly Stipend',
    department: 'DEPwD (SIPDA Division)',
    ministry: 'Ministry of Social Justice and Empowerment, Govt of India',
    category: 'loans',
    badge: '100% Free Training + Stipend',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-700',
    subsidyAmount: '100% Free + ₹2,500 / Mo Stipend',
    subsidyNote: 'Free Boarding, Lodging & NSDC Certification',
    heroImage: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
    officialPortal: 'https://disabilityaffairs.gov.in',
    portalLabel: 'Visit DEPwD Training Portal',
    eligibility: [
      'Indian Divyang youth aged 15 to 45 years with ≥ 40% disability',
      'Minimum educational qualification from 8th grade pass to graduate depending on course skill level',
      'Aadhaar-seeded bank account for stipend deposits',
    ],
    disabilityTypes: ['All RPwD Act 2016 categories'],
    keyBenefits: [
      'Market-driven courses: Web Development, Data Entry, Digital Accessibility Auditing, Graphic Design, BPO',
      'National Skill Development Corporation (NSDC) and Sector Skill Council for PwD (SCPwD) certification',
      'Monthly training stipend of ₹1,000 to ₹2,500 credited directly to trainee bank account',
      '100% free accessible residential boarding, hostel meals, and transport reimbursement',
      'Guaranteed post-training placement tie-ups and wage employment fairs',
    ],
    documentsRequired: [
      'UDID Card / Disability Certificate',
      'School leaving / Highest educational certificate',
      'Aadhaar card copy and bank passbook',
    ],
    deadlineOrFrequency: 'Batches launch every quarter across National Institutes (NIEPVD, AYJNISHD, SVNIRTAR, NIEPID)',
    helpline: 'DEPwD Skill Cell: 011-24369055 / SCPwD Helpdesk: 011-42082000',
    summary:
      'Under the Scheme for Implementation of Persons with Disabilities Act (SIPDA), the Government conducts industry-aligned skill training programs via National Institutes with free lodging and monthly stipends.',
    howToApplySteps: [
      'Visit the nearest National Institute (e.g. NIEPVD Dehradun, AYJNISHD Mumbai, NIEPID Secunderabad).',
      'Select a vocational or modern computer trade aligned with your interest.',
      'Enroll with your UDID card; accommodation and training are provided completely free of charge.',
      'Graduate with an NSDC certificate and attend dedicated corporate placement interviews.',
    ],
  },
  {
    id: 'goi-udid-swavlamban',
    title: 'UDID Card: Swavlamban Single Digital Identity for Pan-India Benefits',
    department: 'DEPwD Swavlamban Division',
    ministry: 'Ministry of Social Justice and Empowerment, Govt of India',
    category: 'subsidies',
    badge: 'Essential Statutory Document',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/80 dark:text-rose-300 dark:border-rose-700',
    subsidyAmount: 'Up to 75% Rail Concession + Free Care',
    subsidyNote: 'Permanent Smartcard Valid Across All 28 States & UTs',
    heroImage: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=800&q=80',
    officialPortal: 'https://www.swavlambancard.gov.in',
    portalLabel: 'Apply for UDID on Swavlamban Portal',
    eligibility: [
      'Any individual in India diagnosed with one or more of the 21 specified disabilities under RPwD Act 2016',
      'No income bar or age limit; applies from infancy to senior citizens',
    ],
    disabilityTypes: ['All 21 disabilities specified in the Schedule of RPwD Act 2016'],
    keyBenefits: [
      'Single smartcard document recognized across all 28 states and 8 Union Territories — eliminates paper files',
      'Indian Railways concession up to 75% in AC and Sleeper coaches for beneficiary and one escort',
      'State road transport corporation (KSRTC, MSRTC, DTC, APSRTC, etc.) free or 50% subsidized travel pass',
      'Income Tax exemption under Section 80U (₹75,000 for 40%+ disability, ₹1,25,000 for severe 80%+ disability)',
      'Direct gateway to ADIP aids, National Scholarships, and all Central/State government quotas',
    ],
    documentsRequired: [
      'Proof of identity: Aadhaar card or Voter ID',
      'Proof of address: Ration card, electricity bill, or domicile certificate',
      'Recent color passport-sized photograph',
      'Existing medical reports or hospital discharge summaries (if any)',
    ],
    deadlineOrFrequency: 'Permanent digital card with online re-assessment or renewal tracking',
    helpline: 'Swavlamban Technical Helpdesk: 011-24365019 / Email: support.udid-msje@gov.in',
    summary:
      'The UDID project delivers a digitized, tamper-proof identification card with embedded QR code that transparently unlocks all federal and state welfare schemes without repetitive hospital medical boards.',
    howToApplySteps: [
      'Visit swavlambancard.gov.in and click "Apply for Disability Certificate & UDID Card".',
      'Upload personal details, address, photo, and medical records.',
      'Book an appointment at your district government hospital or medical board for clinical assessment.',
      'Medical Superintendent approves, and your digital UDID card is generated with a plastic card dispatched by India Post.',
    ],
  },
  {
    id: 'inclusive-corporate-drives',
    title: 'Inclusive Corporate Employment Drives (Tata, Infosys, Amazon, Lemon Tree)',
    department: 'Private Sector Affirmative Action & Diversity Networks',
    ministry: 'Supported by Ministry of Social Justice & Enable India',
    category: 'corporate',
    badge: 'Direct Equal-Pay Industry Careers',
    badgeColor: 'bg-violet-100 text-violet-800 border-violet-300 dark:bg-violet-950/80 dark:text-violet-300 dark:border-violet-700',
    subsidyAmount: 'Market Salaries (₹3.5L – ₹18L P.A.)',
    subsidyNote: 'Ergonomic Workstations • Screen Readers • Hybrid Work',
    heroImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    officialPortal: 'https://www.enableindia.org',
    portalLabel: 'Explore Enable India Careers',
    eligibility: [
      'Graduates, Diploma holders, or Skilled Matriculates with disability certificate or UDID card',
      'Foundational communication and job role skills (coding, data entry, customer service, operations)',
      'Open to freshers as well as experienced professionals seeking inclusive workplace environments',
    ],
    disabilityTypes: ['Blindness / Low Vision', 'Deaf / Hard of Hearing', 'Autism Spectrum & Neurodiversity', 'Locomotor'],
    keyBenefits: [
      'Equal pay compensation packages matching standard corporate industry tiers',
      '100% company-sponsored assistive setup: JAWS/NVDA licenses, Braille displays, ergonomic seating',
      'Full-time Indian Sign Language (ISL) interpreters for team standups, training, and company all-hands',
      'Sensory-friendly quiet zones and flexible neurodivergent-friendly hybrid working arrangements',
      'Dedicated Employee Resource Groups (ERGs) and buddy mentorship programs',
    ],
    documentsRequired: [
      'Professional Resume / CV',
      'UDID Card / Disability Certificate',
      'College Degree / Relevant course certifications',
      'Portfolio or GitHub / project link (for technical and creative roles)',
    ],
    deadlineOrFrequency: 'Ongoing recruitment across Bangalore, Hyderabad, Pune, Mumbai, Delhi-NCR, and Chennai',
    helpline: 'Enable India Helpline: 080-40964188 / TCS Affirmative Action Cell',
    summary:
      'India’s leading forward-thinking corporations actively recruit Divyang talent with accessible interviewing processes, barrier-free infrastructure, and equal career advancement pathways.',
    howToApplySteps: [
      'Register your profile on Enable India (enableindia.org) or corporate diversity portals (e.g. Amazon PwD Careers, TCS Diversity).',
      'Complete accessible skill assessments and participate in corporate readiness simulations.',
      'Attend virtual or in-person inclusive interviews with sign language or accessibility accommodations.',
      'Receive official job offer with custom ergonomic and assistive technology pre-installed on day one.',
    ],
  },
];

export default function OpportunitiesPage() {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDisability, setSelectedDisability] = useState<string>('all');
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('beyond_limits_saved_opps');
      return saved ? JSON.parse(saved) : ['goi-adip-scheme', 'goi-upsc-ssc-quota'];
    } catch {
      return ['goi-adip-scheme', 'goi-upsc-ssc-quota'];
    }
  });

  // Modal detail view for "How to Apply"
  const [activeModalOpp, setActiveModalOpp] = useState<Opportunity | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Listen to voice navigation category filters
  useEffect(() => {
    const handleVoiceFilter = (e: any) => {
      if (e.detail?.category) {
        setActiveCategory(e.detail.category);
      }
    };
    window.addEventListener('bl-voice-filter-opportunity', handleVoiceFilter);
    return () => window.removeEventListener('bl-voice-filter-opportunity', handleVoiceFilter);
  }, []);

  // Toggle bookmark
  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('beyond_limits_saved_opps', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Speak aloud overview for blind students
  const speakOverview = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Copy official portal link
  const handleShare = (opp: Opportunity) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${opp.title}: ${opp.officialPortal}`);
      setCopiedId(opp.id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  const [remoteSchemes, setRemoteSchemes] = useState<Opportunity[]>(() => getCustomSchemes());

  useEffect(() => {
    api
      .getSchemes()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setRemoteSchemes(data);
        }
      })
      .catch(() => {});
  }, []);

  const allOpportunities = useMemo(() => {
    const seen = new Set(remoteSchemes.map((s) => s.id));
    const localOnly = getCustomSchemes().filter((s) => !seen.has(s.id));
    return [...remoteSchemes, ...localOnly, ...REAL_GOI_OPPORTUNITIES];
  }, [remoteSchemes]);

  // Filtered list
  const filteredOpportunities = useMemo(() => {
    return allOpportunities.filter((opp) => {
      // Category match
      if (activeCategory !== 'all' && opp.category !== activeCategory) {
        return false;
      }
      // Disability type match
      if (selectedDisability !== 'all') {
        const matchesType = opp.disabilityTypes.some((t) =>
          t.toLowerCase().includes(selectedDisability.toLowerCase())
        );
        if (!matchesType && !opp.disabilityTypes.some((t) => t.toLowerCase().includes('all'))) {
          return false;
        }
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const inTitle = opp.title.toLowerCase().includes(q);
        const inDept = opp.department.toLowerCase().includes(q);
        const inMin = opp.ministry.toLowerCase().includes(q);
        const inSummary = opp.summary.toLowerCase().includes(q);
        const inBenefits = opp.keyBenefits.some((b) => b.toLowerCase().includes(q));
        const inAmount = opp.subsidyAmount.toLowerCase().includes(q);
        if (!inTitle && !inDept && !inMin && !inSummary && !inBenefits && !inAmount) {
          return false;
        }
      }
      return true;
    });
  }, [allOpportunities, activeCategory, searchQuery, selectedDisability]);

  const categoryCounts = useMemo(() => {
    return {
      all: allOpportunities.length,
      jobs: allOpportunities.filter((o) => o.category === 'jobs').length,
      subsidies: allOpportunities.filter((o) => o.category === 'subsidies').length,
      scholarships: allOpportunities.filter((o) => o.category === 'scholarships').length,
      loans: allOpportunities.filter((o) => o.category === 'loans').length,
      corporate: allOpportunities.filter((o) => o.category === 'corporate').length,
    };
  }, [allOpportunities]);

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* ============================================================ */}
      {/* 1. HERO BANNER: REAL GOVT OF INDIA SCHEMES & JOBS            */}
      {/* ============================================================ */}
      <section
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white p-6 sm:p-8 lg:p-10 shadow-2xl border border-purple-500/25"
        aria-labelledby="opportunities-heading"
      >
        {/* Subtle decorative glowing mesh */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-16 w-80 h-80 rounded-full bg-purple-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-bold text-amber-300">
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              <span>Official Government of India (GoI) & RPwD Act 2016 Provisions</span>
            </div>

            <button
              onClick={() =>
                speakOverview(
                  'Welcome to Government Schemes and Job Opportunities for Divyangjan. Discover the mandatory 4% reservation in Central and PSU jobs, 100% free assistive equipment grants under the ADIP scheme, national scholarships, and 4% concessional micro-loans.'
                )
              }
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 text-white border border-white/20 text-xs font-semibold transition-all cursor-pointer"
              title="Listen to an audio overview of government schemes"
              aria-label="Listen to audio overview of opportunities"
            >
              <Volume2 className="w-4 h-4 text-amber-300 animate-pulse" />
              <span>🔊 Listen Aloud Overview</span>
            </button>
          </div>

          <div className="max-w-3xl space-y-3">
            <h1
              id="opportunities-heading"
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight"
            >
              Government of India Subsidies, Quotas & Employment Drives 🇮🇳
            </h1>
            <p className="text-purple-100 text-sm sm:text-base leading-relaxed font-normal">
              Statutory 4% central recruitment reservation under Section 34 of RPwD Act 2016, 100% free assistive technology grants (ADIP), national research fellowships, concessional 4% entrepreneurship loans (NDFDC), and affirmative corporate hiring.
            </p>
          </div>

          {/* Key Stat Cards Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3.5 border border-white/15">
              <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
                <Percent className="w-4 h-4" />
                <span>Govt & PSU Quota</span>
              </div>
              <p className="text-xl sm:text-2xl font-black text-white mt-1">4% Mandated</p>
              <p className="text-xs text-purple-200 mt-0.5">Section 34 RPwD Act + 10-Yr Age Waiver</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3.5 border border-white/15">
              <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                <Award className="w-4 h-4" />
                <span>ADIP Equipment</span>
              </div>
              <p className="text-xl sm:text-2xl font-black text-white mt-1">100% Free Grant</p>
              <p className="text-xs text-purple-200 mt-0.5">Laptops, Wheelchairs, Daisy Players</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3.5 border border-white/15">
              <div className="flex items-center gap-2 text-sky-300 text-xs font-bold uppercase tracking-wider">
                <GraduationCap className="w-4 h-4" />
                <span>NSP Fellowship</span>
              </div>
              <p className="text-xl sm:text-2xl font-black text-white mt-1">₹35,000 / mo</p>
              <p className="text-xs text-purple-200 mt-0.5">UGC & DEPwD Research Grants</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3.5 border border-white/15">
              <div className="flex items-center gap-2 text-violet-300 text-xs font-bold uppercase tracking-wider">
                <IndianRupee className="w-4 h-4" />
                <span>NDFDC Loan</span>
              </div>
              <p className="text-xl sm:text-2xl font-black text-white mt-1">Up to ₹50 Lakh</p>
              <p className="text-xs text-purple-200 mt-0.5">Subsidized at 4%–6% per annum</p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2. STATUTORY RIGHTS & CONCESSIONS ACCORDION/CARD             */}
      {/* ============================================================ */}
      <section className="bg-card border-2 border-purple-200 dark:border-purple-800/60 rounded-3xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 flex items-center justify-center flex-shrink-0 shadow-inner">
            <FileText className="w-6 h-6" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-text">
                Statutory Rights Under RPwD Act 2016 for All Divyang Applicants
              </h2>
              <span className="badge badge-purple text-xs font-bold px-3 py-1">
                Guaranteed by Indian Law
              </span>
            </div>
            <p className="text-text-light text-sm leading-relaxed">
              When applying for any Government examination (UPSC, SSC, Banking, Railways, State PSCs), you are entitled to the following legally mandated accommodations:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-surface border border-border space-y-1">
                <p className="font-bold text-xs text-purple-700 dark:text-purple-300">⏱️ Compensatory Time</p>
                <p className="text-xs text-text-light">
                  Minimum <strong>20 minutes per hour</strong> of examination extra time.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-surface border border-border space-y-1">
                <p className="font-bold text-xs text-purple-700 dark:text-purple-300">✍️ Choice of Scribe</p>
                <p className="text-xs text-text-light">
                  Right to bring your own qualified scribe or request one free of charge.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-surface border border-border space-y-1">
                <p className="font-bold text-xs text-purple-700 dark:text-purple-300">💰 Exam Fee Exemption</p>
                <p className="text-xs text-text-light">
                  <strong>100% exemption</strong> from all examination and registration fees.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-surface border border-border space-y-1">
                <p className="font-bold text-xs text-purple-700 dark:text-purple-300">🚆 Railway Concession</p>
                <p className="text-xs text-text-light">
                  Up to <strong>75% fare discount</strong> in AC & Sleeper classes for applicant and escort.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. SEARCH & DYNAMIC FILTER BAR (AMAZON STYLE)                */}
      {/* ============================================================ */}
      <section className="space-y-4">
        {/* Search bar with guaranteed non-colliding padding */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="relative flex-1">
            <label htmlFor="search-opps" className="sr-only">
              Search government schemes, jobs, or subsidies
            </label>
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-purple-600 dark:text-purple-400">
              <Search className="w-5 h-5" aria-hidden="true" />
            </div>
            <input
              id="search-opps"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by scheme name, subsidy, ministry, or keyword (e.g. 'ADIP', 'UPSC', 'Loan', 'Tricycle')..."
              className="w-full text-sm rounded-2xl border-2 border-purple-200 dark:border-purple-800 bg-card text-text placeholder:text-text-muted transition-all focus:outline-hidden focus:border-purple-600 focus:ring-4 focus:ring-purple-500/20 shadow-xs h-12"
              style={{ paddingLeft: '3.25rem', paddingRight: searchQuery ? '3rem' : '1.25rem' }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-text-muted hover:text-text transition-colors"
                title="Clear search query"
                aria-label="Clear search"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Disability category select dropdown */}
          <div className="w-full sm:w-64">
            <label htmlFor="filter-disability" className="sr-only">
              Filter by disability type
            </label>
            <select
              id="filter-disability"
              value={selectedDisability}
              onChange={(e) => setSelectedDisability(e.target.value)}
              className="w-full h-12 rounded-2xl border-2 border-purple-200 dark:border-purple-800 bg-card text-text text-sm px-4 focus:outline-hidden focus:border-purple-600 focus:ring-4 focus:ring-purple-500/20 shadow-xs font-semibold cursor-pointer"
            >
              <option value="all">♿ All Disability Categories</option>
              <option value="Blindness">👁️ Blindness & Low Vision</option>
              <option value="Hearing">🦻 Deaf & Hard of Hearing</option>
              <option value="Locomotor">🦽 Locomotor / Physical</option>
              <option value="Autism">🧠 Autism, ADHD & LD</option>
              <option value="Intellectual">🧩 Intellectual & Multiple</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills (Amazon style tabs) */}
        <div
          role="tablist"
          aria-label="Filter opportunities by category"
          className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none"
        >
          {[
            { id: 'all', label: '🌟 All Opportunities', count: categoryCounts.all },
            { id: 'jobs', label: '🏛️ Govt & PSU Jobs (4% Quota)', count: categoryCounts.jobs },
            { id: 'subsidies', label: '🦽 Assistive Grants & UDID', count: categoryCounts.subsidies },
            { id: 'scholarships', label: '🎓 Scholarships & Fellowships', count: categoryCounts.scholarships },
            { id: 'loans', label: '💼 Concessional Loans & Skills', count: categoryCounts.loans },
            { id: 'corporate', label: '🏢 Inclusive Corporate Drives', count: categoryCounts.corporate },
          ].map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex-shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all shadow-xs cursor-pointer ${
                  isActive
                    ? 'bg-purple-700 text-white shadow-purple-500/30 ring-2 ring-purple-600'
                    : 'bg-card text-text-light hover:text-text hover:bg-surface border border-border'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-extrabold ${
                    isActive ? 'bg-white/25 text-white' : 'bg-surface text-text-muted border border-border'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 4. RESULTS SHOWCASE (AMAZON-STYLE DETAILED CARDS)             */}
      {/* ============================================================ */}
      <section aria-label="Available Government Schemes and Jobs list">
        {filteredOpportunities.length === 0 ? (
          <div className="card text-center py-16 px-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300 mx-auto flex items-center justify-center">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-text">No Matching Schemes or Jobs Found</h3>
            <p className="text-text-light text-sm max-w-md mx-auto">
              We couldn't find any opportunities matching &ldquo;{searchQuery}&rdquo;. Try clearing filters or searching for general terms like &ldquo;loan&rdquo;, &ldquo;scholarship&rdquo;, or &ldquo;quota&rdquo;.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
                setSelectedDisability('all');
              }}
              className="btn btn-primary text-sm px-6 py-2.5 rounded-xl"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {filteredOpportunities.map((opp) => {
              const isSaved = savedIds.includes(opp.id);
              const isCopied = copiedId === opp.id;

              return (
                <article
                  key={opp.id}
                  className="card group overflow-hidden border-2 border-border hover:border-purple-500 dark:hover:border-purple-400 bg-card rounded-3xl transition-all duration-300 shadow-md hover:shadow-2xl flex flex-col justify-between"
                  aria-labelledby={`opp-title-${opp.id}`}
                >
                  <div>
                    {/* Hero Image Showcase (Amazon Style Visual Header) */}
                    <div className="relative h-52 sm:h-60 w-full overflow-hidden bg-slate-900">
                      <img
                        src={opp.heroImage}
                        alt={opp.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

                      {/* Top Action Pills over image */}
                      <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider shadow-md backdrop-blur-md border ${opp.badgeColor}`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{opp.badge}</span>
                        </span>

                        <div className="flex items-center gap-2">
                          {/* Share button */}
                          <button
                            onClick={() => handleShare(opp)}
                            className="w-9 h-9 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md flex items-center justify-center transition-all cursor-pointer border border-white/20"
                            title="Copy link to clipboard"
                            aria-label={`Share ${opp.title}`}
                          >
                            {isCopied ? (
                              <Check className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <Share2 className="w-4 h-4" />
                            )}
                          </button>

                          {/* Bookmark button */}
                          <button
                            onClick={() => toggleSave(opp.id)}
                            className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition-all cursor-pointer border border-white/20 ${
                              isSaved
                                ? 'bg-amber-400 text-slate-900 shadow-lg'
                                : 'bg-black/60 hover:bg-black/90 text-white'
                            }`}
                            title={isSaved ? 'Remove from saved' : 'Save opportunity'}
                            aria-label={isSaved ? 'Remove from saved' : 'Save opportunity'}
                          >
                            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>

                      {/* Price / Subsidy Callout (Big Amazon Price Box) */}
                      <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
                        <div>
                          <p className="text-xs uppercase tracking-wider font-bold text-amber-300 drop-shadow-sm">
                            Official Benefit / Subsidy Value
                          </p>
                          <p className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-md">
                            {opp.subsidyAmount}
                          </p>
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-white/20 backdrop-blur-md text-white border border-white/25">
                          {opp.subsidyNote}
                        </span>
                      </div>
                    </div>

                    {/* Card Content Body */}
                    <div className="p-5 sm:p-6 space-y-4">
                      {/* Department and Ministry */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-purple-700 dark:text-purple-300">
                          <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">{opp.department}</span>
                        </div>
                        <h3
                          id={`opp-title-${opp.id}`}
                          className="text-lg sm:text-xl font-extrabold text-text leading-snug group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors"
                        >
                          {opp.title}
                        </h3>
                        <p className="text-xs text-text-muted">{opp.ministry}</p>
                      </div>

                      {/* Summary */}
                      <p className="text-text-light text-sm leading-relaxed line-clamp-3">
                        {opp.summary}
                      </p>

                      {/* Disability Eligibility Tags */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-xs font-bold text-text-muted mr-1">Eligibility:</span>
                        {opp.disabilityTypes.map((type) => (
                          <span
                            key={type}
                            className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-surface border border-border text-text-light"
                          >
                            {type}
                          </span>
                        ))}
                      </div>

                      {/* Key Highlights Bullet points (Amazon Feature bullets) */}
                      <div className="bg-surface rounded-2xl p-4 border border-border space-y-2">
                        <p className="text-xs font-bold text-text uppercase tracking-wider">
                          Key Statutory Entitlements & Features:
                        </p>
                        <ul className="space-y-1.5 text-xs text-text-light">
                          {opp.keyBenefits.slice(0, 3).map((benefit, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom Actions */}
                  <div className="p-5 sm:p-6 pt-0 border-t border-border mt-2 space-y-3">
                    <div className="flex items-center justify-between text-xs text-text-muted">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{opp.deadlineOrFrequency}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" />
                        <span>Toll-Free Helpline</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setActiveModalOpp(opp)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-purple-300 dark:border-purple-700 hover:bg-purple-50 dark:hover:bg-purple-950/60 font-bold text-xs sm:text-sm text-purple-700 dark:text-purple-300 transition-all cursor-pointer"
                        title="View documents required and step-by-step application instructions"
                      >
                        <Info className="w-4 h-4" />
                        <span>How to Apply</span>
                      </button>

                      <a
                        href={opp.officialPortal}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 active:scale-95 text-white font-bold text-xs sm:text-sm transition-all shadow-md hover:shadow-purple-500/30 cursor-pointer"
                        title={`Open official portal: ${opp.officialPortal}`}
                      >
                        <span>Official Portal</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ============================================================ */}
      {/* 5. STEP-BY-STEP APPLICATION MODAL                            */}
      {/* ============================================================ */}
      {activeModalOpp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fade-in"
          onClick={() => setActiveModalOpp(null)}
        >
          <div
            className="bg-card text-text rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border-2 border-purple-400/40 p-6 sm:p-8 space-y-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setActiveModalOpp(null)}
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-surface hover:bg-surface-hover flex items-center justify-center text-text transition-colors border border-border cursor-pointer"
              title="Close modal"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="space-y-2 pr-10">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${activeModalOpp.badgeColor}`}
              >
                {activeModalOpp.badge}
              </span>
              <h3 id="modal-title" className="text-xl sm:text-2xl font-black text-text leading-snug">
                {activeModalOpp.title}
              </h3>
              <p className="text-xs font-semibold text-purple-700 dark:text-purple-300">
                {activeModalOpp.department} • {activeModalOpp.ministry}
              </p>
            </div>

            {/* Benefit Banner */}
            <div className="p-4 rounded-2xl bg-purple-900 text-white flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-amber-300 font-bold uppercase">Entitlement / Subsidy</p>
                <p className="text-xl font-black">{activeModalOpp.subsidyAmount}</p>
                <p className="text-xs text-purple-200 mt-0.5">{activeModalOpp.subsidyNote}</p>
              </div>
              <button
                onClick={() =>
                  speakOverview(
                    `Application guidance for ${activeModalOpp.title}. Steps: ${activeModalOpp.howToApplySteps.join('. ')}`
                  )
                }
                className="px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                title="Read steps aloud"
              >
                <Volume2 className="w-4 h-4 text-amber-300" />
                <span>Listen Steps</span>
              </button>
            </div>

            {/* Step-by-Step Instructions */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-text uppercase tracking-wider flex items-center gap-2">
                <Compass className="w-4 h-4 text-purple-600" />
                <span>Step-by-Step Application Procedure:</span>
              </h4>
              <ol className="space-y-3">
                {activeModalOpp.howToApplySteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-text-light">
                    <span className="w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5 border border-purple-300 dark:border-purple-700">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Documents Required */}
            <div className="space-y-3 bg-surface p-4 rounded-2xl border border-border">
              <h4 className="text-sm font-bold text-text uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span>Mandatory Documents Required:</span>
              </h4>
              <ul className="space-y-2 text-xs text-text-light">
                {activeModalOpp.documentsRequired.map((doc, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Helpline and Direct Link */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-border">
              <div className="text-xs text-text-muted">
                <span className="font-bold text-text block">Official Helpline:</span>
                <span>{activeModalOpp.helpline}</span>
              </div>
              <a
                href={activeModalOpp.officialPortal}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-sm transition-all shadow-md cursor-pointer"
              >
                <span>{activeModalOpp.portalLabel}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
