import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Heart,
  Info,
  MessageCircle,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
  Users,
} from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api';
import { syncScreeningToSupabase } from '../../lib/syncStore';
import { useApp } from '../../context/AppContext';
import { t } from '../../i18n/translations';
import {
  computePhq9Severity,
  getPhq9SeverityMeta,
  PHQ9_OPTIONS,
  PHQ9_QUESTIONS,
  type Phq9Severity,
  type QuizQuestion,
  SCREENING_SECTIONS_META,
  type ScreeningSectionsData,
  SECTION_B_TO_G_QUESTIONS,
} from '../../data/screeningQuiz';
import { MotherBabyIllustration } from '../../components/Artwork';
import { MobileShell } from '../../components/MobileShell';

export function getScreeningSkipKey(userId?: string | null): string {
  return `mj_screening_skipped_${userId || 'guest'}`;
}

export function markScreeningSkipped(userId?: string | null): void {
  try {
    localStorage.setItem(getScreeningSkipKey(userId), '1');
  } catch {
    // ignore storage errors
  }
}

export function clearScreeningSkipped(userId?: string | null): void {
  try {
    localStorage.removeItem(getScreeningSkipKey(userId));
  } catch {
    // ignore storage errors
  }
}

export function hasSkippedScreening(userId?: string | null): boolean {
  try {
    return localStorage.getItem(getScreeningSkipKey(userId)) === '1';
  } catch {
    return false;
  }
}

