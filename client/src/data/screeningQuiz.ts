import type { Lang } from '../context/AppContext';

export type Phq9Severity = 'minimal' | 'mild' | 'moderate' | 'moderately_severe' | 'severe';

export interface ScreeningOption {
  value: string;
  score?: number;
  en: string;
  bn: string;
  exclusive?: boolean;
}

export interface UnifiedScreeningQuestion {
  index: number; // 0..29 (Question 1..30)
  id: string; // q1..q30
  num: string; // Q1..Q30
  section: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
  type: 'phq9' | 'single' | 'multi';
  en: string;
  bn: string;
  noteEn?: string;
  noteBn?: string;
  options: ScreeningOption[];
  isSafetyQuestion?: boolean;
  isFurtherAssessmentQuestion?: boolean;
  conditional?: 'medication_details' | 'medical_specify' | 'additional_notes';
}

export interface MedicationDetails {
  name: string;
  dosage: string;
  reason: string;
  startedWhen: string;
}

export interface ScreeningSectionsData {
  q10?: string;
  q11?: string;
  q12?: string;
  q13?: string;
  q14?: string;
  q15?: string;
  q16?: string[];
  q17?: string;
  q18?: string;
  q19?: string;
  q20?: string;
  q21?: string[];
  q21Details?: MedicationDetails;
  q22?: string;
  q23?: string;
  q24?: string;
  q24Specify?: string;
  q25?: string[];
  q26?: string;
  q27?: string;
  q27Details?: string;
  q28?: string;
  q29?: string;
  q30?: string;
}

export const PHQ9_OPTIONS = [
  {
    value: 0,
    labelEn: 'Not at all (0)',
    labelBn: 'একেবারেই না (0)',
    en: 'Not at all',
    bn: 'একেবারেই না',
    meaningEn: 'You did not experience this problem.',
    meaningBn: 'আপনি এই সমস্যাটি অনুভব করেননি।',
  },
  {
    value: 1,
    labelEn: 'Several days (1)',
    labelBn: 'কয়েক দিন (1)',
    en: 'Several days',
    bn: 'কয়েক দিন',
    meaningEn: 'You experienced it on a few days.',
    meaningBn: 'আপনি কয়েক দিন এটি অনুভব করেছেন।',
  },
  {
    value: 2,
    labelEn: 'More than half the days (2)',
    labelBn: 'অর্ধেকের বেশি দিন (2)',
    en: 'More than half the days',
    bn: 'অর্ধেকের বেশি দিন',
    meaningEn: 'You experienced it on more than half of the days.',
    meaningBn: 'দুই সপ্তাহের অর্ধেকের বেশি দিন এটি অনুভব করেছেন।',
  },
  {
    value: 3,
    labelEn: 'Nearly every day (3)',
    labelBn: 'প্রায় প্রতিদিন (3)',
    en: 'Nearly every day',
    bn: 'প্রায় প্রতিদিন',
    meaningEn: 'You experienced it almost every day.',
    meaningBn: 'আপনি প্রায় প্রতিদিন এটি অনুভব করেছেন।',
  },
];

const PHQ9_OPTION_ITEMS: ScreeningOption[] = PHQ9_OPTIONS.map((o) => ({
  value: String(o.value),
  score: o.value,
  en: o.labelEn,
  bn: o.labelBn,
}));

export const SCREENING_SECTIONS_META: Record<
  'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G',
  {
    id: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
    shortEn: string;
    shortBn: string;
    titleEn: string;
    titleBn: string;
    instructionsEn?: string;
    instructionsBn?: string;
  }
