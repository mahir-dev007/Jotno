import type { Lang } from '../context/AppContext';

export const SCREENING_QUESTIONS = [
  {
    num: '01',
    en: 'Do you find it difficult to relax, even when someone else is taking care of your baby?',
    bn: 'অন্য কেউ আপনার শিশুর যত্ন নেওয়ার সময়ও কি আপনার পক্ষে শান্ত হয়ে বিশ্রাম নেওয়া কঠিন মনে হয়?',
  },
  {
    num: '02',
    en: 'Have you experienced moments of fear or panic?',
    bn: 'আপনি কি হঠাৎ ভয় বা আতঙ্কের মুহূর্ত অনুভব করেছেন?',
  },
  {
    num: '03',
    en: 'Have you noticed significant changes in your appetite?',
    bn: 'আপনার খাবারের রুচিতে কি উল্লেখযোগ্য কোনো পরিবর্তন লক্ষ্য করেছেন?',
  },
  {
    num: '04',
    en: 'Did you find it difficult to get enough rest or take care of your basic needs?',
    bn: 'পর্যাপ্ত বিশ্রাম নেওয়া বা নিজের মৌলিক যত্ন নেওয়া কি আপনার জন্য কঠিন মনে হয়েছে?',
  },
  {
    num: '05',
    en: 'Do you sometimes feel guilty about your parenting?',
    bn: 'আপনি কি কখনো কখনো নিজের মাতৃত্ব বা শিশুর যত্ন নিয়ে অপরাধবোধে ভোগেন?',
  },
  {
    num: '06',
    en: 'Are there times when you find it difficult to enjoy spending time with your baby?',
    bn: 'এমন কি সময় আসে যখন শিশুর সাথে সময় কাটানো উপভোগ করতে কষ্ট হয়?',
  },
  {
    num: '07',
    en: 'Do you find yourself blaming yourself for things outside your control?',
    bn: 'নিজের নিয়ন্ত্রণের বাইরের বিষয়ের জন্যও কি আপনি নিজেকে দোষারোপ করেন?',
  },
  {
    num: '08',
    en: "Does it sometimes feel like the people around you don't understand what you're going through?",
    bn: 'আপনার কি কখনো মনে হয় আশেপাশের মানুষ আপনার ভেতরের কষ্টটা বুঝতে পারছে না?',
  },
  {
    num: '09',
    en: 'Have activities you previously enjoyed become difficult to enjoy?',
    bn: 'আগে যে কাজগুলো আপনি উপভোগ করতেন, সেগুলোতে কি এখন আনন্দ পেতে কষ্ট হয়?',
  },
  {
    num: '10',
    en: 'Have you found it difficult to complete your everyday activities?',
    bn: 'প্রতিদিনের সাধারণ কাজগুলো শেষ করা কি আপনার জন্য কঠিন মনে হয়েছে?',
  },
];

export const SCREENING_OPTIONS = [
  { value: 0, en: 'Never', bn: 'কখনোই না' },
  { value: 1, en: 'Rarely', bn: 'খুব কম' },
  { value: 2, en: 'Often', bn: 'প্রায়ই' },
  { value: 3, en: 'Almost always', bn: 'প্রায় সবসময়' },
];

export const FATHER_GUIDELINES = [
  {
    num: '01',
    icon: 'heart',
    titleEn: 'Notice without judging',
    titleBn: 'বিচার না করে লক্ষ্য করুন',
    bodyEn: 'Persistent sadness, worry, withdrawal, guilt, or major sleep changes deserve gentle attention.',
    bodyBn: 'দীর্ঘস্থায়ী মন খারাপ, দুশ্চিন্তা, চুপচাপ হয়ে যাওয়া, অপরাধবোধ বা ঘুমের বড় পরিবর্তনগুলোকে কোমল মনোযোগ দিন।',
  },
  {
    num: '02',
    icon: 'message',
    titleEn: 'Listen before fixing',
    titleBn: 'সমাধান দেওয়ার আগে শুনুন',
    bodyEn: 'Ask what she needs, reflect what you hear, and avoid minimizing difficult feelings.',
    bodyBn: 'তাঁর কী প্রয়োজন তা জিজ্ঞেস করুন, মন দিয়ে শুনুন এবং তাঁর কষ্টকে ছোট করে দেখবেন না।',
  },
  {
    num: '03',
    icon: 'cart',
    titleEn: 'Share the practical load',
    titleBn: 'বাস্তব কাজের দায়িত্ব ভাগ নিন',
    bodyEn: 'Take on feeding support, household tasks, and protected rest time whenever possible.',
    bodyBn: 'সম্ভব হলে শিশুর ফিডিং, ঘরের কাজ এবং তাঁর নিরবচ্ছিন্ন বিশ্রামের সময় নিশ্চিত করুন।',
  },
  {
    num: '04',
    icon: 'shield',
    titleEn: 'Know when to reach out',
    titleBn: 'কখন বিশেষজ্ঞের সাহায্য নিতে হবে জানুন',
    bodyEn: "Seek professional help when symptoms persist, worsen, or there are concerns about anyone's safety.",
    bodyBn: 'লক্ষণগুলো দীর্ঘস্থায়ী হলে, বাড়তে থাকলে বা নিরাপত্তার ঝুঁকি মনে হলে দ্রুত পেশাদার সহায়তা নিন।',
  },
];

