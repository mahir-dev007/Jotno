import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Heart,
  Play,
  PlayCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n/translations';
import { MobileShell } from '../components/MobileShell';

interface PpdVideo {
  id: string;
  titleEn: string;
  titleBn: string;
  channel: string;
  language: 'en' | 'bn';
  category: string;
  categoryLabelEn: string;
  categoryLabelBn: string;
  summaryEn: string;
  summaryBn: string;
}

const MOTHER_VIDEOS: PpdVideo[] = [
  {
    id: 'ra81M2WrJeg',
    titleEn: 'Jotno: Supporting Mothers Through Silent Postpartum Struggles',
    titleBn: 'যত্ন: নতুন মায়েদের নীরব প্রসবোত্তর সংগ্রামে পাশে থাকা',
    channel: 'Jotno Official',
    language: 'en',
    category: 'understanding',
    categoryLabelEn: 'Understanding PPD',
    categoryLabelBn: 'পিপিডি বোঝা',
    summaryEn:
      'A gentle awareness story showing why postpartum struggles often go unspoken—and why caring for the mother matters just as much as caring for the baby.',
    summaryBn:
      'নতুন মায়েদের নীরব মানসিক কষ্ট কীভাবে অদেখা থেকে যায় এবং মায়ের যত্ন কেন শিশুর যত্নের মতোই জরুরি—তা তুলে ধরা হয়েছে।',
  },
  {
    id: 'pGk4pd8_ezY',
    titleEn: 'Mayo Clinic Minute: Understanding Postpartum Depression',
    titleBn: 'মায়ো ক্লিনিক: পোস্টপার্টাম ডিপ্রেশন কী এবং কেন হয়',
    channel: 'Mayo Clinic',
    language: 'en',
    category: 'understanding',
    categoryLabelEn: 'Understanding PPD',
    categoryLabelBn: 'পিপিডি বোঝা',
    summaryEn:
      'A quick, reassuring medical overview of why hormonal shifts, sleep loss, and life transitions can trigger PPD—and why it is never a mother’s fault.',
    summaryBn:
      'হরমোনের পরিবর্তন ও ঘুমের অভাবে কেন প্রসবোত্তর বিষণ্ণতা হয় এবং এটি কখনোই মায়ের দুর্বলতা নয়—তা সহজভাবে ব্যাখ্যা করা হয়েছে।',
  },
  {
    id: 'WhmJuesp9ck',
    titleEn: 'Postpartum Depression Is More Than Baby Blues',
    titleBn: 'পোস্টপার্টাম ডিপ্রেশন সাধারণ “বেবি ব্লুজ”-এর চেয়ে বেশি',
    channel: 'Mayo Clinic',
    language: 'en',
    category: 'understanding',
    categoryLabelEn: 'Understanding PPD',
    categoryLabelBn: 'পিপিডি বোঝা',
    summaryEn:
      'Learn how to tell the difference between temporary baby blues (first 2 weeks) and longer-lasting postpartum depression that deserves compassionate care.',
    summaryBn:
      'স্বাভাবিক বেবি ব্লুজ (প্রথম ২ সপ্তাহ) আর দীর্ঘস্থায়ী প্রসবোত্তর বিষণ্ণতার পার্থক্য সহজে বুঝুন।',
  },
  {
    id: 'x41dg5GLj_A',
    titleEn: 'Postpartum Baby Blues or Depression (Bangla Expert Guide)',
    titleBn: 'সন্তান প্রসব পরবর্তী বিষণ্ণতা: বেবি ব্লুজ নাকি ডিপ্রেশন? | LifeSpring',
    channel: 'LifeSpring Limited',
    language: 'bn',
    category: 'bangla',
    categoryLabelEn: 'Bangla Guide',
    categoryLabelBn: 'বাংলা আলোচনা',
    summaryEn:
      'A warm Bengali discussion by mental health professionals on recognizing postpartum emotional shifts early and seeking safe family and clinical support.',
    summaryBn:
      'সন্তান জন্মের পর মন খারাপ, কান্না বা উদ্বেগ কখন স্বাভাবিক আর কখন বিশেষজ্ঞের সাহায্য নেওয়া প্রয়োজন—বাংলায় বিস্তারিত আলোচনা।',
  },
  {
    id: '50dl0kwAJ4o',
    titleEn: 'How to Overcome Postpartum Depression (Bangla Recovery Tips)',
    titleBn: 'প্রসব–পরবর্তী সময়ে মায়ের বিষণ্নতা কাটাতে করণীয় কী? | প্রথম আলো',
    channel: 'Prothom Alo',
    language: 'bn',
    category: 'bangla',
    categoryLabelEn: 'Bangla Guide',
    categoryLabelBn: 'বাংলা আলোচনা',
    summaryEn:
      'Practical Bengali guidance on daily rest, talking openly without stigma, and involving family members in a mother’s emotional recovery.',
    summaryBn:
      'নতুন মায়ের মানসিক সুস্থতায় বিশ্রাম, খোলামেলা কথা বলা ও পরিবারের সহানুভূতির ভূমিকা নিয়ে ব্যবহারিক পরামর্শ।',
  },
  {
    id: 'fBYYr_kEjmo',
    titleEn: 'Postpartum Depression: What You Need to Know',
    titleBn: 'পোস্টপার্টাম ডিপ্রেশন: যা জানা জরুরি (Mayo Clinic)',
    channel: 'Mayo Clinic',
    language: 'en',
    category: 'recovery',
    categoryLabelEn: 'Recovery & Care',
    categoryLabelBn: 'সুস্থতা ও যত্ন',
    summaryEn:
      'Explores signs, gentle recovery steps, therapy options, and how opening up to a trusted clinician helps mothers feel like themselves again.',
    summaryBn:
      'লক্ষণ, ধীরে ধীরে সুস্থ হওয়ার উপায় এবং বিশেষজ্ঞের পরামর্শ নিলে কীভাবে আবার স্বাভাবিক জীবনে ফেরা যায় তা জানুন।',
  },
  {
    id: 'XqYvYA273UQ',
    titleEn: 'Postpartum Mental Health Concerns | Erica Newlin, MD',
    titleBn: 'প্রসবোত্তর মানসিক স্বাস্থ্য ও উদ্বেগ (Cleveland Clinic)',
    channel: 'Cleveland Clinic',
    language: 'en',
    category: 'recovery',
    categoryLabelEn: 'Recovery & Care',
    categoryLabelBn: 'সুস্থতা ও যত্ন',
    summaryEn:
      'Covers postpartum anxiety, intrusive worries, sleep disruption, and how OB/GYNs and mental health specialists work alongside new mothers.',
    summaryBn:
      'প্রসবোত্তর দুশ্চিন্তা, ঘুমের সমস্যা ও মানসিক চাপ নিয়ে চিকিৎসকের সহানুভূতিশীল দিকনির্দেশনা।',
  },
  {
    id: 'XG_wB7Tl9MQ',
    titleEn: 'Pathways to Recovery From Postpartum Depression (Bangla)',
    titleBn: 'প্রসবোত্তর বিষণ্ণতা থেকে মুক্তি পাবেন যেভাবে | Channel 24',
    channel: 'Channel 24',
    language: 'bn',
    category: 'bangla',
    categoryLabelEn: 'Bangla Guide',
    categoryLabelBn: 'বাংলা আলোচনা',
    summaryEn:
      'A Bengali wellness feature focusing on practical self-care habits, emotional reassurance, and overcoming social stigma around maternal mental health.',
    summaryBn:
      'সামাজিক সংকোচ কাটিয়ে প্রসবোত্তর বিষণ্ণতা থেকে সুস্থ হয়ে ওঠার বাস্তব উপায় নিয়ে বাংলা আলোচনা।',
  },
];