> = {
  A: {
    id: 'A',
    shortEn: 'Section A: Depression Screening',
    shortBn: 'বিভাগ ক: বিষণ্ণতা যাচাইকরণ',
    titleEn: 'SECTION A: DEPRESSION SCREENING (PHQ-9)',
    titleBn: 'বিভাগ ক: বিষণ্ণতা যাচাইকরণ (PHQ-9)',
    instructionsEn: 'Instructions: Over the last 2 weeks, how often have you been bothered by any of the following problems?',
    instructionsBn: 'নির্দেশনা: গত ২ সপ্তাহে নিচের সমস্যাগুলোর যেকোনোটি আপনাকে কত ঘন ঘন কষ্ট দিয়েছে?',
  },
  B: {
    id: 'B',
    shortEn: 'Section B: Functional Difficulty',
    shortBn: 'বিভাগ খ: দৈনন্দিন কাজের অসুবিধা',
    titleEn: 'SECTION B: FUNCTIONAL DIFFICULTY',
    titleBn: 'বিভাগ খ: দৈনন্দিন কাজের অসুবিধা',
  },
  C: {
    id: 'C',
    shortEn: 'Section C: Previous Mental Health History',
    shortBn: 'বিভাগ গ: পূর্ববর্তী মানসিক স্বাস্থ্যের ইতিহাস',
    titleEn: 'SECTION C: PREVIOUS MENTAL HEALTH HISTORY',
    titleBn: 'বিভাগ গ: পূর্ববর্তী মানসিক স্বাস্থ্যের ইতিহাস',
  },
  D: {
    id: 'D',
    shortEn: 'Section D: Substance-Use History',
    shortBn: 'বিভাগ ঘ: পদার্থ ব্যবহারের ইতিহাস',
    titleEn: 'SECTION D: SUBSTANCE-USE HISTORY',
    titleBn: 'বিভাগ ঘ: পদার্থ ব্যবহারের ইতিহাস',
  },
  E: {
    id: 'E',
    shortEn: 'Section E: Medication and Medical History',
    shortBn: 'বিভাগ ঙ: ওষুধ ও চিকিৎসার ইতিহাস',
    titleEn: 'SECTION E: MEDICATION AND MEDICAL HISTORY',
    titleBn: 'বিভাগ ঙ: ওষুধ ও চিকিৎসার ইতিহাস',
  },
  F: {
    id: 'F',
    shortEn: 'Section F: Environmental and Psychosocial Factors',
    shortBn: 'বিভাগ চ: পারিবারিক ও সামাজিক পরিস্থিতি',
    titleEn: 'SECTION F: ENVIRONMENTAL AND PSYCHOSOCIAL FACTORS',
    titleBn: 'বিভাগ চ: পারিবারিক ও সামাজিক পরিস্থিতি',
  },
  G: {
    id: 'G',
    shortEn: 'Section G: Additional Postpartum Information',
    shortBn: 'বিভাগ ছ: প্রসবোত্তর অতিরিক্ত তথ্য',
    titleEn: 'SECTION G: ADDITIONAL POSTPARTUM INFORMATION',
    titleBn: 'বিভাগ ছ: প্রসবোত্তর অতিরিক্ত তথ্য',
  },
};

/**
 * ALL 30 QUESTIONS — VERBATIM WORDING, PUNCTUATION, NUMBERING, AND ANSWER OPTIONS
 * per MATRI-JOTNO Complete Maternal Mental Health Screening Specification (Sections A–G).
 */