export const FATHER_ARTICLES = [
  {
    id: 'art-1',
    num: '01',
    readTimeEn: '3 min read',
    readTimeBn: '৩ মিনিট পড়া',
    titleEn: 'Understanding postpartum depression',
    titleBn: 'প্রসবোত্তর বিষণ্ণতা সম্পর্কে জানুন',
    summaryEn: 'PPD is a treatable mental health condition that can affect mood, thoughts, sleep, and daily functioning after childbirth.',
    summaryBn: 'প্রসবোত্তর বিষণ্ণতা একটি নিরাময়যোগ্য মানসিক স্বাস্থ্য অবস্থা যা সন্তান জন্মের পর মন, চিন্তা, ঘুম ও দৈনন্দিন কাজে প্রভাব ফেলে।',
    bodyEn: [
      'Postpartum depression (PPD) is much more than temporary "baby blues." Hormonal shifts, sleep deprivation, physical recovery, and emotional pressure can combine to create deep sadness, anxiety, or exhaustion.',
      'Crucially, PPD is nobody’s fault—it does not mean a mother loves her baby any less. With understanding family support and qualified clinical care, mothers recover well.',
      'Your steady presence, reassurance, and willingness to learn help break stigma right inside the home.',
    ],
    bodyBn: [
      'প্রসবোত্তর বিষণ্ণতা (PPD) শুধু কয়েকদিনের মন খারাপের চেয়ে অনেক গভীর। হরমোনের পরিবর্তন, ঘুমের অভাব, শারীরিক ক্লান্তি এবং নতুন দায়িত্বের চাপ মিলে এটি তৈরি হতে পারে।',
      'সবচেয়ে গুরুত্বপূর্ণ কথা হলো—এটি মায়ের কোনো দুর্বলতা বা দোষ নয়। সঠিক পারিবারিক সহায়তা ও বিশেষজ্ঞ চিকিৎসায় মা সম্পূর্ণ সুস্থ হয়ে ওঠেন।',
      'আপনার সহানুভূতিশীল উপস্থিতি ও শেখার আগ্রহ ঘরের ভেতর থেকেই কুসংস্কার দূর করতে সাহায্য করে।',
    ],
  },
  {
    id: 'art-2',
    num: '02',
    readTimeEn: '3 min read',
    readTimeBn: '৩ মিনিট পড়া',
    titleEn: 'What support can look like',
    titleBn: 'সঠিক সহায়তা কেমন হতে পারে',
    summaryEn: 'Listening without judgment, sharing practical tasks, and protecting time for rest can make support feel real.',
    summaryBn: 'বিচার না করে শোনা, বাস্তব কাজ ভাগ করে নেওয়া এবং বিশ্রামের সময় করে দেওয়া সহায়তাকে অর্থবহ করে।',
    bodyEn: [
      'Many mothers hesitate to ask for help because they feel expected to handle everything alone. Step in gently before she reaches exhaustion.',
      'Offer specific actions instead of vague offers: "I have the baby for the next 90 minutes—please go rest or shower" works far better than "Let me know if you need anything."',
      'Respect her privacy too. Support means walking beside her with trust—never monitoring or controlling her recovery.',
    ],
    bodyBn: [
      'অনেক মা একা সবকিছু সামলাতে গিয়ে সাহায্য চাইতে সংকোচ করেন। তিনি পুরোপুরি ক্লান্ত হওয়ার আগেই কোমলভাবে এগিয়ে আসুন।',
      'নির্দিষ্টভাবে সাহায্য করুন: "পরের দেড় ঘণ্টা আমি বাবুকে দেখছি, তুমি নিশ্চিন্তে ঘুমাও"—এভাবে বললে তিনি সত্যিকারের স্বস্তি পান।',
      'তাঁর ব্যক্তিগত গোপনীয়তাকেও সম্মান করুন। সহায়তা মানে পাশে থাকা, নজরদারি নয়।',
    ],
  },
  {
    id: 'art-3',
    num: '03',
    readTimeEn: '3 min read',
    readTimeBn: '৩ মিনিট পড়া',
    titleEn: 'When to encourage professional care',
    titleBn: 'কখন পেশাদার সহায়তা নিতে উৎসাহিত করবেন',
    summaryEn: 'Persistent or worsening symptoms deserve compassionate support from a qualified healthcare professional.',
    summaryBn: 'দীর্ঘস্থায়ী বা ক্রমবর্ধমান লক্ষণের জন্য যোগ্য চিকিৎসকের সহানুভূতিশীল পরামর্শ নেওয়া জরুরি।',
    bodyEn: [
      'If sadness, panic, hopelessness, or inability to sleep persists beyond two weeks—or interferes with caring for herself—gently suggest speaking with a psychiatrist or clinical psychologist.',
      'Frame it with warmth: "You deserve to feel supported and well. I will book the visit and stay with the baby or join you if you want."',
      'If there is ever mention of self-harm or immediate danger, contact emergency services (999 in Bangladesh) or a hospital right away.',
    ],
    bodyBn: [
      'দুই সপ্তাহের বেশি সময় ধরে মন খারাপ, আতঙ্ক, হতাশা বা ঘুমের তীব্র সমস্যা থাকলে কোমলভাবে মনোরোগ বিশেষজ্ঞ বা মনোবিজ্ঞানীর পরামর্শ নিতে বলুন।',
      'আন্তরিকভাবে বলুন: "তোমার সুস্থ থাকা খুব জরুরি। আমি অ্যাপয়েন্টমেন্টের ব্যবস্থা করছি এবং তোমার পাশে থাকব।"',
      'নিজের ক্ষতির চিন্তা বা জরুরি ঝুঁকির কোনো ইঙ্গিত থাকলে সাথে সাথে জাতীয় জরুরি সেবা ৯৯৯ বা নিকটস্থ হাসপাতালে যোগাযোগ করুন।',
    ],
  },
];

