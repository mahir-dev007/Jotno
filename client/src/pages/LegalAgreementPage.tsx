import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bot,
  FileText,
  Lock,
  PhoneCall,
  Scale,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n/translations';
import { MobileShell } from '../components/MobileShell';

export const USER_AGREEMENT_VERSION = '2026.2-MJ-UA';

export const LegalAgreementPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();

  const sections = [
    {
      icon: Lock,
      num: '1',
      titleEn: 'Strict Privacy & Zero-Misuse Commitment (Purpose Limitation)',
      titleBn: 'কঠোর গোপনীয়তা ও ব্যক্তিগত তথ্যের শূন্য-অপব্যবহার অঙ্গীকার',
      pointsEn: [
        'We collect and store ONLY the personal and wellness information you voluntarily provide to run the Jotno features you actively choose to use.',
        'We do NOT sell, rent, trade, share with advertisers or data brokers, profile, train AI models on, or use your personal or health-related information for any other purpose or circumstance whatsoever.',
        'Your private mood entries, PHQ-9 & maternal mental health screening answers, hydration/sleep logs, journals, and AI conversations are strictly private to your account.',
        'Partners (Father Mode) see ONLY the high-level categories you explicitly toggle ON in Mother Privacy Controls—never your chats, journals, or individual screening answers—and you can revoke partner access instantly.',
        'Doctors see your screening or mood summary ONLY when you explicitly authorize that specific doctor, and you may revoke doctor access at any time.',
        'Platform Administrators can verify doctor credentials and moderate reported public community posts, but have ZERO access to private mother chats, journals, mood diaries, screening answers, or clinical prescriptions.',
        'You may export all your personal data (JSON) or permanently delete your account and personal records at any time from your Profile settings.',
      ],
      pointsBn: [
        'আপনি স্বেচ্ছায় যে তথ্য প্রদান করেন, আমরা শুধুমাত্র আপনার অনুরোধকৃত যত্ন (Jotno) ফিচারগুলো পরিচালনার জন্যই তা সংরক্ষণ করি।',
        'আমরা আপনার ব্যক্তিগত বা স্বাস্থ্য-সম্পর্কিত তথ্য কখনোই বিক্রি, ভাড়া, বিজ্ঞাপনদাতা বা তৃতীয় পক্ষের সাথে শেয়ার, প্রোফাইলিং, AI ট্রেনিং বা অন্য কোনো উদ্দেশ্য বা পরিস্থিতিতে ব্যবহার করি না।',
        'আপনার ব্যক্তিগত মুড লগ, PHQ-9 ও মাতৃ মানসিক স্বাস্থ্য স্ক্রিনিং উত্তর, ডায়েরি এবং AI চ্যাট সম্পূর্ণ গোপন থাকে।',
        'পার্টনার (ফাদার মোড) শুধুমাত্র সেই তথ্যটুকুই দেখতে পারেন যা আপনি প্রোফাইল থেকে নিজ হাতে চালু করেন—এবং যেকোনো সময় তা বন্ধ করতে পারেন।',
        'অ্যাডমিনরা কখনোই মায়ের ব্যক্তিগত চ্যাট, ডায়েরি, স্ক্রিনিং উত্তর বা প্রেসক্রিপশন দেখতে পারেন না।',
        'আপনি যেকোনো সময় প্রোফাইল থেকে আপনার সমস্ত ডেটা ডাউনলোড (JSON) অথবা অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলতে পারবেন।',
      ],
    },
    {
      icon: Stethoscope,
      num: '2',
      titleEn: 'Not Medical Advice or Clinical Diagnosis',
      titleBn: 'চিকিৎসা পরামর্শ বা রোগ নির্ণয় নয়',
      pointsEn: [
        'Jotno (Matri-Jotno) is an emotional support, postpartum awareness, self-care, and professional-care facilitation companion—NOT a medical device, clinic, or healthcare provider.',
        'Nothing in this application (including the public-domain PHQ-9 depression scale, Sections B–G maternal screening questionnaire, self-care tools, articles, videos, or AI replies) constitutes a medical diagnosis, psychiatric evaluation, clinical therapy, or medication prescription.',
        'Screening scores indicate self-reported symptom severity only and must always be interpreted by a qualified, licensed healthcare professional.',
        'Using Jotno does not create a doctor–patient, therapist–client, or clinical fiduciary relationship between you and Jotno or its contributors.',
      ],
      pointsBn: [
        'যত্ন (মাতৃ যত্ন) একটি মানসিক সহায়তা, সচেতনতা ও আত্ম-যত্ন অ্যাপ—এটি কোনো চিকিৎসা যন্ত্র বা হাসপাতাল নয়।',
        'অ্যাপের PHQ-9 স্ক্রিনিং, প্রশ্নাবলি, ভিডিও, প্রবন্ধ বা AI উত্তর কখনোই চূড়ান্ত রোগ নির্ণয়, চিকিৎসা বা ওষুধের প্রেসক্রিপশন হিসেবে গণ্য হবে না।',
        'স্ক্রিনিং ফলাফল কেবল লক্ষণের মাত্রা নির্দেশ করে; একজন যোগ্য নিবন্ধিত চিকিৎসকই এর মূল্যায়ন ও পরবর্তী চিকিৎসার সিদ্ধান্ত নেবেন।',
      ],
    },
    {
      icon: AlertTriangle,
      num: '3',
      titleEn: 'Not an Emergency or Crisis Intervention Service',
      titleBn: 'জরুরি চিকিৎসা বা ক্রাইসিস সেবা নয়',
      pointsEn: [
        'Jotno is NOT an emergency response, suicide prevention hotline, or real-time monitoring service.',
        'If you or someone you know is experiencing thoughts of self-harm, thoughts of harming a baby, domestic violence, feeling unsafe, or an acute mental health crisis, STOP using the app and immediately contact emergency services: 999 (Bangladesh National Emergency), 109 (National Helpline for Violence Against Women & Children), Kaan Pete Roi (+880 1779-554391), or your nearest emergency hospital.',
      ],
      pointsBn: [
        'যত্ন কোনো জরুরি চিকিৎসা সেবা বা তাৎক্ষণিক ক্রাইসিস হটলাইন নয়।',
        'নিজের ক্ষতি করার চিন্তা, অনিরাপদ বোধ করা বা তীব্র মানসিক সংকটে অনুগ্রহ করে অ্যাপের অপেক্ষা না করে সরাসরি ৯৯৯ (জাতীয় জরুরি সেবা), ১০৯ (নারী ও শিশু নির্যাতন প্রতিরোধ হেল্পলাইন), কান পেতে রই (০১৭৭৯-৫৫৪৩৯১) অথবা নিকটস্থ হাসপাতালে যোগাযোগ করুন।',
      ],
    },
    {
      icon: Bot,
      num: '4',
      titleEn: 'AI Companion Limitations & Safe Use',
      titleBn: 'AI সঙ্গীর সীমাবদ্ধতা ও নিরাপদ ব্যবহার',
      pointsEn: [
        'Matri-Jotno AI provides automated, empathetic informational responses and self-care prompts. AI responses may occasionally be incomplete or inaccurate and must never replace qualified human clinicians.',
        'Never start, stop, or alter any prescribed medication or medical treatment based on AI-generated messages.',
        'Your chat messages are sent only to generate your immediate supportive response and are never reused by Jotno for marketing, profiling, or unrelated purposes.',
      ],
      pointsBn: [
        'মাতৃ যত্ন AI স্বয়ংক্রিয়ভাবে সহানুভূতিশীল তথ্য ও আত্ম-যত্নের পরামর্শ দেয়। এটি কখনোই একজন বাস্তব চিকিৎসকের বিকল্প নয়।',
        'AI-এর উত্তরের ওপর ভিত্তি করে কখনোই কোনো ওষুধ শুরু, বন্ধ বা মাত্রা পরিবর্তন করবেন না।',
      ],
    },
    {
      icon: Users,
      num: '5',
      titleEn: 'Independent Clinicians, Community Conduct & Public-Domain Tools',
      titleBn: 'স্বাধীন চিকিৎসক, কমিউনিটি আচরণবিধি ও সর্বজনীন টুলস',
      pointsEn: [
        'Doctors and mental health specialists on the Doctor Portal are independent licensed professionals solely responsible for their clinical judgment, prescriptions, consultation fees, and legal compliance (including BMDC regulations and patient confidentiality). Jotno facilitates booking and mother-authorized record sharing only.',
        'Screening uses the public-domain PHQ-9 (Kroenke, Spitzer & Williams) and standard public maternal intake questions; educational YouTube videos remain the property of their respective creators.',
        'In Motherhood Circle and Dad Community, users must treat others with kindness and must not post hate speech, harassment, unauthorized medical prescriptions, or another person’s private details. Reported public posts may be removed to protect community safety.',
      ],
      pointsBn: [
        'ডক্টর পোর্টালের চিকিৎসকরা স্বাধীন নিবন্ধিত বিশেষজ্ঞ; তাঁদের চিকিৎসা পরামর্শ ও প্রেসক্রিপশনের সম্পূর্ণ দায়িত্ব তাঁদের নিজস্ব।',
        'স্ক্রিনিংয়ে সর্বজনীন PHQ-9 ও সাধারণ মাতৃ স্বাস্থ্য প্রশ্ন ব্যবহার করা হয়েছে।',
        'কমিউনিটিতে কোনো হয়রানি, বিদ্বেষমূলক বক্তব্য, অননুমোদিত ওষুধের পরামর্শ বা অন্যের ব্যক্তিগত তথ্য প্রকাশ সম্পূর্ণ নিষিদ্ধ।',
      ],
    },
    {
      icon: Scale,
      num: '6',
      titleEn: 'Eligibility, Open-Source License (GNU AGPLv3), Disclaimer of Warranties & Limitation of Liability',
      titleBn: 'যোগ্যতা, ওপেন-সোর্স লাইসেন্স ও দায়বদ্ধতার সীমাবদ্ধতা',
      pointsEn: [
        'Eligibility: By creating an account, you confirm that you are at least 18 years old (or using the platform with parent/legal guardian consent) and that your registration details are truthful.',
        'Open-Source Software: Jotno is open-source software licensed under the GNU Affero General Public License v3.0 (GNU AGPLv3).',
        'AS-IS Disclaimer: To the maximum extent permitted by applicable law, Jotno is provided "AS IS" and "AS AVAILABLE" without warranties of any kind—express, implied, or statutory—including merchantability, fitness for a particular purpose, uninterrupted uptime, or clinical accuracy.',
        'Limitation of Liability: To the fullest extent permitted by law, Jotno, its founders, developers, contributors, and hackathon team shall not be liable for any direct, indirect, incidental, consequential, special, or exemplary damages arising out of your use of (or inability to use) the app, reliance on informational/AI content, independent clinician services, or temporary technical interruptions.',
        'Indemnification & Severability: You agree to use Jotno responsibly and hold its contributors harmless from claims resulting from misuse or violation of these terms. If any clause is held unenforceable under local law, all remaining clauses remain in full legal force.',
      ],
      pointsBn: [
        'অ্যাকাউন্ট তৈরি করে আপনি নিশ্চিত করছেন যে আপনার বয়স অন্তত ১৮ বছর (অথবা অভিভাবকের সম্মতিসহ ব্যবহার করছেন)।',
        'যত্ন GNU AGPLv3 লাইসেন্সের অধীনে ওপেন-সোর্স সফটওয়্যার এবং এটি প্রযোজ্য আইনের সর্বোচ্চ সীমা পর্যন্ত "যেমন আছে" (AS IS) ভিত্তিতে প্রদান করা হয়।',
        'প্রযোজ্য আইনের সর্বোচ্চ সীমা অনুযায়ী, অ্যাপের তথ্য, AI উত্তর, স্বাধীন চিকিৎসকের সেবা বা কারিগরি বিঘ্নের ফলে সৃষ্ট কোনো প্রত্যক্ষ বা পরোক্ষ ক্ষতির জন্য যত্ন বা এর নির্মাতারা দায়ী থাকবেন না।',
      ],
    },
  ];

  return (
    <MobileShell showBack title={t(lang, 'User Agreement & Privacy', 'ব্যবহারকারী চুক্তি ও গোপনীয়তা')} maxWidth="medium">
      <div className="px-4 sm:px-6 pt-5 pb-12 space-y-5">
        {/* Hero Header */}
        <div className="mj-card rounded-3xl p-5 sm:p-6 space-y-3 border border-purple-200">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDE2FA] text-[#4A2574] text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t(lang, `Policy Version ${USER_AGREEMENT_VERSION}`, `নীতিমালা সংস্করণ ${USER_AGREEMENT_VERSION}`)}
            </span>
            <span className="text-[11px] text-gray-500 font-semibold">
              {t(lang, 'Effective: December 2026', 'কার্যকর: ডিসেম্বর ২০২৬')}
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#240E47]">
            {t(
              lang,
              'Jotno User Agreement, Terms of Use & Strict Privacy Commitment',
              'যত্ন ব্যবহারকারী চুক্তি, শর্তাবলি ও কঠোর গোপনীয়তা অঙ্গীকার'
            )}
          </h1>

          {/* Highlighted Zero-Misuse Promise Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#F3E8FF] to-[#FCE7F3]/70 border border-[#784BA8]/30 space-y-1.5">
            <p className="text-xs font-extrabold text-[#3E1C71] uppercase tracking-wider flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-[#5E2B97]" />
              {t(lang, 'Our Core Privacy Promise', 'আমাদের মূল গোপনীয়তা অঙ্গীকার')}
            </p>
            <p className="text-xs sm:text-sm text-[#240E47] leading-relaxed font-medium">
              {t(
                lang,
                'We do NOT sell, share, advertise with, profile, train AI models on, or use your personal or mental health information for any other purpose or circumstance whatsoever. Your data exists solely to serve you inside Jotno—and stays under your control.',
                'আমরা আপনার ব্যক্তিগত বা মানসিক স্বাস্থ্য-সম্পর্কিত তথ্য কখনোই বিক্রি, বিজ্ঞাপন, প্রোফাইলিং, AI ট্রেনিং বা অন্য কোনো উদ্দেশ্য বা পরিস্থিতিতে ব্যবহার করি না। আপনার তথ্য শুধুমাত্র আপনার নিজের সেবায় এবং আপনার নিয়ন্ত্রণেই থাকে।'
              )}
            </p>
          </div>
        </div>

        {/* Numbered Legal Clauses */}
        <div className="space-y-4">
          {sections.map((sec) => {
            const Icon = sec.icon;
            const pts = lang === 'bn' ? sec.pointsBn : sec.pointsEn;
            return (
              <section key={sec.num} className="mj-card rounded-3xl p-5 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#784BA8]">
                      {t(lang, `Section ${sec.num}`, `ধারা ${sec.num}`)}
                    </p>
                    <h2 className="font-sans text-base font-bold text-[#240E47]">
                      {lang === 'bn' ? sec.titleBn : sec.titleEn}
                    </h2>
                  </div>
                </div>
                <ul className="space-y-2 text-xs text-gray-700 leading-relaxed pl-1">
                  {pts.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#784BA8] mt-1.5 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        {/* Emergency Quick Strip */}
        <div className="rounded-3xl p-4 bg-[#3E1C71] text-white space-y-2 shadow-mj">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <PhoneCall className="w-4 h-4" />
            {t(lang, 'Immediate Emergency Helplines (Bangladesh)', 'তাৎক্ষণিক জরুরি হেল্পলাইন (বাংলাদেশ)')}
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <a href="tel:999" className="px-3 py-1.5 rounded-full bg-white text-[#240E47]">
              999 National Emergency
            </a>
            <a href="tel:109" className="px-3 py-1.5 rounded-full bg-purple-500/40 border border-purple-300/40">
              109 Women & Children Helpline
            </a>
            <a href="tel:+8801779554391" className="px-3 py-1.5 rounded-full bg-purple-500/40 border border-purple-300/40">
              Kaan Pete Roi: 01779-554391
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-[11px] text-gray-500 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            {t(lang, 'Open-source under GNU AGPLv3 · Matri-Jotno', 'GNU AGPLv3 ওপেন-সোর্স · মাতৃ যত্ন')}
          </p>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mj-btn-primary px-5 py-2.5 rounded-2xl text-xs font-bold"
          >
            {t(lang, 'I Understand — Go Back', 'বুঝেছি — ফিরে যান')}
          </button>
        </div>
      </div>
    </MobileShell>
  );
};