export const ALL_SCREENING_QUESTIONS: UnifiedScreeningQuestion[] = [
  // SECTION A: DEPRESSION SCREENING (PHQ-9) — Q1 to Q9
  {
    index: 0,
    id: 'q1',
    num: 'Q1',
    section: 'A',
    type: 'phq9',
    en: 'Little interest or pleasure in doing things.',
    bn: 'কাজকর্মে আগ্রহ বা আনন্দ কম অনুভব করা।',
    options: PHQ9_OPTION_ITEMS,
  },
  {
    index: 1,
    id: 'q2',
    num: 'Q2',
    section: 'A',
    type: 'phq9',
    en: 'Feeling down, depressed, or hopeless.',
    bn: 'মন খারাপ, বিষণ্ণ বা হতাশ বোধ করা।',
    options: PHQ9_OPTION_ITEMS,
  },
  {
    index: 2,
    id: 'q3',
    num: 'Q3',
    section: 'A',
    type: 'phq9',
    en: 'Trouble falling or staying asleep, or sleeping too much.',
    bn: 'ঘুম আসতে বা ঘুম ধরে রাখতে সমস্যা হওয়া, অথবা অতিরিক্ত ঘুমানো।',
    options: PHQ9_OPTION_ITEMS,
  },
  {
    index: 3,
    id: 'q4',
    num: 'Q4',
    section: 'A',
    type: 'phq9',
    en: 'Feeling tired or having little energy.',
    bn: 'ক্লান্ত বোধ করা বা শরীরে শক্তি কম থাকা।',
    options: PHQ9_OPTION_ITEMS,
  },
  {
    index: 4,
    id: 'q5',
    num: 'Q5',
    section: 'A',
    type: 'phq9',
    en: 'Poor appetite or overeating.',
    bn: 'খাবারে অরুচি হওয়া অথবা অতিরিক্ত খাওয়া।',
    options: PHQ9_OPTION_ITEMS,
  },
  {
    index: 5,
    id: 'q6',
    num: 'Q6',
    section: 'A',
    type: 'phq9',
    en: 'Feeling bad about yourself – or that you are a failure or have let yourself or your family down.',
    bn: 'নিজের প্রতি খারাপ লাগা — অথবা মনে হওয়া যে আপনি ব্যর্থ হয়েছেন বা নিজেকে কিংবা পরিবারকে হতাশ করেছেন।',
    options: PHQ9_OPTION_ITEMS,
  },
  {
    index: 6,
    id: 'q7',
    num: 'Q7',
    section: 'A',
    type: 'phq9',
    en: 'Trouble concentrating on things, such as reading the newspaper or watching television.',
    bn: 'কোনো কিছুতে মনোযোগ দিতে সমস্যা হওয়া, যেমন সংবাদপত্র পড়া বা টেলিভিশন দেখা।',
    options: PHQ9_OPTION_ITEMS,
  },
  {
    index: 7,
    id: 'q8',
    num: 'Q8',
    section: 'A',
    type: 'phq9',
    en: 'Moving or speaking so slowly that other people could have noticed? Or the opposite – being so fidgety or restless that you have been moving around a lot more than usual.',
    bn: 'এত ধীরে কথা বলা বা নড়াচড়া করা যে অন্যরা তা লক্ষ্য করেছে? অথবা এর উল্টো — এতটাই অস্থির বা ছটফটে হওয়া যে স্বাভাবিকের চেয়ে অনেক বেশি নড়াচড়া করেছেন।',
    options: PHQ9_OPTION_ITEMS,
  },
  {
    index: 8,
    id: 'q9',
    num: 'Q9',
    section: 'A',
    type: 'phq9',
    en: 'Thoughts that you would be better off dead or of hurting yourself in some way.',
    bn: 'এমন চিন্তা আসা যে বেঁচে না থাকলেই ভালো হতো অথবা কোনোভাবে নিজের ক্ষতি করার চিন্তা।',
    options: PHQ9_OPTION_ITEMS,
    isSafetyQuestion: true,
  },

  // SECTION B: FUNCTIONAL DIFFICULTY — Q10
  {
    index: 9,
    id: 'q10',
    num: 'Q10',
    section: 'B',
    type: 'single',
    en: 'If you checked off any problems, how difficult have these problems made it for you to do your work, take care of things at home, or get along with other people?',
    bn: 'আপনি যদি কোনো সমস্যা চিহ্নিত করে থাকেন, তবে সেগুলোর কারণে আপনার কাজ করা, ঘরের দায়িত্ব পালন বা অন্যদের সাথে মিশতে কতটা অসুবিধা হয়েছে?',
    noteEn: 'This question is not included in the PHQ-9 score.',
    noteBn: 'এই প্রশ্নটি PHQ-9 স্কোরে অন্তর্ভুক্ত নয়।',
    options: [
      { value: 'Not difficult at all', en: 'Not difficult at all', bn: 'একেবারেই কঠিন নয়' },
      { value: 'Somewhat difficult', en: 'Somewhat difficult', bn: 'কিছুটা কঠিন' },
      { value: 'Very difficult', en: 'Very difficult', bn: 'অনেক কঠিন' },
      { value: 'Extremely difficult', en: 'Extremely difficult', bn: 'অত্যন্ত কঠিন' },
    ],
  },

  // SECTION C: PREVIOUS MENTAL HEALTH HISTORY — Q11 to Q15
  {
    index: 10,
    id: 'q11',
    num: 'Q11',
    section: 'C',
    type: 'single',
    en: 'Have you ever experienced depression or been diagnosed with a depressive disorder before?',
    bn: 'আপনি কি আগে কখনো বিষণ্ণতায় ভুগেছেন বা চিকিৎসকের মাধ্যমে বিষণ্ণতা রোগে আক্রান্ত হিসেবে শনাক্ত হয়েছেন?',
    options: [
      { value: 'No, never.', en: 'No, never.', bn: 'না, কখনো না।' },
      { value: 'Yes, I experienced depressive symptoms but was never diagnosed.', en: 'Yes, I experienced depressive symptoms but was never diagnosed.', bn: 'হ্যাঁ, বিষণ্ণতার লক্ষণ ছিল কিন্তু কখনো শনাক্ত হয়নি।' },
      { value: 'Yes, I was diagnosed by a healthcare professional.', en: 'Yes, I was diagnosed by a healthcare professional.', bn: 'হ্যাঁ, স্বাস্থ্য বিশেষজ্ঞ দ্বারা শনাক্ত হয়েছিল।' },
      { value: 'I am currently receiving treatment for depression.', en: 'I am currently receiving treatment for depression.', bn: 'আমি বর্তমানে বিষণ্ণতার চিকিৎসা নিচ্ছি।' },
      { value: 'I am not sure.', en: 'I am not sure.', bn: 'আমি নিশ্চিত নই।' },
    ],
  },
  {
    index: 11,
    id: 'q12',
    num: 'Q12',
    section: 'C',
    type: 'single',
    en: 'Have you ever received professional mental health treatment?',
    bn: 'আপনি কি কখনো পেশাদার মানসিক স্বাস্থ্য চিকিৎসা নিয়েছেন?',
    options: [
      { value: 'Yes, medication.', en: 'Yes, medication.', bn: 'হ্যাঁ, ওষুধ।' },
      { value: 'Yes, counselling or psychotherapy.', en: 'Yes, counselling or psychotherapy.', bn: 'হ্যাঁ, কাউন্সেলিং বা সাইকোথেরাপি।' },
      { value: 'Yes, both medication and counselling.', en: 'Yes, both medication and counselling.', bn: 'হ্যাঁ, ওষুধ ও কাউন্সেলিং উভয়ই।' },
      { value: 'No, I have never received treatment.', en: 'No, I have never received treatment.', bn: 'না, আমি কখনো চিকিৎসা নিইনি।' },
      { value: 'Prefer not to answer.', en: 'Prefer not to answer.', bn: 'উত্তর দিতে ইচ্ছুক নই।' },
    ],
  },
  {
    index: 12,
    id: 'q13',
    num: 'Q13',
    section: 'C',
    type: 'single',
    en: 'Have you experienced similar emotional or mental health difficulties during a previous pregnancy or after childbirth?',
    bn: 'আগের কোনো গর্ভাবস্থায় বা সন্তান জন্মের পর কি আপনার একই ধরনের মানসিক বা আবেগগত কষ্ট হয়েছিল?',
    options: [
      { value: 'Yes.', en: 'Yes.', bn: 'হ্যাঁ।' },
      { value: 'No.', en: 'No.', bn: 'না।' },
      { value: 'This is my first pregnancy.', en: 'This is my first pregnancy.', bn: 'এটি আমার প্রথম গর্ভাবস্থা।' },
      { value: 'Not applicable.', en: 'Not applicable.', bn: 'প্রযোজ্য নয়।' },
      { value: 'Not sure.', en: 'Not sure.', bn: 'নিশ্চিত নই।' },
    ],
  },
  {
    index: 13,
    id: 'q14',
    num: 'Q14',
    section: 'C',
    type: 'single',
    en: 'Have you ever been hospitalized for a mental health condition?',
    bn: 'কোনো মানসিক স্বাস্থ্য সমস্যার কারণে কি আপনাকে কখনো হাসপাতালে ভর্তি হতে হয়েছে?',
    options: [
      { value: 'Yes.', en: 'Yes.', bn: 'হ্যাঁ।' },
      { value: 'No.', en: 'No.', bn: 'না।' },
      { value: 'Prefer not to answer.', en: 'Prefer not to answer.', bn: 'উত্তর দিতে ইচ্ছুক নই।' },
    ],
  },
  {
    index: 14,
    id: 'q15',
    num: 'Q15',
    section: 'C',
    type: 'single',
    en: 'Have you ever experienced a period of unusually elevated or irritable mood, increased energy, or needing much less sleep than usual?',
    bn: 'আপনি কি কখনো এমন সময় পার করেছেন যখন মেজাজ অস্বাভাবিকভাবে উচ্ছ্বসিত বা খিটখিটে ছিল, শক্তি অনেক বেড়ে গিয়েছিল, বা স্বাভাবিকের চেয়ে অনেক কম ঘুমেও চলছিল?',
    noteEn: 'If yes, the healthcare professional should conduct further assessment.',
    noteBn: 'হ্যাঁ হলে, স্বাস্থ্য বিশেষজ্ঞের আরও বিশদ মূল্যায়ন করা উচিত।',
    isFurtherAssessmentQuestion: true,
    options: [
      { value: 'Yes.', en: 'Yes.', bn: 'হ্যাঁ।' },
      { value: 'No.', en: 'No.', bn: 'না।' },
      { value: 'Not sure.', en: 'Not sure.', bn: 'নিশ্চিত নই।' },
      { value: 'Prefer not to answer.', en: 'Prefer not to answer.', bn: 'উত্তর দিতে ইচ্ছুক নই।' },
    ],
  },

  // SECTION D: SUBSTANCE-USE HISTORY — Q16 to Q20
  {
    index: 15,
    id: 'q16',
    num: 'Q16',
    section: 'D',
    type: 'multi',
    en: 'Have you ever used any of the following substances?',
    bn: 'আপনি কি কখনো নিচের কোনো পদার্থ ব্যবহার করেছেন?',
    noteEn: 'Select all that apply.',
    noteBn: 'প্রযোজ্য সবগুলো নির্বাচন করুন।',
    options: [
      { value: 'Alcohol.', en: 'Alcohol.', bn: 'অ্যালকোহল।' },
      { value: 'Tobacco or nicotine.', en: 'Tobacco or nicotine.', bn: 'তামাক বা নিকোটিন।' },
      { value: 'Cannabis.', en: 'Cannabis.', bn: 'ক্যানাবিস।' },
      { value: 'Recreational drugs.', en: 'Recreational drugs.', bn: 'নেশাজাতীয় দ্রব্য।' },
      { value: 'Sleeping pills or sedatives without medical supervision.', en: 'Sleeping pills or sedatives without medical supervision.', bn: 'চিকিৎসকের পরামর্শ ছাড়া ঘুমের ওষুধ বা সিডেটিভ।' },
      { value: 'Prescription medication in a way other than prescribed.', en: 'Prescription medication in a way other than prescribed.', bn: 'নির্ধারিত নিয়মের বাইরে প্রেসক্রিপশনের ওষুধ।' },
      { value: 'Other substances.', en: 'Other substances.', bn: 'অন্যান্য পদার্থ।' },
      { value: 'None of the above.', en: 'None of the above.', bn: 'উপরের কোনোটিই নয়।', exclusive: true },
      { value: 'Prefer not to answer.', en: 'Prefer not to answer.', bn: 'উত্তর দিতে ইচ্ছুক নই।', exclusive: true },
    ],
  },
  {
    index: 16,
    id: 'q17',
    num: 'Q17',
    section: 'D',
    type: 'single',
    en: 'Are you currently using any of the substances mentioned above?',
    bn: 'আপনি কি বর্তমানে উপরের কোনো পদার্থ ব্যবহার করছেন?',
    options: [
      { value: 'Yes.', en: 'Yes.', bn: 'হ্যাঁ।' },
      { value: 'No.', en: 'No.', bn: 'না।' },
      { value: 'Not sure.', en: 'Not sure.', bn: 'নিশ্চিত নই।' },
      { value: 'Prefer not to answer.', en: 'Prefer not to answer.', bn: 'উত্তর দিতে ইচ্ছুক নই।' },
    ],
  },
  {
    index: 17,
    id: 'q18',
    num: 'Q18',
    section: 'D',
    type: 'single',
    en: 'How frequently do you currently use the substance, if applicable?',
    bn: 'প্রযোজ্য হলে, বর্তমানে কত ঘন ঘন এটি ব্যবহার করেন?',
    options: [
      { value: 'Occasionally.', en: 'Occasionally.', bn: 'মাঝে মাঝে।' },
      { value: 'Once or twice a week.', en: 'Once or twice a week.', bn: 'সপ্তাহে এক বা দুইবার।' },
      { value: 'Several days a week.', en: 'Several days a week.', bn: 'সপ্তাহে কয়েক দিন।' },
      { value: 'Daily.', en: 'Daily.', bn: 'প্রতিদিন।' },
      { value: 'Not currently using.', en: 'Not currently using.', bn: 'বর্তমানে ব্যবহার করছি না।' },
      { value: 'Prefer not to answer.', en: 'Prefer not to answer.', bn: 'উত্তর দিতে ইচ্ছুক নই।' },
    ],
  },
  {
    index: 18,
    id: 'q19',
    num: 'Q19',
    section: 'D',
    type: 'single',
    en: 'Have you ever experienced difficulty reducing or stopping substance use?',
    bn: 'আপনি কি কখনো এটির ব্যবহার কমাতে বা বন্ধ করতে অসুবিধার সম্মুখীন হয়েছেন?',
    options: [
      { value: 'Yes.', en: 'Yes.', bn: 'হ্যাঁ।' },
      { value: 'No.', en: 'No.', bn: 'না।' },
      { value: 'Not sure.', en: 'Not sure.', bn: 'নিশ্চিত নই।' },
      { value: 'Prefer not to answer.', en: 'Prefer not to answer.', bn: 'উত্তর দিতে ইচ্ছুক নই।' },
    ],
  },
  {
    index: 19,
    id: 'q20',
    num: 'Q20',
    section: 'D',
    type: 'single',
    en: 'Have you experienced any physical or emotional symptoms after reducing or stopping substance use?',
    bn: 'ব্যবহার কমানো বা বন্ধ করার পর কি আপনার কোনো শারীরিক বা মানসিক উপসর্গ দেখা দিয়েছিল?',
    options: [
      { value: 'Yes.', en: 'Yes.', bn: 'হ্যাঁ।' },
      { value: 'No.', en: 'No.', bn: 'না।' },
      { value: 'Not sure.', en: 'Not sure.', bn: 'নিশ্চিত নই।' },
      { value: 'Prefer not to answer.', en: 'Prefer not to answer.', bn: 'উত্তর দিতে ইচ্ছুক নই।' },
    ],
  },

  // SECTION E: MEDICATION AND MEDICAL HISTORY — Q21 to Q24
  {
    index: 20,
    id: 'q21',
    num: 'Q21',
    section: 'E',
    type: 'multi',
    en: 'Are you currently taking any medication, supplements or herbal products?',
    bn: 'আপনি কি বর্তমানে কোনো ওষুধ, সাপ্লিমেন্ট বা ভেষজ পণ্য গ্রহণ করছেন?',
    noteEn: 'If yes, provide the following information: Medication name, Dosage, Reason for taking it, When you started taking it.',
    noteBn: 'হ্যাঁ হলে নিচের তথ্যগুলো দিন: ওষুধের নাম, মাত্রা, গ্রহণের কারণ, কবে শুরু করেছেন।',
    conditional: 'medication_details',
    options: [
      { value: 'Yes, prescribed medication.', en: 'Yes, prescribed medication.', bn: 'হ্যাঁ, চিকিৎসকের পরামর্শকৃত ওষুধ।' },
      { value: 'Yes, non-prescription medication.', en: 'Yes, non-prescription medication.', bn: 'হ্যাঁ, প্রেসক্রিপশন ছাড়া ওষুধ।' },
      { value: 'Yes, herbal or traditional medication.', en: 'Yes, herbal or traditional medication.', bn: 'হ্যাঁ, ভেষজ বা ঐতিহ্যবাহী ওষুধ।' },
      { value: 'No.', en: 'No.', bn: 'না।', exclusive: true },
      { value: 'Not sure.', en: 'Not sure.', bn: 'নিশ্চিত নই।', exclusive: true },
    ],
  },
  {
    index: 21,
    id: 'q22',
    num: 'Q22',
    section: 'E',
    type: 'single',
    en: 'Have you recently started, stopped or changed the dosage of any medication?',
    bn: 'আপনি কি সম্প্রতি কোনো ওষুধ শুরু করেছেন, বন্ধ করেছেন বা মাত্রা পরিবর্তন করেছেন?',
    options: [
      { value: 'Yes, started a new medication.', en: 'Yes, started a new medication.', bn: 'হ্যাঁ, নতুন ওষুধ শুরু করেছি।' },
      { value: 'Yes, stopped a medication.', en: 'Yes, stopped a medication.', bn: 'হ্যাঁ, একটি ওষুধ বন্ধ করেছি।' },
      { value: 'Yes, changed the dosage.', en: 'Yes, changed the dosage.', bn: 'হ্যাঁ, মাত্রা পরিবর্তন করেছি।' },
      { value: 'No.', en: 'No.', bn: 'না।' },
      { value: 'Not sure.', en: 'Not sure.', bn: 'নিশ্চিত নই।' },
    ],
  },
  {
    index: 22,
    id: 'q23',
    num: 'Q23',
    section: 'E',
    type: 'single',
    en: 'Have you noticed any changes in your mood, sleep, energy or behaviour after starting, stopping or changing medication?',
    bn: 'ওষুধ শুরু, বন্ধ বা মাত্রা পরিবর্তনের পর কি আপনার মেজাজ, ঘুম, শক্তি বা আচরণে কোনো পরিবর্তন লক্ষ্য করেছেন?',
    options: [
      { value: 'Yes.', en: 'Yes.', bn: 'হ্যাঁ।' },
      { value: 'No.', en: 'No.', bn: 'না।' },
      { value: 'Not sure.', en: 'Not sure.', bn: 'নিশ্চিত নই।' },
    ],
  },
  {
    index: 23,
    id: 'q24',
    num: 'Q24',
    section: 'E',
    type: 'single',
    en: 'Do you currently have any medical conditions or significant health complications?',
    bn: 'আপনার কি বর্তমানে কোনো শারীরিক রোগ বা উল্লেখযোগ্য স্বাস্থ্য জটিলতা আছে?',
    conditional: 'medical_specify',
    options: [
      { value: 'Yes.', en: 'Yes.', bn: 'হ্যাঁ।' },
      { value: 'No.', en: 'No.', bn: 'না।' },
      { value: 'Not sure.', en: 'Not sure.', bn: 'নিশ্চিত নই।' },
    ],
  },

  // SECTION F: ENVIRONMENTAL AND PSYCHOSOCIAL FACTORS — Q25 to Q27
  {
    index: 24,
    id: 'q25',
    num: 'Q25',
    section: 'F',
    type: 'multi',
    en: 'Have you experienced any of the following circumstances that may be affecting your emotional well-being?',
    bn: 'নিচের কোন পরিস্থিতিগুলো আপনার মানসিক সুস্থতায় প্রভাব ফেলছে?',
    noteEn: 'Select all that apply.',
    noteBn: 'প্রযোজ্য সবগুলো নির্বাচন করুন।',
    options: [
      { value: 'Lack of emotional support from family.', en: 'Lack of emotional support from family.', bn: 'পরিবার থেকে মানসিক সহায়তার অভাব।' },
      { value: 'Relationship difficulties with spouse or partner.', en: 'Relationship difficulties with spouse or partner.', bn: 'স্বামী বা সঙ্গীর সাথে সম্পর্কের টানাপোড়েন।' },
      { value: 'Financial difficulties.', en: 'Financial difficulties.', bn: 'আর্থিক চাপ বা সংকট।' },
      { value: 'Family conflict.', en: 'Family conflict.', bn: 'পারিবারিক কলহ।' },
      { value: 'Domestic violence or feeling unsafe.', en: 'Domestic violence or feeling unsafe.', bn: 'পারিবারিক সহিংসতা বা অনিরাপদ বোধ করা।' },
      { value: 'Social isolation or loneliness.', en: 'Social isolation or loneliness.', bn: 'সামাজিক বিচ্ছিন্নতা বা একাকীত্ব।' },
      { value: 'Difficulties adjusting to motherhood.', en: 'Difficulties adjusting to motherhood.', bn: 'মাতৃত্বের সাথে মানিয়ে নিতে কষ্ট হওয়া।' },
      { value: 'Lack of sleep or excessive caregiving responsibilities.', en: 'Lack of sleep or excessive caregiving responsibilities.', bn: 'ঘুমের অভাব বা অতিরিক্ত যত্নের দায়িত্ব।' },
      { value: 'Complicated pregnancy or childbirth.', en: 'Complicated pregnancy or childbirth.', bn: 'জটিল গর্ভাবস্থা বা প্রসব।' },
      { value: 'Traumatic childbirth experience.', en: 'Traumatic childbirth experience.', bn: 'কষ্টদায়ক বা ভীতিকর প্রসব অভিজ্ঞতা।' },
      { value: "Baby's health complications.", en: "Baby's health complications.", bn: 'শিশুর শারীরিক জটিলতা।' },
      { value: 'Loss of a loved one.', en: 'Loss of a loved one.', bn: 'প্রিয়জন হারানোর শোক।' },
      { value: 'Work-related or academic stress.', en: 'Work-related or academic stress.', bn: 'কর্মক্ষেত্র বা পড়াশোনার চাপ।' },
      { value: 'Housing or living difficulties.', en: 'Housing or living difficulties.', bn: 'আবাসন বা বসবাসের সমস্যা।' },
      { value: 'Other.', en: 'Other.', bn: 'অন্যান্য।' },
      { value: 'None of the above.', en: 'None of the above.', bn: 'উপরের কোনোটিই নয়।', exclusive: true },
      { value: 'Prefer not to answer.', en: 'Prefer not to answer.', bn: 'উত্তর দিতে ইচ্ছুক নই।', exclusive: true },
    ],
  },
  {
    index: 25,
    id: 'q26',
    num: 'Q26',
    section: 'F',
    type: 'single',
    en: 'Do you feel that you have sufficient emotional and practical support from the people around you?',
    bn: 'আপনি কি মনে করেন আপনার আশেপাশের মানুষের কাছ থেকে পর্যাপ্ত মানসিক ও বাস্তব সহায়তা পাচ্ছেন?',
    options: [
      { value: 'Yes, completely.', en: 'Yes, completely.', bn: 'হ্যাঁ, পুরোপুরি।' },
      { value: 'Yes, somewhat.', en: 'Yes, somewhat.', bn: 'হ্যাঁ, কিছুটা।' },
      { value: 'No, very little support.', en: 'No, very little support.', bn: 'না, খুবই সামান্য সহায়তা।' },
      { value: 'No, I have no support.', en: 'No, I have no support.', bn: 'না, আমার কোনো সহায়তা নেই।' },
      { value: 'Prefer not to answer.', en: 'Prefer not to answer.', bn: 'উত্তর দিতে ইচ্ছুক নই।' },
    ],
  },
  {
    index: 26,
    id: 'q27',
    num: 'Q27',
    section: 'F',
    type: 'single',
    en: 'Would you like to share anything else about your current circumstances or emotional challenges?',
    bn: 'আপনার বর্তমান পরিস্থিতি বা মানসিক চ্যালেঞ্জ সম্পর্কে আর কিছু কি শেয়ার করতে চান?',
    noteEn: 'If yes, an optional text field will appear.',
    noteBn: 'হ্যাঁ হলে, একটি ঐচ্ছিক লেখার ঘর আসবে।',
    conditional: 'additional_notes',
    options: [
      { value: 'Yes.', en: 'Yes.', bn: 'হ্যাঁ।' },
      { value: 'No.', en: 'No.', bn: 'না।' },
    ],
  },

  // SECTION G: ADDITIONAL POSTPARTUM INFORMATION — Q28 to Q30
  {
    index: 27,
    id: 'q28',
    num: 'Q28',
    section: 'G',
    type: 'single',
    en: 'How long has it been since you gave birth?',
    bn: 'আপনার সন্তান জন্ম দেওয়ার পর কত সময় পার হয়েছে?',
    options: [
      { value: 'Less than 2 weeks.', en: 'Less than 2 weeks.', bn: '২ সপ্তাহের কম।' },
      { value: '2–6 weeks.', en: '2–6 weeks.', bn: '২–৬ সপ্তাহ।' },
      { value: '7 weeks–3 months.', en: '7 weeks–3 months.', bn: '৭ সপ্তাহ–৩ মাস।' },
      { value: '4–6 months.', en: '4–6 months.', bn: '৪–৬ মাস।' },
      { value: '7–12 months.', en: '7–12 months.', bn: '৭–১২ মাস।' },
      { value: 'More than 12 months.', en: 'More than 12 months.', bn: '১২ মাসের বেশি।' },
      { value: 'Not applicable.', en: 'Not applicable.', bn: 'প্রযোজ্য নয়।' },
    ],
  },
  {
    index: 28,
    id: 'q29',
    num: 'Q29',
    section: 'G',
    type: 'single',
    en: 'Was your recent childbirth associated with any significant complications?',
    bn: 'আপনার সাম্প্রতিক প্রসবের সময় কি উল্লেখযোগ্য কোনো জটিলতা হয়েছিল?',
    options: [
      { value: 'Yes.', en: 'Yes.', bn: 'হ্যাঁ।' },
      { value: 'No.', en: 'No.', bn: 'না।' },
      { value: 'Not sure.', en: 'Not sure.', bn: 'নিশ্চিত নই।' },
      { value: 'Prefer not to answer.', en: 'Prefer not to answer.', bn: 'উত্তর দিতে ইচ্ছুক নই।' },
    ],
  },
  {
    index: 29,
    id: 'q30',
    num: 'Q30',
    section: 'G',
    type: 'single',
    en: 'Have you experienced any significant changes in your emotional well-being since childbirth?',
    bn: 'সন্তান জন্মের পর থেকে কি আপনার মানসিক অবস্থায় উল্লেখযোগ্য কোনো পরিবর্তন অনুভব করেছেন?',
    options: [
      { value: 'Yes.', en: 'Yes.', bn: 'হ্যাঁ।' },
      { value: 'No.', en: 'No.', bn: 'না।' },
      { value: 'Not sure.', en: 'Not sure.', bn: 'নিশ্চিত নই।' },
    ],
  },
];