export const FATHER_LESSONS = [
  {
    id: 'lesson-1',
    num: 1,
    titleEn: 'PPD basics and common signs',
    titleBn: 'পিপিডি-র মূল ধারণা ও সাধারণ লক্ষণ',
    summaryEn: 'Learn how postpartum depression differs from temporary baby blues and what early signs deserve gentle attention.',
    summaryBn: 'প্রসবোত্তর বিষণ্ণতা ও সাময়িক মন খারাপের পার্থক্য এবং প্রাথমিক লক্ষণগুলো জানুন।',
    keyPointsEn: [
      'Affects roughly 1 in 7 new mothers globally—and is highly treatable.',
      'Signs include persistent sadness, panic, sleep loss even when baby sleeps, guilt, or withdrawing from loved ones.',
      'Early family understanding reduces shame and speeds recovery.',
    ],
    keyPointsBn: [
      'বিশ্বজুড়ে বহু নতুন মা এতে ভোগেন এবং এটি সম্পূর্ণ নিরাময়যোগ্য।',
      'দীর্ঘ মন খারাপ, আতঙ্ক, শিশু ঘুমালেও ঘুম না আসা বা অপরাধবোধ এর সাধারণ লক্ষণ।',
      'পরিবারের প্রাথমিক সচেতনতা লজ্জা কমায় ও দ্রুত সুস্থতায় সাহায্য করে।',
    ],
  },
  {
    id: 'lesson-2',
    num: 2,
    titleEn: 'Listening and supportive communication',
    titleBn: 'মনোযোগ দিয়ে শোনা ও সহানুভূতিশীল কথা বলা',
    summaryEn: 'Practice validating emotions rather than rushing into advice or dismissing hard days.',
    summaryBn: 'তাড়াহুড়ো করে উপদেশ না দিয়ে মায়ের অনুভূতিকে গুরুত্ব দিয়ে শোনার অনুশীলন করুন।',
    keyPointsEn: [
      'Use validating phrases: "That sounds exhausting. I am here with you."',
      'Avoid comparisons like "Other mothers manage fine" or "Just think positively."',
      'Ask open, gentle questions about what feels heaviest today.',
    ],
    keyPointsBn: [
      'এভাবে বলুন: "তোমার অনেক কষ্ট হচ্ছে বুঝতে পারছি, আমি তোমার পাশে আছি।"',
      'অন্য মায়েদের সাথে তুলনা করা বা কষ্টকে হালকা করে দেখা এড়িয়ে চলুন।',
      'আজ কোন বিষয়টি সবচেয়ে ভারী লাগছে তা কোমলভাবে জানতে চান।',
    ],
  },
  {
    id: 'lesson-3',
    num: 3,
    titleEn: 'Practical care and protected rest',
    titleBn: 'বাস্তব যত্ন ও নিরবচ্ছিন্ন বিশ্রাম নিশ্চিত করা',
    summaryEn: 'Sleep protection and shared household workload directly support maternal mental health.',
    summaryBn: 'ঘুমের সুরক্ষা ও ঘরের কাজ ভাগ করে নেওয়া মায়ের মানসিক স্বাস্থ্যে সরাসরি ইতিবাচক প্রভাব ফেলে।',
    keyPointsEn: [
      'Aim to protect at least one uninterrupted 4-hour rest block for her whenever possible.',
      'Take ownership of meals, hydration refills, visitors, and diapers without being asked.',
      'Encourage small personal moments from her "Do Something You Love" space.',
    ],
    keyPointsBn: [
      'সম্ভব হলে তাঁর জন্য অন্তত ৪ ঘণ্টার নিরবচ্ছিন্ন ঘুমের ব্যবস্থা করুন।',
      'না বলতেই খাবার, পানি, অতিথি সামলানো ও শিশুর যত্নে অংশ নিন।',
      'তাঁর পছন্দের ছোট শখের জন্য একটু ব্যক্তিগত সময় বের করে দিন।',
    ],
  },
  {
    id: 'lesson-4',
    num: 4,
    titleEn: 'Recognizing when more help is needed',
    titleBn: 'কখন আরও বেশি সহায়তা প্রয়োজন তা চেনা',
    summaryEn: 'Know the signs that call for professional consultation or urgent safety escalation.',
    summaryBn: 'কখন বিশেষজ্ঞ পরামর্শ বা জরুরি সহায়তা প্রয়োজন তা সঠিকভাবে বুঝে নিন।',
    keyPointsEn: [
      'Support—not surveillance: always respect her consent and dignity.',
      'Encourage booking a verified psychiatrist or counsellor when symptoms last over 2 weeks.',
      'Keep emergency contacts (999, Kaan Pete Roi) ready if safety is ever at risk.',
    ],
    keyPointsBn: [
      'সহায়তা করুন, নজরদারি নয়—সর্বদা তাঁর সম্মতি ও মর্যাদাকে সম্মান করুন।',
      'লক্ষণ দুই সপ্তাহের বেশি থাকলে বিশেষজ্ঞ চিকিৎসকের সাথে পরামর্শ নিতে উৎসাহিত করুন।',
      'যেকোনো জরুরি ঝুঁকিতে ৯৯৯ বা কান পেতে রই হেল্পলাইন প্রস্তুত রাখুন।',
    ],
  },
];