const FATHER_VIDEOS: PpdVideo[] = [
  {
    id: 'ra81M2WrJeg',
    titleEn: 'Jotno: Recognizing Her Silent Postpartum Struggles',
    titleBn: 'যত্ন: মায়ের নীরব প্রসবোত্তর কষ্ট কীভাবে বুঝবেন',
    channel: 'Jotno Official',
    language: 'en',
    category: 'supporting',
    categoryLabelEn: 'Supporting Her',
    categoryLabelBn: 'সঙ্গীর পাশে থাকা',
    summaryEn:
      'Watch how quiet postpartum struggles often hide behind “I’m fine,” and how a father’s awareness and daily presence can transform recovery.',
    summaryBn:
      '“আমি ঠিক আছি”—এই কথার আড়ালে থাকা নীরব কষ্ট কীভাবে বুঝবেন এবং বাবার সচেতনতা কীভাবে বড় পরিবর্তন আনে তা দেখুন।',
  },
  {
    id: 'cUr332HA5cU',
    titleEn: 'Postpartum Depression: What Every Partner Should Know (Signs & Support)',
    titleBn: 'প্রসবোত্তর বিষণ্ণতা: প্রতিটি সঙ্গীর যা জানা দরকার (লক্ষণ ও সহায়তা)',
    channel: 'The Doctors Bjorkman',
    language: 'en',
    category: 'supporting',
    categoryLabelEn: 'Supporting Her',
    categoryLabelBn: 'সঙ্গীর পাশে থাকা',
    summaryEn:
      'An OB/GYN and pediatrician couple break down practical signs partners should watch for and concrete ways to step in with love, rest, and support.',
    summaryBn:
      'চিকিৎসক দম্পতির আলোচনায় জানুন কোন লক্ষণগুলো খেয়াল করবেন এবং কীভাবে ভালোবাসা ও বাস্তব কাজের মাধ্যমে পাশে থাকবেন।',
  },
  {
    id: 'jLSbEAaFpkg',
    titleEn: 'Does Postpartum Depression Affect Fathers Too?',
    titleBn: 'বাবাদেরও কি পোস্টপার্টাম ডিপ্রেশন হতে পারে?',
    channel: 'Medical Dialogues',
    language: 'en',
    category: 'dads_health',
    categoryLabelEn: "Dads' Mental Health",
    categoryLabelBn: 'বাবার মানসিক স্বাস্থ্য',
    summaryEn:
      'Up to 1 in 10 new fathers also experience paternal postpartum depression—often showing up as irritability, exhaustion, or silent withdrawal.',
    summaryBn:
      'প্রতি ১০ জন নতুন বাবার ১ জনও প্রসবোত্তর বিষণ্ণতায় ভুগতে পারেন—যা অনেক সময় রাগ, ক্লান্তি বা চুপচাপ হয়ে যাওয়ার মাধ্যমে প্রকাশ পায়।',
  },
  {
    id: 'C_sydwE_cIg',
    titleEn: "Dads' Postpartum Depression: Breaking the Silence",
    titleBn: 'নতুন বাবাদের পোস্টপার্টাম ডিপ্রেশন: নীরবতা ভাঙুন',
    channel: 'Postpartum Support',
    language: 'en',
    category: 'dads_health',
    categoryLabelEn: "Dads' Mental Health",
    categoryLabelBn: 'বাবার মানসিক স্বাস্থ্য',
    summaryEn:
      'Real perspectives on fatherhood transitions, stress, sleep loss, and why checking in on your own mental health makes you a stronger partner.',
    summaryBn:
      'নতুন বাবা হওয়ার চাপ, ঘুমের অভাব এবং নিজের মানসিক স্বাস্থ্যের যত্ন নেওয়া কেন পুরো পরিবারের জন্য জরুরি।',
  },
  {
    id: 'WhmJuesp9ck',
    titleEn: 'Spotting the Difference: Baby Blues vs. Postpartum Depression',
    titleBn: 'বেবি ব্লুজ বনাম পোস্টপার্টাম ডিপ্রেশন চেনার উপায় (Mayo Clinic)',
    channel: 'Mayo Clinic',
    language: 'en',
    category: 'supporting',
    categoryLabelEn: 'Supporting Her',
    categoryLabelBn: 'সঙ্গীর পাশে থাকা',
    summaryEn:
      'Helps fathers recognize when normal newborn exhaustion crosses into clinical PPD so you can gently encourage professional care early.',
    summaryBn:
      'সাধারণ ক্লান্তি কখন প্রসবোত্তর বিষণ্ণতায় রূপ নিচ্ছে তা বুঝে আগেভাগেই সহানুভূতিশীলভাবে সাহায্য করুন।',
  },
  {
    id: 'x41dg5GLj_A',
    titleEn: 'Understanding Postpartum Depression & Family Support (Bangla)',
    titleBn: 'সন্তান প্রসব পরবর্তী বিষণ্ণতা ও স্বামী-পরিবারের ভূমিকা | LifeSpring',
    channel: 'LifeSpring Limited',
    language: 'bn',
    category: 'bangla',
    categoryLabelEn: 'Bangla Guide',
    categoryLabelBn: 'বাংলা আলোচনা',
    summaryEn:
      'Essential Bengali video for Bangladeshi husbands and families on avoiding stigma, listening without judgment, and supporting mothers safely.',
    summaryBn:
      'বাংলাদেশের পরিবার ও স্বামীদের জন্য জরুরি বাংলা গাইড—দোষারোপ না করে কীভাবে মায়ের মানসিক পাশে থাকবেন।',
  },
  {
    id: 'zN97bns_N6g',
    titleEn: 'When the Joy of Birth Turns Into Silent Depression (Bangla Awareness)',
    titleBn: 'মায়ের সন্তান জন্ম দেয়ার আনন্দ যখন রূপ নেয় ডিপ্রেশনে | Jamuna TV',
    channel: 'Jamuna TV',
    language: 'bn',
    category: 'bangla',
    categoryLabelEn: 'Bangla Guide',
    categoryLabelBn: 'বাংলা আলোচনা',
    summaryEn:
      'A Bangladeshi awareness report highlighting why husbands and families must notice emotional distress early and normalize mental healthcare.',
    summaryBn:
      'প্রসব-পরবর্তী মানসিক সংকট চিনতে পরিবার ও স্বামীর সচেতনতা কেন জীবন বদলে দিতে পারে—বাংলা প্রতিবেদন।',
  },
  {
    id: '50dl0kwAJ4o',
    titleEn: 'How Family & Partners Help Mothers Recover From PPD (Bangla)',
    titleBn: 'প্রসব–পরবর্তী সময়ে মায়ের বিষণ্নতা কাটাতে পরিবারের করণীয় | প্রথম আলো',
    channel: 'Prothom Alo',
    language: 'bn',
    category: 'bangla',
    categoryLabelEn: 'Bangla Guide',
    categoryLabelBn: 'বাংলা আলোচনা',
    summaryEn:
      'Clear, practical Bengali steps for fathers to share night care, protect rest hours, and stand warmly beside their partner.',
    summaryBn:
      'রাতের দায়িত্ব ভাগ করে নেওয়া, বিশ্রামের সুযোগ তৈরি এবং পাশে থাকার সহজ বাংলা নির্দেশনা।',
  },
];