export const ScreeningIntroPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, lang } = useApp();

  const handleSkip = () => {
    markScreeningSkipped(user?.id);
    navigate('/mother/home');
  };

  return (
    <MobileShell showBack onBack={handleSkip} title="Matri-Jotno" maxWidth="medium">
      <div className="px-4 sm:px-6 pt-5 pb-10 flex flex-col items-center text-center">
        {/* Top Skip Bar so new mothers never feel forced on launch */}
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#784BA8]">
            {t(lang, 'CONFIDENTIAL SCREENING', 'গোপনীয় মানসিক স্বাস্থ্য যাচাই')}
          </span>
          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-100/80 hover:bg-purple-200/80 text-xs font-bold text-[#4A2574] transition"
          >
            <SkipForward className="w-3.5 h-3.5" />
            {t(lang, 'Skip for now', 'এখন স্কিপ করুন')}
          </button>
        </div>

        <div className="w-32 h-32 rounded-full bg-white/80 shadow-mj flex items-center justify-center overflow-hidden border-4 border-white">
          <MotherBabyIllustration className="w-28 h-28" />
        </div>

        <h1 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#240E47] mt-4 leading-tight">
          {t(lang, 'Maternal Mental Health Screening Quiz', 'মাতৃ মানসিক স্বাস্থ্য যাচাইকরণ প্রশ্নাবলি')}
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed max-w-lg">
          {t(
            lang,
            'A confidential screening questionnaire for mothers. This questionnaire helps us understand your emotional well-being, mental health history, and circumstances that may affect your mental health.',
            'মায়েদের জন্য একটি গোপনীয় যাচাইকরণ প্রশ্নাবলি। এটি আপনার মানসিক সুস্থতা, পূর্ববর্তী মানসিক স্বাস্থ্যের ইতিহাস এবং আপনার অনুভূতিতে প্রভাব ফেলা পরিস্থিতিগুলো বুঝতে সাহায্য করে।'
          )}
        </p>

        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
          <span className="px-3.5 py-1.5 rounded-full bg-purple-100/80 text-xs font-semibold text-[#4A2574]">
            {t(lang, 'PHQ-9 + Maternal Intake (Sections A–G)', 'PHQ-9 + মাতৃ স্বাস্থ্য মূল্যায়ন (বিভাগ ক–ছ)')}
          </span>
          <span className="px-3.5 py-1.5 rounded-full bg-purple-50 border border-purple-200 text-xs font-semibold text-[#5E2B97]">
            {t(lang, 'Public-Domain Standard · ~5–8 min', 'সর্বজনীন মানদণ্ড · প্রায় ৫–৮ মিনিট')}
          </span>
        </div>

        {/* Before You Begin & Understanding the Answer Options (matches PDF Page 1) */}
        <div className="w-full space-y-3 mt-5 text-left">
          <div className="mj-card rounded-2xl p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#5E2B97] shrink-0 mt-0.5" />
            <div className="text-xs text-gray-700 leading-relaxed space-y-1">
              <p className="font-bold text-[#240E47]">
                {t(lang, 'Before You Begin', 'শুরু করার আগে')}
              </p>
              <p>
                {t(
                  lang,
                  'Your answers remain private and will help healthcare professionals understand your needs and determine whether further assessment or support may be helpful. You may select "Prefer not to answer" where available.',
                  'আপনার উত্তরগুলো সম্পূর্ণ গোপন থাকবে এবং স্বাস্থ্য বিশেষজ্ঞদের আপনার প্রয়োজন বুঝতে সাহায্য করবে। প্রয়োজনে "উত্তর দিতে ইচ্ছুক নই" বেছে নিতে পারেন।'
                )}
              </p>
            </div>
          </div>

          <div className="mj-card-soft rounded-2xl p-4 space-y-2.5">
            <p className="text-xs font-bold text-[#3E1C71]">
              {t(lang, 'Understanding the Answer Options', 'উত্তরের বিকল্পগুলো বুঝে নিন')}
            </p>
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-[#5E2B97]">
                {t(
                  lang,
                  'Section A — PHQ-9 (Depression Screening · Last 2 weeks)',
                  'বিভাগ ক — PHQ-9 (বিষণ্ণতা যাচাই · গত ২ সপ্তাহ)'
                )}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                {PHQ9_OPTIONS.map((opt) => (
                  <div
                    key={opt.value}
                    className="px-3 py-2 rounded-xl bg-white/80 border border-purple-100 flex items-start justify-between gap-2"
                  >
                    <div>
                      <span className="font-bold text-[#240E47]">{lang === 'bn' ? opt.bn : opt.en}</span>
                      <p className="text-[10px] text-gray-500">{lang === 'bn' ? opt.meaningBn : opt.meaningEn}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-[#4A2574] font-bold shrink-0">
                      {opt.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="pt-1 text-[11px] text-gray-600 space-y-1">
              <p>
                <strong className="text-[#3E1C71]">{t(lang, 'Section B — Functional Difficulty:', 'বিভাগ খ — দৈনন্দিন অসুবিধা:')}</strong>{' '}
                {t(
                  lang,
                  'How much the problems affected your everyday life (Not difficult at all to Extremely difficult).',
                  'সমস্যাগুলো আপনার দৈনন্দিন জীবনে কতটা প্রভাব ফেলেছে।'
                )}
              </p>
              <p>
                <strong className="text-[#3E1C71]">{t(lang, 'Sections C–G:', 'বিভাগ গ–ছ:')}</strong>{' '}
                {t(
                  lang,
                  'Mental health history, substance-use history, medications & medical history, psychosocial factors, and postpartum timeline. Some questions allow multiple answers.',
                  'পূর্ববর্তী মানসিক স্বাস্থ্যের ইতিহাস, ওষুধ ও চিকিৎসা, পারিবারিক পরিস্থিতি এবং প্রসবোত্তর তথ্য।'
                )}
              </p>
            </div>
          </div>

          <div className="mj-card rounded-2xl p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-[#784BA8] shrink-0 mt-0.5" />
            <p className="text-xs text-gray-600 leading-relaxed">
              {t(
                lang,
                'This questionnaire uses the public-domain PHQ-9 depression scale and standard maternal mental health intake questions. It indicates symptom severity—never a medical diagnosis.',
                'এই প্রশ্নাবলিতে সর্বজনীন PHQ-9 স্কেল এবং মানসম্মত মাতৃ মানসিক স্বাস্থ্য প্রশ্ন ব্যবহার করা হয়েছে। এটি লক্ষণের মাত্রা নির্দেশ করে—চূড়ান্ত চিকিৎসা নির্ণয় নয়।'
              )}
            </p>
          </div>
        </div>

        <div className="w-full space-y-2.5 mt-6">
          <button
            type="button"
            onClick={() => navigate('/mother/screening/questions')}
            className="w-full mj-btn-primary py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2"
          >
            {t(lang, 'Start Screening Quiz', 'স্ক্রিনিং কুইজ শুরু করুন')}
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="w-full py-3 rounded-2xl bg-white/90 hover:bg-purple-50 border border-purple-200 text-xs sm:text-sm font-semibold text-[#5E2B97] flex items-center justify-center gap-2 transition"
          >
            <SkipForward className="w-4 h-4" />
            {t(lang, 'Skip for now — Take later from Dashboard', 'এখন স্কিপ করুন — পরে ড্যাশবোর্ড থেকে নিন')}
          </button>
        </div>
      </div>
    </MobileShell>
  );
};

export const ScreeningQuestionsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, lang, setHasCompletedScreening } = useApp();

  // 7 section steps: 0=A (PHQ-9), 1=B, 2=C, 3=D, 4=E, 5=F, 6=G
  const [sectionIdx, setSectionIdx] = useState(0);
  const [phq9Answers, setPhq9Answers] = useState<Array<number | null>>(Array(9).fill(null));
  const [sections, setSections] = useState<ScreeningSectionsData>({
    q16: [],
    q21: [],
    q21Details: { name: '', dosage: '', reason: '', startedWhen: '' },
    q24Specify: '',
    q25: [],
    q27Details: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const currentMeta = SCREENING_SECTIONS_META[sectionIdx];
  const phq9CompletedCount = phq9Answers.filter((v) => v !== null).length;
  const allPhq9Answered = phq9CompletedCount === 9;
  const q9Flagged = (phq9Answers[8] ?? 0) > 0;
  const unsafeSelected = (sections.q25 || []).includes('Domestic violence or feeling unsafe.');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [sectionIdx]);

  const handlePhq9Select = (qIdx: number, val: number) => {
    setPhq9Answers((prev) => {
      const next = [...prev];
      next[qIdx] = val;
      return next;
    });
    setError('');
  };

  const handleSingleSelect = (qId: string, val: string) => {
    setSections((prev) => ({ ...prev, [qId]: val }));
  };

  const handleMultiToggle = (q: QuizQuestion, optValue: string, isExclusive?: boolean) => {
    setSections((prev) => {
      const current = Array.isArray((prev as Record<string, unknown>)[q.id])
        ? ([...((prev as Record<string, unknown>)[q.id] as string[])] as string[])
        : [];
      const exclusiveVals = q.options.filter((o) => o.exclusive).map((o) => o.value);

      if (current.includes(optValue)) {
        return { ...prev, [q.id]: current.filter((v) => v !== optValue) };
      }
      if (isExclusive) {
        return { ...prev, [q.id]: [optValue] };
      }
      const cleaned = current.filter((v) => !exclusiveVals.includes(v));
      return { ...prev, [q.id]: [...cleaned, optValue] };
    });
  };

  const handleSkipToDashboard = () => {
    markScreeningSkipped(user?.id);
    navigate('/mother/home');
  };

  const handleSubmit = async () => {
    if (!allPhq9Answered) {
      setError(
        t(
          lang,
          'Please answer all 9 PHQ-9 questions in Section A before submitting.',
          'জমা দেওয়ার আগে অনুগ্রহ করে বিভাগ ক-এর ৯টি PHQ-9 প্রশ্নের উত্তর দিন।'
        )
      );
      setSectionIdx(0);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const numericPhq9 = phq9Answers.map((a) => Number(a) || 0);
      const result = await apiFetch<{
        id: string;
        phq9Score: number;
        severity: Phq9Severity;
        category: 'lower' | 'moderate' | 'high';
        selfHarmFlag: boolean;
        bipolarFlag: boolean;
        unsafeFlag: boolean;
        functionalDifficulty?: string | null;
        sections?: ScreeningSectionsData;
        completedAt: string;
      }>('/api/mother/screening', {
        method: 'POST',
        body: JSON.stringify({
          phq9Answers: numericPhq9,
          functionalDifficulty: sections.q10 || null,
          sections,
        }),
      });

      syncScreeningToSupabase({
        screeningType: 'phq9_matrijo_v1',
        phq9Answers: numericPhq9,
        phq9Score: result.phq9Score,
        severity: result.severity,
        category: result.category,
        selfHarmFlag: result.selfHarmFlag,
        functionalDifficulty: result.functionalDifficulty,
        sections: sections as Record<string, unknown>,
      }).catch(() => {});

      clearScreeningSkipped(user?.id);
      setHasCompletedScreening(true);
      navigate('/mother/screening/report', { state: result });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save screening responses.');
    } finally {
      setSubmitting(false);
    }
  };

  const goNextSection = () => {
    if (sectionIdx === 0 && !allPhq9Answered) {
      setError(
        t(
          lang,
          `Please answer all 9 questions in Section A (${phq9CompletedCount}/9 answered).`,
          `অনুগ্রহ করে বিভাগ ক-এর ৯টি প্রশ্নের উত্তর দিন (${phq9CompletedCount}/৯ উত্তর দেওয়া হয়েছে)।`
        )
      );
      return;
    }
    setError('');
    if (sectionIdx < SCREENING_SECTIONS_META.length - 1) {
      setSectionIdx(sectionIdx + 1);
    } else {
      handleSubmit();
    }
  };

  const sectionQuestions = SECTION_B_TO_G_QUESTIONS.filter((q) => q.section === currentMeta.id);
  const progressPct = Math.round(((sectionIdx + 1) / SCREENING_SECTIONS_META.length) * 100);

  return (
    <MobileShell
      showBack
      onBack={() => (sectionIdx > 0 ? setSectionIdx(sectionIdx - 1) : navigate('/mother/screening/intro'))}
      title="Matri-Jotno"
      maxWidth="medium"
    >
      <div className="px-4 sm:px-6 pt-5 pb-12 space-y-5">
        {/* Top bar with Section Progress & Save Later / Skip */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#784BA8]">
              {t(
                lang,
                `Section ${currentMeta.id} of G · ${currentMeta.range}`,
                `বিভাগ ${sectionIdx + 1} / ৭ · ${currentMeta.range}`
              )}
            </p>
            <h1 className="font-sans text-xl sm:text-2xl font-extrabold text-[#240E47] mt-0.5">
              {lang === 'bn' ? currentMeta.titleBn : currentMeta.titleEn}
            </h1>
          </div>
          <button
            type="button"
            onClick={handleSkipToDashboard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 border border-purple-200 text-[11px] font-bold text-[#5E2B97] hover:bg-purple-50 transition"
          >
            <SkipForward className="w-3.5 h-3.5" />
            {t(lang, 'Do later (Dashboard)', 'পরে করব (ড্যাশবোর্ড)')}
          </button>
        </div>

        {/* Section Stepper Pills A..G */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {SCREENING_SECTIONS_META.map((sec, idx) => {
              const isActive = idx === sectionIdx;
              const isPast = idx < sectionIdx;
              const locked = idx > 0 && !allPhq9Answered;
              return (
                <button
                  key={sec.id}
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    setError('');
                    setSectionIdx(idx);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 flex items-center gap-1 transition border ${
                    isActive
                      ? 'bg-[#5E2B97] text-white border-[#5E2B97] shadow-sm'
                      : isPast
                      ? 'bg-[#EDE2FA] text-[#3E1C71] border-purple-300'
                      : 'bg-white/80 text-gray-500 border-purple-100 disabled:opacity-45'
                  }`}
                >
                  {isPast && <Check className="w-3 h-3" />}
                  <span>
                    {sec.id} ({sec.range})
                  </span>
                </button>
              );
            })}
          </div>
          <div className="w-full h-2 rounded-full bg-purple-200/70 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#5E2B97] to-[#9F74D1] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="mj-card-soft rounded-2xl p-3.5 text-xs text-gray-700 leading-relaxed">
          {lang === 'bn' ? currentMeta.subtitleBn : currentMeta.subtitleEn}
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        {/* SECTION A: PHQ-9 (Q1 - Q9) */}
        {sectionIdx === 0 && (
          <div className="space-y-3.5">
            {PHQ9_QUESTIONS.map((q, idx) => {
              const selectedVal = phq9Answers[idx];
              return (
                <div
                  key={q.id}
                  className={`mj-card rounded-3xl p-4 sm:p-5 space-y-3 border ${
                    selectedVal !== null ? 'border-purple-300/90' : 'border-purple-100'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <span className="px-2.5 py-1 rounded-xl bg-purple-100 text-[#4A2574] text-xs font-extrabold shrink-0">
                      {q.num}
                    </span>
                    <p className="text-sm font-semibold text-[#240E47] leading-snug">
                      {lang === 'bn' ? q.bn : q.en}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {PHQ9_OPTIONS.map((opt) => {
                      const active = selectedVal === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handlePhq9Select(idx, opt.value)}
                          className={`px-3 py-2.5 rounded-2xl border text-left transition flex items-center justify-between gap-2 ${
                            active
                              ? 'bg-[#EDE2FA] border-[#5E2B97] text-[#240E47] shadow-sm'
                              : 'bg-white/90 border-purple-100 hover:border-purple-300 text-gray-700'
                          }`}
                        >
                          <span className="text-xs font-semibold leading-tight">
                            {lang === 'bn' ? opt.bn : opt.en}
                          </span>
                          <span
                            className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                              active ? 'bg-[#5E2B97] text-white' : 'bg-purple-50 text-[#5E2B97]'
                            }`}
                          >
                            {opt.value}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Immediate gentle safety care banner if Q9 > 0 */}
            {q9Flagged && (
              <div className="rounded-3xl p-4 bg-[#3E1C71] text-white space-y-2 shadow-mj">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <AlertTriangle className="w-4 h-4" />
                  {t(lang, 'You Are Not Alone — Immediate Support Available', 'আপনি একা নন — তাৎক্ষণিক সহায়তা রয়েছে')}
                </div>
                <p className="text-xs text-purple-100 leading-relaxed">
                  {t(
                    lang,
                    'If you are having thoughts of harming yourself right now, please reach out for immediate human help rather than waiting for screening results:',
                    'এই মুহূর্তে নিজের ক্ষতি করার চিন্তা এলে অনুগ্রহ করে ফলাফলের অপেক্ষা না করে এখনই জরুরি সহায়তা নিন:'
                  )}
                </p>
                <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
                  <a href="tel:999" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#240E47]">
                    <PhoneCall className="w-3.5 h-3.5" /> 999 Emergency
                  </a>
                  <a
                    href="tel:+8801779554391"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/40 border border-purple-300/40"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> Kaan Pete Roi: 01779-554391
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECTIONS B through G */}
        {sectionIdx > 0 && (
          <div className="space-y-4">
            {sectionQuestions.map((q) => {
              const singleVal = (sections as Record<string, unknown>)[q.id] as string | undefined;
              const multiVal = Array.isArray((sections as Record<string, unknown>)[q.id])
                ? ((sections as Record<string, unknown>)[q.id] as string[])
                : [];

              const showMedDetails =
                q.conditional === 'medication_details' &&
                multiVal.some((v) => v.startsWith('Yes,'));
              const showMedicalSpecify = q.conditional === 'medical_specify' && singleVal === 'Yes.';
              const showAdditionalNotes = q.conditional === 'additional_notes' && singleVal === 'Yes.';

              return (
                <div key={q.id} className="mj-card rounded-3xl p-4 sm:p-5 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <span className="px-2.5 py-1 rounded-xl bg-purple-100 text-[#4A2574] text-xs font-extrabold shrink-0">
                      {q.num}
                    </span>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[#240E47] leading-snug">
                        {lang === 'bn' ? q.bn : q.en}
                      </p>
                      {(q.noteEn || q.noteBn) && (
                        <p className="text-[11px] italic text-[#784BA8]">
                          {lang === 'bn' ? q.noteBn : q.noteEn}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => {
                      const isSelected =
                        q.type === 'multi' ? multiVal.includes(opt.value) : singleVal === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            q.type === 'multi'
                              ? handleMultiToggle(q, opt.value, opt.exclusive)
                              : handleSingleSelect(q.id, opt.value)
                          }
                          className={`p-3 rounded-2xl border text-left transition flex items-start gap-2.5 ${
                            isSelected
                              ? 'bg-[#EDE2FA] border-[#5E2B97] text-[#240E47] shadow-sm'
                              : 'bg-white/90 border-purple-100 hover:border-purple-300 text-gray-700'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 mt-0.5 ${
                              q.type === 'multi' ? 'rounded-md' : 'rounded-full'
                            } border-2 flex items-center justify-center shrink-0 ${
                              isSelected ? 'border-[#5E2B97] bg-[#5E2B97] text-white' : 'border-purple-300'
                            }`}
                          >
                            {isSelected && <Check className="w-2.5 h-2.5" />}
                          </span>
                          <span className="text-xs font-medium leading-snug">
                            {lang === 'bn' ? opt.bn : opt.en}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Conditional Q21 Medication Details */}
                  {showMedDetails && (
                    <div className="mt-3 p-4 rounded-2xl bg-purple-50/80 border border-purple-200/80 space-y-2.5">
                      <p className="text-xs font-bold text-[#3E1C71]">
                        {t(lang, 'If yes, provide medication information (optional):', 'হ্যাঁ হলে ওষুধের তথ্য দিন (ঐচ্ছিক):')}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          placeholder={t(lang, 'Medication name', 'ওষুধের নাম')}
                          value={sections.q21Details?.name || ''}
                          onChange={(e) =>
                            setSections((prev) => ({
                              ...prev,
                              q21Details: {
                                name: e.target.value,
                                dosage: prev.q21Details?.dosage || '',
                                reason: prev.q21Details?.reason || '',
                                startedWhen: prev.q21Details?.startedWhen || '',
                              },
                            }))
                          }
                          className="px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-purple-400"
                        />
                        <input
                          type="text"
                          placeholder={t(lang, 'Dosage (e.g., 50mg once daily)', 'মাত্রা (যেমন: দিনে ১ বার)')}
                          value={sections.q21Details?.dosage || ''}
                          onChange={(e) =>
                            setSections((prev) => ({
                              ...prev,
                              q21Details: {
                                name: prev.q21Details?.name || '',
                                dosage: e.target.value,
                                reason: prev.q21Details?.reason || '',
                                startedWhen: prev.q21Details?.startedWhen || '',
                              },
                            }))
                          }
                          className="px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-purple-400"
                        />
                        <input
                          type="text"
                          placeholder={t(lang, 'Reason for taking it', 'গ্রহণের কারণ')}
                          value={sections.q21Details?.reason || ''}
                          onChange={(e) =>
                            setSections((prev) => ({
                              ...prev,
                              q21Details: {
                                name: prev.q21Details?.name || '',
                                dosage: prev.q21Details?.dosage || '',
                                reason: e.target.value,
                                startedWhen: prev.q21Details?.startedWhen || '',
                              },
                            }))
                          }
                          className="px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-purple-400"
                        />
                        <input
                          type="text"
                          placeholder={t(lang, 'When you started taking it', 'কবে শুরু করেছেন')}
                          value={sections.q21Details?.startedWhen || ''}
                          onChange={(e) =>
                            setSections((prev) => ({
                              ...prev,
                              q21Details: {
                                name: prev.q21Details?.name || '',
                                dosage: prev.q21Details?.dosage || '',
                                reason: prev.q21Details?.reason || '',
                                startedWhen: e.target.value,
                              },
                            }))
                          }
                          className="px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-purple-400"
                        />
                      </div>
                    </div>
                  )}

                  {/* Conditional Q24 Medical Condition Specify */}
                  {showMedicalSpecify && (
                    <div className="mt-2">
                      <input
                        type="text"
                        placeholder={t(lang, 'If yes, please specify medical condition(s)...', 'হ্যাঁ হলে, অনুগ্রহ করে উল্লেখ করুন...')}
                        value={sections.q24Specify || ''}
                        onChange={(e) => setSections((prev) => ({ ...prev, q24Specify: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-2xl border border-purple-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-purple-400"
                      />
                    </div>
                  )}

                  {/* Conditional Q27 Optional Text Field */}
                  {showAdditionalNotes && (
                    <div className="mt-2">
                      <textarea
                        rows={3}
                        placeholder={t(
                          lang,
                          'Share anything else about your current circumstances or emotional challenges (optional)...',
                          'আপনার বর্তমান পরিস্থিতি বা অনুভূতি সম্পর্কে আর কিছু লিখতে চাইলে লিখুন (ঐচ্ছিক)...'
                        )}
                        value={sections.q27Details || ''}
                        onChange={(e) => setSections((prev) => ({ ...prev, q27Details: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-2xl border border-purple-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-purple-400"
                      />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Confidential Safety Support Note if Q25 Domestic Violence / Unsafe selected */}
            {currentMeta.id === 'F' && unsafeSelected && (
              <div className="rounded-3xl p-4 bg-[#3E1C71] text-white space-y-2 shadow-mj">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <ShieldAlert className="w-4 h-4" />
                  {t(lang, 'Confidential Safety & Crisis Helplines', 'গোপনীয় নিরাপত্তা ও জরুরি সহায়তা')}
                </div>
                <p className="text-xs text-purple-100 leading-relaxed">
                  {t(
                    lang,
                    'Your safety matters deeply. If you ever feel unsafe at home, confidential 24/7 support is available:',
                    'আপনার নিরাপত্তা সবচেয়ে গুরুত্বপূর্ণ। বাসায় অনিরাপদ বোধ করলে ২৪/৭ গোপনীয় সহায়তা পাওয়া যায়:'
                  )}
                </p>
                <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
                  <a href="tel:999" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#240E47]">
                    <PhoneCall className="w-3.5 h-3.5" /> 999 Emergency
                  </a>
                  <a href="tel:109" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/50 border border-purple-300/40">
                    <PhoneCall className="w-3.5 h-3.5" /> 109 Women & Children Helpline
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="space-y-2.5 pt-2">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => (sectionIdx > 0 ? setSectionIdx(sectionIdx - 1) : navigate('/mother/screening/intro'))}
              className="py-3.5 rounded-2xl bg-white border border-purple-200 text-sm font-semibold text-[#5E2B97] flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              {sectionIdx === 0 ? t(lang, 'Intro', 'ভূমিকা') : t(lang, 'Previous Section', 'পূর্ববর্তী বিভাগ')}
            </button>

            <button
              type="button"
              disabled={submitting || (sectionIdx === 0 && !allPhq9Answered)}
              onClick={goNextSection}
              className="mj-btn-primary py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {sectionIdx === SCREENING_SECTIONS_META.length - 1
                ? submitting
                  ? t(lang, 'Saving...', 'সংরক্ষণ হচ্ছে...')
                  : t(lang, 'Complete Screening', 'স্ক্রিনিং সম্পন্ন করুন')
                : t(lang, `Next: Section ${SCREENING_SECTIONS_META[sectionIdx + 1].id}`, `পরবর্তী বিভাগ`)}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Allow quick submit after completing PHQ-9 if mother feels tired */}
          {allPhq9Answered && sectionIdx < SCREENING_SECTIONS_META.length - 1 && (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="w-full py-2.5 rounded-2xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-xs font-bold text-[#4A2574] transition"
            >
              {submitting
                ? t(lang, 'Saving...', 'সংরক্ষণ হচ্ছে...')
                : t(
                    lang,
                    'Tired right now? Submit completed answers & view PHQ-9 summary',
                    'এখন ক্লান্ত লাগছে? উত্তর জমা দিয়ে PHQ-9 ফলাফল দেখুন'
                  )}
            </button>
          )}
        </div>

        <p className="text-center text-[11px] italic text-gray-500">
          {t(
            lang,
            'Take your time. You may select "Prefer not to answer" where available.',
            'সময় নিয়ে উত্তর দিন। প্রয়োজনে "উত্তর দিতে ইচ্ছুক নই" নির্বাচন করতে পারেন।'
          )}
        </p>
      </div>
    </MobileShell>
  );
};

interface StoredScreening {
  id: string;
  phq9Score: number;
  severity: Phq9Severity;
  category: 'lower' | 'moderate' | 'high';
  selfHarmFlag: boolean;
  bipolarFlag?: boolean;
  unsafeFlag?: boolean;
  functionalDifficulty?: string | null;
  completedAt?: string;
}

const PHQ9_BANDS: Array<{ range: string; labelEn: string; labelBn: string; key: Phq9Severity }> = [
  { range: '0–4', labelEn: 'Minimal', labelBn: 'ন্যূনতম', key: 'minimal' },
  { range: '5–9', labelEn: 'Mild', labelBn: 'মৃদু', key: 'mild' },
  { range: '10–14', labelEn: 'Moderate', labelBn: 'মাঝারি', key: 'moderate' },
  { range: '15–19', labelEn: 'Moderately severe', labelBn: 'মাঝারি-তীব্র', key: 'moderately_severe' },
  { range: '20–27', labelEn: 'Severe', labelBn: 'তীব্র', key: 'severe' },
];

export const ScreeningReportPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, lang } = useApp();
  const navState = (location.state || null) as StoredScreening | null;

  const [report, setReport] = useState<StoredScreening | null>(navState);
  const [history, setHistory] = useState<StoredScreening[]>([]);
  const [loading, setLoading] = useState(!navState);

  useEffect(() => {
    let active = true;
    apiFetch<{ screening: StoredScreening | null }>('/api/mother/screening/latest')
      .then((d) => {
        if (!active) return;
        if (d.screening) setReport(d.screening);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    apiFetch<{ screenings: StoredScreening[] }>('/api/mother/screenings')
      .then((d) => {
        if (active && Array.isArray(d.screenings)) setHistory(d.screenings);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <MobileShell showBack onBack={() => navigate('/mother/home')} title="Matri-Jotno" maxWidth="medium">
        <div className="px-5 py-16 text-center text-sm font-semibold text-[#5E2B97]">
          {t(lang, 'Loading your screening report...', 'আপনার স্ক্রিনিং প্রতিবেদন লোড হচ্ছে...')}
        </div>
      </MobileShell>
    );
  }

  if (!report) {
    return (
      <MobileShell showBack onBack={() => navigate('/mother/home')} title="Matri-Jotno" maxWidth="medium">
        <div className="px-5 py-14 text-center space-y-4">
          <ClipboardList className="w-12 h-12 mx-auto text-[#784BA8]" />
          <h1 className="font-sans text-xl font-bold text-[#240E47]">
            {t(lang, 'No screening completed yet', 'এখনো কোনো স্ক্রিনিং সম্পন্ন হয়নি')}
          </h1>
          <p className="text-xs text-gray-600 max-w-sm mx-auto">
            {t(
              lang,
              'Take the confidential PHQ-9 & Maternal Mental Health Screening whenever you feel ready.',
              'যখনই প্রস্তুত মনে করবেন, গোপনীয় PHQ-9 এবং মাতৃ মানসিক স্বাস্থ্য যাচাইকরণটি নিতে পারবেন।'
            )}
          </p>
          <button
            type="button"
            onClick={() => navigate('/mother/screening/intro')}
            className="mj-btn-primary px-6 py-3 rounded-2xl text-sm font-bold inline-flex items-center gap-2"
          >
            {t(lang, 'Start Screening Quiz', 'স্ক্রিনিং শুরু করুন')}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </MobileShell>
    );
  }

  const score = typeof report.phq9Score === 'number' ? report.phq9Score : 0;
  const severity: Phq9Severity = report.severity || computePhq9Severity(score);
  const meta = getPhq9SeverityMeta(severity, lang);
  const selfHarmFlag = Boolean(report.selfHarmFlag);
  const bipolarFlag = Boolean(report.bipolarFlag);
  const unsafeFlag = Boolean(report.unsafeFlag);
  const needsUrgentHelp = selfHarmFlag || unsafeFlag || score >= 15;
  const firstName = (user?.full_name || 'Mama').split(' ')[0];

  return (
    <MobileShell showBack onBack={() => navigate('/mother/home')} title="Matri-Jotno" maxWidth="medium">
      <div className="px-4 sm:px-6 pt-6 pb-12 flex flex-col items-center text-center space-y-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            {t(lang, 'END OF QUESTIONNAIRE · PHQ-9 SUMMARY', 'প্রশ্নাবলি সম্পন্ন · PHQ-9 ফলাফল')}
          </p>
          <h1 className="font-sans text-2xl sm:text-3xl font-bold text-[#240E47] mt-1">
            {t(lang, `Thank you for checking in, ${firstName}`, `চেক-ইন করার জন্য ধন্যবাদ, ${firstName}`)}
          </h1>
        </div>

        {/* PHQ-9 Score & Severity Ring */}
        <div className="w-40 h-40 rounded-full border-[10px] border-[#6A3AA8] bg-white shadow-mj flex flex-col items-center justify-center p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#784BA8]">PHQ-9</span>
          <span className="font-sans text-3xl font-extrabold text-[#240E47] leading-none mt-1">
            {score}
            <span className="text-sm font-semibold text-gray-400"> / 27</span>
          </span>
          <span className={`mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeBg}`}>
            {meta.label}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-md">{meta.summary}</p>

        {/* Section B Functional Difficulty Pill */}
        {report.functionalDifficulty && (
          <div className="mj-card-soft rounded-2xl px-4 py-3 w-full text-left flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#3E1C71]">
              {t(lang, 'Section B · Functional Difficulty:', 'বিভাগ খ · দৈনন্দিন অসুবিধা:')}
            </span>
            <span className="font-semibold text-[#240E47]">{report.functionalDifficulty}</span>
          </div>
        )}

        {/* Urgent Safety / Crisis Escalation Banner */}
        {needsUrgentHelp && (
          <div className="w-full p-4 rounded-3xl bg-[#3E1C71] text-white text-left space-y-2 shadow-mj">
            <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-amber-300">
              <AlertTriangle className="w-4 h-4" />
              {t(lang, 'Immediate Support Pathway', 'তাৎক্ষণিক সহায়তা')}
            </div>
            <p className="text-xs text-purple-100 leading-relaxed">
              {t(
                lang,
                'If you have thoughts of harming yourself, feel unsafe, or are experiencing severe changes in your mental state, please seek immediate professional help rather than waiting:',
                'আপনার যদি নিজের ক্ষতি করার চিন্তা আসে, অনিরাপদ বোধ করেন বা মানসিক অবস্থায় তীব্র পরিবর্তন ঘটে, অনুগ্রহ করে এখনই জরুরি সহায়তা নিন:'
              )}
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
              <a href="tel:999" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#240E47]">
                <PhoneCall className="w-3.5 h-3.5" /> 999 Emergency
              </a>
              <a
                href="tel:+8801779554391"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/40 border border-purple-300/40"
              >
                <PhoneCall className="w-3.5 h-3.5" /> Kaan Pete Roi: 01779-554391
              </a>
              {unsafeFlag && (
                <a
                  href="tel:109"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/40 border border-purple-300/40"
                >
                  <PhoneCall className="w-3.5 h-3.5" /> 109 National Helpline
                </a>
              )}
            </div>
          </div>
        )}

        {/* Q15 Clinical Note (Further mood assessment) */}
        {bipolarFlag && (
          <div className="w-full p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-left flex items-start gap-2.5 text-xs text-amber-900">
            <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {t(
                lang,
                'Because you noted a period of unusually elevated or irritable mood / needing much less sleep (Q15), a qualified healthcare professional should conduct a further assessment when you consult.',
                'যেহেতু আপনি অস্বাভাবিক উচ্ছ্বসিত/খিটখিটে মেজাজ বা কম ঘুমে বেশি শক্তির অভিজ্ঞতার কথা উল্লেখ করেছেন (Q15), পরামর্শের সময় স্বাস্থ্য বিশেষজ্ঞের আরও বিশদ মূল্যায়ন করা উচিত।'
              )}
            </p>
          </div>
        )}

        {/* PHQ-9 Severity Reference Scale (Matches PDF Page 3) */}
        <div className="w-full mj-card rounded-3xl p-4 text-left space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-[#3E1C71]">
              {t(lang, 'PHQ-9 Scoring Reference (0–27)', 'PHQ-9 স্কোরিং নির্দেশিকা (০–২৭)')}
            </p>
            <span className="text-[10px] text-gray-500">
              {t(lang, 'Symptom severity, not a diagnosis', 'লক্ষণের মাত্রা, রোগ নির্ণয় নয়')}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5 text-center">
            {PHQ9_BANDS.map((b) => {
              const active = b.key === severity;
              return (
                <div
                  key={b.key}
                  className={`p-2 rounded-xl border text-[10px] transition ${
                    active
                      ? 'bg-[#5E2B97] text-white border-[#5E2B97] font-bold shadow-sm'
                      : 'bg-purple-50/60 border-purple-100 text-gray-600'
                  }`}
                >
                  <p className="font-extrabold">{b.range}</p>
                  <p className="truncate mt-0.5">{lang === 'bn' ? b.labelBn : b.labelEn}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* End of Questionnaire Disclaimer (Matches PDF Page 9) */}
        <div className="w-full p-4 rounded-2xl bg-purple-100/70 border border-purple-200/70 flex items-start gap-2.5 text-left">
          <Info className="w-4 h-4 text-[#5E2B97] shrink-0 mt-0.5" />
          <p className="text-[11px] text-gray-700 leading-relaxed">
            {t(
              lang,
              'Please remember: This questionnaire does not provide a medical diagnosis. A qualified healthcare professional must interpret the results and determine the appropriate next steps. Your detailed responses stay private unless you authorize a doctor.',
              'অনুগ্রহ করে মনে রাখবেন: এই প্রশ্নাবলি কোনো চিকিৎসা নির্ণয় প্রদান করে না। একজন যোগ্য স্বাস্থ্য বিশেষজ্ঞ ফলাফল বিশ্লেষণ করে উপযুক্ত পরবর্তী পদক্ষেপ নির্ধারণ করবেন। আপনি অনুমতি না দেওয়া পর্যন্ত আপনার বিস্তারিত উত্তর সম্পূর্ণ গোপন থাকবে।'
            )}
          </p>
        </div>

        {/* Recommended Next Steps */}
        <div className="w-full text-left space-y-2.5">
          <p className="text-xs font-bold text-[#240E47]">
            {t(lang, 'Recommended next steps', 'পরবর্তী প্রস্তাবিত পদক্ষেপ')}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => navigate('/mother/support')}
              className="w-full mj-card rounded-2xl p-3.5 flex items-center gap-3 border-2 border-[#784BA8]/50 hover:shadow-mj-lg transition text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-[#5E2B97]">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-[#240E47]">
                  {t(lang, 'Talk to a Specialist', 'বিশেষজ্ঞের সাথে কথা বলুন')}
                </p>
                <p className="text-[11px] text-gray-500">
                  {t(lang, 'Verified psychiatrists & counselling', 'যাচাইকৃত মনোরোগ বিশেষজ্ঞ ও কাউন্সেলিং')}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#5E2B97]" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/mother/home')}
              className="w-full mj-card rounded-2xl p-3.5 flex items-center gap-3 hover:shadow-mj-lg transition text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-[#5E2B97]">
                <Heart className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-[#240E47]">
                  {t(lang, 'Mother Dashboard', 'মায়ের ড্যাশবোর্ড')}
                </p>
                <p className="text-[11px] text-gray-500">
                  {t(lang, 'Self-care, videos, AI & daily mood', 'আত্ম-যত্ন, ভিডিও, AI এবং দৈনিক মুড')}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#5E2B97]" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/mother/profile')}
              className="w-full mj-card rounded-2xl p-3.5 flex items-center gap-3 hover:shadow-mj-lg transition text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-[#5E2B97]">
                <Users className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-[#240E47]">
                  {t(lang, 'Family Support', 'পারিবারিক সহায়তা')}
                </p>
                <p className="text-[11px] text-gray-500">
                  {t(lang, 'Partner linking & privacy controls', 'পার্টনার লিংকিং ও গোপনীয়তা নিয়ন্ত্রণ')}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#5E2B97]" />
            </button>
          </div>
        </div>

        {/* Past Screenings History */}
        {history.length > 1 && (
          <div className="w-full mj-card rounded-3xl p-4 text-left space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#3E1C71]">
                {t(lang, 'Your Screening History', 'আপনার পূর্ববর্তী স্ক্রিনিংসমূহ')}
              </p>
              <span className="text-[11px] text-gray-500">{history.length}</span>
            </div>
            <div className="space-y-2">
              {history.slice(0, 5).map((item) => {
                const sMeta = getPhq9SeverityMeta(item.severity || computePhq9Severity(item.phq9Score), lang);
                return (
                  <div
                    key={item.id}
                    className="px-3.5 py-2.5 rounded-2xl bg-purple-50/70 border border-purple-100 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#5E2B97]" />
                      <span className="font-bold text-[#240E47]">PHQ-9: {item.phq9Score} / 27</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${sMeta.badgeBg}`}>
                        {sMeta.label}
                      </span>
                    </div>
                    <span className="text-[10px] text-gray-500">
                      {item.completedAt ? new Date(item.completedAt).toLocaleDateString() : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => navigate('/mother/screening/questions')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5E2B97] hover:underline"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t(lang, 'Take a new screening check-in', 'নতুন করে স্ক্রিনিং চেক-ইন নিন')}
        </button>
      </div>
    </MobileShell>
  );
};