export const FATHER_ANIMATIONS = [
  {
    id: 'anim-1',
    num: '01',
    duration: '2:40',
    titleEn: 'What PPD can feel like',
    titleBn: 'প্রসবোত্তর বিষণ্ণতা কেমন অনুভূত হতে পারে',
    scenesEn: [
      'Scene 1: On the outside, everyone congratulates the new family—yet inside, a mother may feel an invisible fog of exhaustion.',
      'Scene 2: Hormonal shifts + broken sleep can make everyday tasks feel heavy, even when she deeply loves her baby.',
      'Scene 3: Understanding this invisible weight is the very first step toward compassionate partnership.',
    ],
    scenesBn: [
      'দৃশ্য ১: বাইরে থেকে সবাই অভিনন্দন জানালেও ভেতরে একজন মা গভীর ক্লান্তি ও অদৃশ্য ভার অনুভব করতে পারেন।',
      'দৃশ্য ২: হরমোনের পরিবর্তন ও ঘুমের ঘাটতির কারণে সাধারণ কাজও কঠিন মনে হতে পারে।',
      'দৃশ্য ৩: এই অদৃশ্য কষ্টটা বোঝাই সহানুভূতিশীল সঙ্গী হওয়ার প্রথম ধাপ।',
    ],
  },
  {
    id: 'anim-2',
    num: '02',
    duration: '3:15',
    titleEn: 'Signs that deserve gentle attention',
    titleBn: 'যে লক্ষণগুলো কোমল মনোযোগ দাবি করে',
    scenesEn: [
      'Scene 1: Notice changes that last more than two weeks—frequent crying, intense worry, or withdrawing quietly.',
      'Scene 2: Notice physical cues too: unable to rest even when the baby sleeps, or loss of appetite.',
      'Scene 3: Approach with warmth rather than alarm: "I care about how you are feeling too."',
    ],
    scenesBn: [
      'দৃশ্য ১: দুই সপ্তাহের বেশি মন খারাপ, অতিরিক্ত দুশ্চিন্তা বা চুপচাপ হয়ে যাওয়া লক্ষ্য করুন।',
      'দৃশ্য ২: শিশু ঘুমালেও বিশ্রাম নিতে না পারা বা খাওয়ার রুচি কমে যাওয়াও গুরুত্বপূর্ণ সংকেত।',
      'দৃশ্য ৩: আতঙ্কিত না হয়ে ভালোবাসা দিয়ে বলুন: "তোমার ভালো থাকাটাও সমান গুরুত্বপূর্ণ।"',
    ],
  },
  {
    id: 'anim-3',
    num: '03',
    duration: '3:05',
    titleEn: 'How fathers can offer practical support',
    titleBn: 'বাবারা কীভাবে বাস্তব সহায়তা দিতে পারেন',
    scenesEn: [
      'Scene 1: Step in proactively with burping, diaper changes, and bringing water during feeds.',
      'Scene 2: Manage family visitors and household chores so she does not have to host while recovering.',
      'Scene 3: Small daily actions build a calmer, safer home for both mother and baby.',
    ],
    scenesBn: [
      'দৃশ্য ১: শিশুর যত্ন, ডায়াপার বদলানো ও খাওয়ানোর সময় পানি এগিয়ে দেওয়ার মতো কাজে এগিয়ে আসুন।',
      'দৃশ্য ২: অতিথি ও ঘরের কাজ সামলান যাতে তিনি নিশ্চিন্তে সুস্থ হতে পারেন।',
      'দৃশ্য ৩: প্রতিদিনের ছোট যত্নই মা ও শিশুর জন্য শান্তিপূর্ণ ঘর তৈরি করে।',
    ],
  },
  {
    id: 'anim-4',
    num: '04',
    duration: '2:30',
    titleEn: 'Starting a caring conversation',
    titleBn: 'একটি যত্নশীল আলাপ কীভাবে শুরু করবেন',
    scenesEn: [
      'Scene 1: Pick a calm moment without distractions—sit beside her rather than lecturing.',
      'Scene 2: Ask gently: "How has your heart been feeling this week? You don’t have to carry it alone."',
      'Scene 3: Remind her that professional care is a sign of strength, and you are right beside her.',
    ],
    scenesBn: [
      'দৃশ্য ১: শান্ত একটি সময় বেছে নিন এবং উপদেশ না দিয়ে তাঁর পাশে বসুন।',
      'দৃশ্য ২: কোমলভাবে জিজ্ঞেস করুন: "এই সপ্তাহে তোমার মন কেমন যাচ্ছে? সবকিছু একা বয়ে নিতে হবে না।"',
      'দৃশ্য ৩: মনে করিয়ে দিন যে বিশেষজ্ঞের সাহায্য নেওয়া শক্তির পরিচয়, আর আপনি সবসময় পাশে আছেন।',
    ],
  },
];

export function t(lang: Lang, en: string, bn: string): string {
  return lang === 'bn' ? bn : en;
}