export const PHQ9_QUESTIONS = ALL_SCREENING_QUESTIONS.slice(0, 9);

export function computePhq9Severity(score: number): Phq9Severity {
  if (score >= 20) return 'severe';
  if (score >= 15) return 'moderately_severe';
  if (score >= 10) return 'moderate';
  if (score >= 5) return 'mild';
  return 'minimal';
}

export function getPhq9SeverityMeta(severity: Phq9Severity, lang: Lang) {
  const map = {
    minimal: {
      range: '0–4',
      labelEn: 'Minimal',
      labelBn: 'ন্যূনতম (Minimal)',
      badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      summaryEn:
        'Your PHQ-9 responses currently reflect minimal symptom severity. Keep nurturing your well-being and reach out anytime you feel your needs change.',
      summaryBn:
        'আপনার PHQ-9 উত্তরগুলো বর্তমানে ন্যূনতম লক্ষণের ইঙ্গিত দিচ্ছে। নিজের যত্ন বজায় রাখুন এবং প্রয়োজনে যেকোনো সময় সহায়তা নিন।',
    },
    mild: {
      range: '5–9',
      labelEn: 'Mild',
      labelBn: 'মৃদু (Mild)',
      badgeBg: 'bg-sky-100 text-sky-800 border-sky-200',
      summaryEn:
        'Your PHQ-9 responses reflect mild symptom severity. Gentle self-care, supportive family conversations, or checking in with a healthcare professional may be helpful.',
      summaryBn:
        'আপনার PHQ-9 উত্তরগুলো মৃদু লক্ষণের ইঙ্গিত দিচ্ছে। নিয়মিত আত্ম-যত্ন, পরিবারের সাথে কথা বলা বা স্বাস্থ্য বিশেষজ্ঞের পরামর্শ সহায়ক হতে পারে।',
    },
    moderate: {
      range: '10–14',
      labelEn: 'Moderate',
      labelBn: 'মাঝারি (Moderate)',
      badgeBg: 'bg-amber-100 text-amber-800 border-amber-200',
      summaryEn:
        'Your PHQ-9 responses reflect moderate symptom severity. Speaking with a qualified healthcare professional is warmly recommended to discuss appropriate support.',
      summaryBn:
        'আপনার PHQ-9 উত্তরগুলো মাঝারি লক্ষণের ইঙ্গিত দিচ্ছে। উপযুক্ত সহায়তার জন্য একজন যোগ্য স্বাস্থ্য বিশেষজ্ঞের সাথে কথা বলার পরামর্শ দেওয়া হচ্ছে।',
    },
    moderately_severe: {
      range: '15–19',
      labelEn: 'Moderately severe',
      labelBn: 'মাঝারি-তীব্র (Moderately severe)',
      badgeBg: 'bg-orange-100 text-orange-800 border-orange-200',
      summaryEn:
        'Your PHQ-9 responses reflect moderately severe symptom severity. You do not have to face this alone—please consider consulting a qualified healthcare professional soon.',
      summaryBn:
        'আপনার PHQ-9 উত্তরগুলো মাঝারি-তীব্র লক্ষণের ইঙ্গিত দিচ্ছে। আপনি একা নন—অনুগ্রহ করে দ্রুত একজন যোগ্য স্বাস্থ্য বিশেষজ্ঞের সাথে পরামর্শ করুন।',
    },
    severe: {
      range: '20–27',
      labelEn: 'Severe',
      labelBn: 'তীব্র (Severe)',
      badgeBg: 'bg-rose-100 text-rose-800 border-rose-200',
      summaryEn:
        'Your PHQ-9 responses reflect severe symptom severity. Please reach out to a qualified healthcare professional, trusted loved one, or immediate support helpline right away.',
      summaryBn:
        'আপনার PHQ-9 উত্তরগুলো তীব্র লক্ষণের ইঙ্গিত দিচ্ছে। অনুগ্রহ করে দ্রুত একজন স্বাস্থ্য বিশেষজ্ঞ, বিশ্বস্ত মানুষ বা জরুরি সহায়তা হেল্পলাইনের সাথে যোগাযোগ করুন।',
    },
  }[severity];

  return {
    range: map.range,
    label: lang === 'bn' ? map.labelBn : map.labelEn,
    badgeBg: map.badgeBg,
    summary: lang === 'bn' ? map.summaryBn : map.summaryEn,
  };
}