export const VideosPage: React.FC<{ role: 'mother' | 'father' }> = ({ role }) => {
  const { user, lang } = useApp();
  const videos = role === 'mother' ? MOTHER_VIDEOS : FATHER_VIDEOS;
  const [filter, setFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string>(videos[0].id);
  const [watchedIds, setWatchedIds] = useState<string[]>([]);
  const playerRef = useRef<HTMLDivElement>(null);

  const storageKey = `mj_watched_videos_${role}_${user?.id || 'guest'}`;

  useEffect(() => {
    setSelectedId(videos[0].id);
    setFilter('all');
    try {
      const raw = localStorage.getItem(storageKey);
      setWatchedIds(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      setWatchedIds([]);
    }
  }, [role, storageKey]);

  const toggleWatched = (id: string) => {
    const next = watchedIds.includes(id)
      ? watchedIds.filter((x) => x !== id)
      : [...watchedIds, id];
    setWatchedIds(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const selectVideo = (id: string) => {
    setSelectedId(id);
    playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const categories =
    role === 'mother'
      ? [
          { key: 'all', label: t(lang, 'All Videos', 'সব ভিডিও') },
          { key: 'understanding', label: t(lang, 'Understanding PPD', 'পিপিডি বোঝা') },
          { key: 'recovery', label: t(lang, 'Recovery & Care', 'সুস্থতা ও যত্ন') },
          { key: 'bangla', label: t(lang, 'বাংলা Videos', 'বাংলা ভিডিও') },
        ]
      : [
          { key: 'all', label: t(lang, 'All Videos', 'সব ভিডিও') },
          { key: 'supporting', label: t(lang, 'Supporting Her', 'সঙ্গীর পাশে থাকা') },
          { key: 'dads_health', label: t(lang, "Dads' Mental Health", 'বাবার মানসিক স্বাস্থ্য') },
          { key: 'bangla', label: t(lang, 'বাংলা Videos', 'বাংলা ভিডিও') },
        ];

  const filtered = filter === 'all' ? videos : videos.filter((v) => v.category === filter);
  const activeVideo = videos.find((v) => v.id === selectedId) || videos[0];
  const isWatched = watchedIds.includes(activeVideo.id);

  return (
    <MobileShell
      showBack
      bottomNav={role}
      activeTab="videos"
      title={role === 'mother' ? t(lang, 'PPD Videos', 'পিপিডি ভিডিও') : t(lang, 'Father PPD Videos', 'বাবার পিপিডি ভিডিও')}
    >
      <div className="px-4 sm:px-6 pt-5 pb-10 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase flex items-center gap-1.5">
              <PlayCircle className="w-3.5 h-3.5" />
              {role === 'mother'
                ? t(lang, 'MATERNAL MENTAL HEALTH VIDEO LIBRARY', 'মায়ের মানসিক স্বাস্থ্য ভিডিও লাইব্রেরি')
                : t(lang, 'PARTNER & FATHER PPD VIDEO LIBRARY', 'বাবা ও সঙ্গীর পিপিডি ভিডিও লাইব্রেরি')}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#240E47] mt-1">
              {role === 'mother'
                ? t(lang, 'Watch, Learn & Feel Less Alone', 'দেখুন, জানুন এবং একা নন অনুভব করুন')
                : t(lang, 'Learn How to Spot & Support PPD', 'পিপিডি চিনুন এবং পাশে দাঁড়ান')}
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1 max-w-2xl">
              {role === 'mother'
                ? t(
                    lang,
                    'Curated English & বাংলা videos from trusted clinicians explaining baby blues, postpartum depression, and gentle recovery.',
                    'বিশ্বস্ত চিকিৎসকদের ইংরেজি ও বাংলা ভিডিও—বেবি ব্লুজ, পোস্টপার্টাম ডিপ্রেশন এবং সুস্থ হয়ে ওঠার কোমল পথনির্দেশ।'
                  )
                : t(
                    lang,
                    'Curated English & বাংলা videos for fathers on recognizing silent postpartum struggles, supporting your partner, and caring for paternal mental health.',
                    'নতুন বাবাদের জন্য ইংরেজি ও বাংলা ভিডিও—নীরব প্রসবোত্তর কষ্ট চেনার উপায়, সঙ্গীর পাশে থাকা এবং বাবার নিজের মানসিক যত্ন।'
                  )}
            </p>
          </div>
          <div className="mj-card rounded-2xl px-4 py-2.5 text-center shrink-0">
            <p className="text-lg font-extrabold text-[#5E2B97]">
              {watchedIds.length}/{videos.length}
            </p>
            <p className="text-[10px] font-semibold text-gray-500">
              {t(lang, 'Watched', 'দেখা হয়েছে')}
            </p>
          </div>
        </div>

        {/* Active Video Player */}
        <div ref={playerRef} className="mj-card rounded-3xl overflow-hidden shadow-mj-lg">
          <div className="relative w-full aspect-video bg-[#1A0838]">
            <iframe
              key={activeVideo.id}
              src={`https://www.youtube-nocookie.com/embed/${activeVideo.id}?rel=0`}
              title={activeVideo.titleEn}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="absolute inset-0 w-full h-full border-0"
            />
          </div>
          <div className="p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-[#EDE2FA] text-[#5E2B97] text-[10px] font-bold uppercase tracking-wider">
                {lang === 'bn' ? activeVideo.categoryLabelBn : activeVideo.categoryLabelEn}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-purple-50 border border-purple-200 text-[#3E1C71] text-[10px] font-bold">
                {activeVideo.language === 'bn' ? 'বাংলা' : 'English'}
              </span>
              <span className="text-xs font-semibold text-gray-500">· {activeVideo.channel}</span>
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#240E47] leading-snug">
              {lang === 'bn' ? activeVideo.titleBn : activeVideo.titleEn}
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              {lang === 'bn' ? activeVideo.summaryBn : activeVideo.summaryEn}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => toggleWatched(activeVideo.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  isWatched
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-[#5E2B97] text-white hover:bg-[#4A207B]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isWatched
                  ? t(lang, 'Marked as Watched', 'দেখা হয়েছে হিসেবে চিহ্নিত')
                  : t(lang, 'Mark as Watched', 'দেখা হয়েছে চিহ্নিত করুন')}
              </button>
              <a
                href={`https://www.youtube.com/watch?v=${activeVideo.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full bg-white border border-purple-200 text-xs font-bold text-[#3E1C71] hover:bg-purple-50 inline-flex items-center gap-1.5 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {t(lang, 'Watch on YouTube', 'ইউটিউবে দেখুন')}
              </a>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setFilter(cat.key)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                filter === cat.key
                  ? 'bg-[#5E2B97] text-white shadow-sm'
                  : 'bg-white/90 border border-purple-200 text-[#3E1C71] hover:bg-purple-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Video Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((video) => {
            const isCurrent = video.id === activeVideo.id;
            const watched = watchedIds.includes(video.id);
            return (
              <button
                key={video.id}
                type="button"
                onClick={() => selectVideo(video.id)}
                className={`mj-card rounded-3xl overflow-hidden text-left transition hover:-translate-y-0.5 hover:shadow-mj-lg flex flex-col ${
                  isCurrent ? 'ring-2 ring-[#5E2B97] bg-purple-50/50' : ''
                }`}
              >
                <div className="relative w-full aspect-video bg-purple-950/90 overflow-hidden">
                  <img
                    src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                    alt={video.titleEn}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#240E47]/70 via-transparent to-transparent flex items-center justify-center">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition ${
                        isCurrent
                          ? 'bg-[#5E2B97] text-white scale-105'
                          : 'bg-white/90 text-[#5E2B97]'
                      }`}
                    >
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                  </div>
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/65 text-white text-[10px] font-bold backdrop-blur-sm">
                    {video.language === 'bn' ? 'বাংলা' : 'EN'}
                  </span>
                  {watched && (
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {t(lang, 'Watched', 'দেখা')}
                    </span>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#784BA8]">
                      {video.channel}
                    </p>
                    <h3 className="text-sm font-bold text-[#240E47] mt-0.5 line-clamp-2 leading-snug">
                      {lang === 'bn' ? video.titleBn : video.titleEn}
                    </h3>
                    <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">
                      {lang === 'bn' ? video.summaryBn : video.summaryEn}
                    </p>
                  </div>
                  <div className="pt-1 flex items-center justify-between text-[11px] font-semibold text-[#5E2B97]">
                    <span>{lang === 'bn' ? video.categoryLabelBn : video.categoryLabelEn}</span>
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      {isCurrent ? t(lang, 'Playing now', 'চলছে') : t(lang, 'Watch', 'দেখুন')}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Non-Diagnostic Educational Disclaimer */}
        <div className="p-4 rounded-2xl bg-purple-100/70 border border-purple-200/70 flex items-start gap-3 text-xs text-gray-700">
          <ShieldCheck className="w-5 h-5 text-[#5E2B97] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-[#240E47] flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-[#784BA8]" />
              {t(lang, 'Educational Awareness Only', 'শুধুমাত্র সচেতনতা ও শিক্ষামূলক তথ্য')}
            </p>
            <p className="text-[11px] leading-relaxed">
              {t(
                lang,
                'These videos provide general postpartum mental health awareness and do not replace professional diagnosis or medical care. If you or your partner feel unsafe or overwhelmed, please consult a qualified specialist or call 999 / Kaan Pete Roi (+880 1779-554391).',
                'এই ভিডিওগুলো কেবল সাধারণ মানসিক স্বাস্থ্য সচেতনতার জন্য এবং পেশাদার চিকিৎসা বা রোগ নির্ণয়ের বিকল্প নয়। জরুরি প্রয়োজনে বিশেষজ্ঞের পরামর্শ নিন বা ৯৯৯ / কান পেতে রই (০১৭৭৯-৫৫৪৩৯১)-এ কল করুন।'
              )}
            </p>
          </div>
        </div>
      </div>
    </MobileShell>
  );
};
