import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Eye,
  Heart,
  Info,
  MessageCircle,
  PauseCircle,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api';
import { syncScreeningToSupabase } from '../../lib/syncStore';
import { useApp } from '../../context/AppContext';
import { t } from '../../i18n/translations';
import {
  ALL_SCREENING_QUESTIONS,
  computePhq9Severity,
  getPhq9SeverityMeta,
  PHQ9_OPTIONS,
  type Phq9Severity,
  SCREENING_SECTIONS_META,
  type ScreeningSectionsData,
  type UnifiedScreeningQuestion,
} from '../../data/screeningQuiz';
import { MotherBabyIllustration } from '../../components/Artwork';
import { MobileShell } from '../../components/MobileShell';

export type ScreeningStatus = 'not_started' | 'in_progress' | 'skipped' | 'completed';

export interface ScreeningDraft {
  currentIndex: number;
  phq9Answers: Array<number | null>;
  sections: ScreeningSectionsData;
  updatedAt: string;
}

const SKIP_KEY = (userId?: string | null) => `mj_screening_skipped_${userId || 'guest'}`;
const DRAFT_KEY = (userId?: string | null) => `mj_screening_draft_v2_${userId || 'guest'}`;

export function markScreeningSkipped(userId?: string | null): void {
  try {
    localStorage.setItem(SKIP_KEY(userId), '1');
  } catch {
    // ignore storage errors
  }
}

export function clearScreeningSkipped(userId?: string | null): void {
  try {
    localStorage.removeItem(SKIP_KEY(userId));
  } catch {
    // ignore storage errors
  }
}

export function hasSkippedScreening(userId?: string | null): boolean {
  try {
    return localStorage.getItem(SKIP_KEY(userId)) === '1';
  } catch {
    return false;
  }
}

export function readScreeningDraft(userId?: string | null): ScreeningDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ScreeningDraft;
    if (!parsed || !Array.isArray(parsed.phq9Answers) || parsed.phq9Answers.length !== 9) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveScreeningDraft(userId: string | null | undefined, draft: ScreeningDraft): void {
  try {
    localStorage.setItem(DRAFT_KEY(userId), JSON.stringify(draft));
  } catch {
    // ignore storage errors
  }
}

export function clearScreeningDraft(userId?: string | null): void {
  try {
    localStorage.removeItem(DRAFT_KEY(userId));
  } catch {
    // ignore storage errors
  }
}

const DEFAULT_SECTIONS: ScreeningSectionsData = {
  q16: [],
  q21: [],
  q21Details: { name: '', dosage: '', reason: '', startedWhen: '' },
  q24Specify: '',
  q25: [],
  q27Details: '',
};

const Q9_SAFETY_MESSAGE_EN =
  'Your safety matters. Because you indicated thoughts of harming yourself or that you would be better off dead, please reach out to a qualified healthcare professional as soon as possible. If you may act on these thoughts or are in immediate danger, seek emergency assistance now. You do not have to face this alone.';

const Q9_SAFETY_MESSAGE_BN =
  'আপনার নিরাপত্তা অত্যন্ত গুরুত্বপূর্ণ। যেহেতু আপনি নিজের ক্ষতি করার বা বেঁচে না থাকার চিন্তার কথা জানিয়েছেন, অনুগ্রহ করে যত দ্রুত সম্ভব একজন যোগ্য স্বাস্থ্য বিশেষজ্ঞের সাথে যোগাযোগ করুন। আপনি যদি তাৎক্ষণিক ঝুঁকিতে থাকেন, এখনই জরুরি সহায়তা নিন। আপনাকে এটি একা মোকাবিলা করতে হবে না।';

const MANDATORY_DISCLAIMER_EN =
  'Your screening result is not a medical diagnosis. Only a qualified healthcare professional can assess your condition and determine whether further evaluation or treatment is needed.';

const MANDATORY_DISCLAIMER_BN =
  'আপনার স্ক্রিনিং ফলাফল কোনো চিকিৎসা নির্ণয় নয়। শুধুমাত্র একজন যোগ্য স্বাস্থ্য বিশেষজ্ঞ আপনার অবস্থা মূল্যায়ন করে পরবর্তী পরীক্ষা বা চিকিৎসার প্রয়োজন নির্ধারণ করতে পারেন।';

/**
 * PART 2: BEFORE YOU BEGIN SCREEN
 */
export const ScreeningIntroPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, lang } = useApp();

  const handleSkip = () => {
    clearScreeningDraft(user?.id);
    markScreeningSkipped(user?.id);
    navigate('/mother/home', { replace: true });
  };

  return (
    <MobileShell showBack onBack={() => navigate('/mother/home')} title="Matri-Jotno" maxWidth="medium">
      <div className="px-4 sm:px-6 pt-5 pb-12 flex flex-col items-center text-center">
        <div className="w-28 h-28 rounded-full bg-white/85 shadow-mj flex items-center justify-center overflow-hidden border-4 border-white">
          <MotherBabyIllustration className="w-24 h-24" />
        </div>

        <p className="text-[11px] font-extrabold tracking-[0.2em] text-[#784BA8] uppercase mt-4">
          MATRI-JOTNO
        </p>
        <h1 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#240E47] mt-1 leading-tight">
          {t(lang, 'MATERNAL MENTAL HEALTH SCREENING QUIZ', 'মাতৃ মানসিক স্বাস্থ্য যাচাইকরণ প্রশ্নাবলি')}
        </h1>
        <p className="text-xs sm:text-sm font-semibold text-[#5E2B97] mt-1">
          {t(lang, 'A confidential screening questionnaire for mothers', 'মায়েদের জন্য একটি গোপনীয় যাচাইকরণ প্রশ্নাবলি')}
        </p>

        <div className="w-full space-y-3.5 mt-5 text-left">
          {/* Before You Begin */}
          <div className="mj-card rounded-3xl p-5 space-y-2">
            <h2 className="font-sans text-base font-bold text-[#240E47]">
              {t(lang, 'Before You Begin', 'শুরু করার আগে')}
            </h2>
            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
              {t(
                lang,
                'This questionnaire helps us understand your emotional well-being, mental health history and circumstances that may affect your mental health.',
                'এই প্রশ্নাবলি আমাদের আপনার মানসিক সুস্থতা, পূর্ববর্তী মানসিক স্বাস্থ্যের ইতিহাস এবং আপনার মানসিক স্বাস্থ্যে প্রভাব ফেলা পরিস্থিতিগুলো বুঝতে সাহায্য করে।'
              )}
            </p>
            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
              {t(
                lang,
                'Your answers will help healthcare professionals understand your needs and determine whether further assessment or support may be helpful.',
                'আপনার উত্তরগুলো স্বাস্থ্য বিশেষজ্ঞদের আপনার প্রয়োজন বুঝতে এবং আরও মূল্যায়ন বা সহায়তা প্রয়োজন কিনা তা নির্ধারণ করতে সাহায্য করবে।'
              )}
            </p>
          </div>

          {/* Understanding the Answer Options */}
          <div className="mj-card-soft rounded-3xl p-5 space-y-4">
            <h2 className="font-sans text-base font-bold text-[#3E1C71]">
              {t(lang, 'Understanding the Answer Options', 'উত্তরের বিকল্পগুলো বুঝে নিন')}
            </h2>

            {/* Section A Table */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#240E47]">
                {t(lang, 'For Section A – PHQ-9 (Depression Screening)', 'বিভাগ ক – PHQ-9 (বিষণ্ণতা যাচাইকরণ)')}
              </p>
              <p className="text-xs text-gray-600">
                {t(
                  lang,
                  'Choose how frequently you experienced each problem during the last 2 weeks.',
                  'গত ২ সপ্তাহে প্রতিটি সমস্যা আপনি কত ঘন ঘন অনুভব করেছেন তা বেছে নিন।'
                )}
              </p>
              <div className="overflow-x-auto rounded-2xl border border-purple-200/80 bg-white/90">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-purple-50 text-[#3E1C71] border-b border-purple-100">
                      <th className="py-2 px-3 font-bold">{t(lang, 'Option', 'বিকল্প')}</th>
                      <th className="py-2 px-3 font-bold">{t(lang, 'Meaning', 'অর্থ')}</th>
                      <th className="py-2 px-3 font-bold text-center">{t(lang, 'Score', 'স্কোর')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-100/70 text-gray-700">
                    {PHQ9_OPTIONS.map((opt) => (
                      <tr key={opt.value}>
                        <td className="py-2 px-3 font-semibold text-[#240E47]">
                          {lang === 'bn' ? opt.bn : opt.en}
                        </td>
                        <td className="py-2 px-3">{lang === 'bn' ? opt.meaningBn : opt.meaningEn}</td>
                        <td className="py-2 px-3 text-center font-bold text-[#5E2B97]">{opt.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section B */}
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[#240E47]">
                {t(lang, 'For Section B – Functional Difficulty', 'বিভাগ খ – দৈনন্দিন কাজের অসুবিধা')}
              </p>
              <p className="text-xs text-gray-600">
                {t(
                  lang,
                  'Choose how much the problems affected your everyday life.',
                  'সমস্যাগুলো আপনার দৈনন্দিন জীবনে কতটা প্রভাব ফেলেছে তা বেছে নিন।'
                )}
              </p>
              <ul className="space-y-1 text-xs text-gray-700 pl-1">
                <li>• <strong>Not difficult at all:</strong> No significant difficulty with daily activities.</li>
                <li>• <strong>Somewhat difficult:</strong> A little difficulty with daily activities.</li>
                <li>• <strong>Very difficult:</strong> Considerable difficulty with daily activities.</li>
                <li>• <strong>Extremely difficult:</strong> Severe difficulty carrying out daily activities.</li>
              </ul>
            </div>

            {/* Sections C–G */}
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#240E47]">
                {t(lang, 'For Sections C–G', 'বিভাগ গ–ছ এর জন্য')}
              </p>
              <p className="text-xs text-gray-700 leading-relaxed">
                {t(
                  lang,
                  'Read each question carefully and select the answer that best describes your situation. Some questions allow multiple answers.',
                  'প্রতিটি প্রশ্ন মনোযোগ দিয়ে পড়ুন এবং আপনার পরিস্থিতির সাথে সবচেয়ে মানানসই উত্তরটি বেছে নিন। কিছু প্রশ্নে একাধিক উত্তর দেওয়া যাবে।'
                )}
              </p>
              <p className="text-xs text-gray-700">
                {t(
                  lang,
                  'You may select "Prefer not to answer" where available.',
                  'যেখানে বিকল্প আছে সেখানে আপনি "উত্তর দিতে ইচ্ছুক নই" বেছে নিতে পারবেন।'
                )}
              </p>
            </div>
          </div>

          {/* Privacy Notice (PART 9) */}
          <div className="mj-card rounded-2xl p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#5E2B97] shrink-0 mt-0.5" />
            <div className="text-xs text-gray-700 leading-relaxed space-y-1">
              <p className="font-bold text-[#240E47]">
                {t(lang, 'Privacy & Confidentiality Notice', 'গোপনীয়তা ও সুরক্ষা বিজ্ঞপ্তি')}
              </p>
              <p>
                {t(
                  lang,
                  'Your screening answers remain strictly private. Individual answers and mental health history are never exposed to Father Mode and are never used for advertising or unrelated purposes. Only healthcare professionals you explicitly authorize may review your record.',
                  'আপনার স্ক্রিনিং উত্তরগুলো সম্পূর্ণ গোপন থাকে। ব্যক্তিগত উত্তর কখনো ফাদার মোডে দেখানো হয় না এবং বিজ্ঞাপন বা অন্য কোনো উদ্দেশ্যে ব্যবহার করা হয় না।'
                )}{' '}
                <button
                  type="button"
                  onClick={() => navigate('/legal?tab=privacy')}
                  className="font-bold text-[#5E2B97] underline"
                >
                  {t(lang, 'Read Privacy Policy', 'গোপনীয়তা নীতিমালা পড়ুন')}
                </button>
              </p>
            </div>
          </div>

          {/* Reassuring Note (Verbatim per Part 2) */}
          <div className="p-4 rounded-2xl bg-purple-100/70 border border-purple-200/80 text-center">
            <p className="text-xs sm:text-sm font-semibold italic text-[#3E1C71]">
              “{t(
                lang,
                'Take your time. There are no right or wrong answers. You can pause whenever you need to.',
                'সময় নিয়ে উত্তর দিন। এখানে কোনো সঠিক বা ভুল উত্তর নেই। প্রয়োজন হলে যেকোনো সময় বিরতি নিতে পারবেন।'
              )}”
            </p>
          </div>
        </div>

        {/* Exact 2 Buttons (No repeated skip buttons, no skip confirmation modal) */}
        <div className="w-full space-y-2.5 mt-6">
          <button
            type="button"
            onClick={() => navigate('/mother/screening/questions')}
            className="w-full mj-btn-primary py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2"
          >
            {t(lang, 'Begin Screening', 'স্ক্রিনিং শুরু করুন')}
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="w-full py-3 rounded-2xl bg-white/90 hover:bg-purple-50 border border-purple-200 text-xs sm:text-sm font-semibold text-[#5E2B97] transition"
          >
            {t(lang, 'Skip for Now', 'এখন স্কিপ করুন')}
          </button>
        </div>
      </div>
    </MobileShell>
  );
};

function formatAnswerSummary(
  q: UnifiedScreeningQuestion,
  phq9Answers: Array<number | null>,
  sections: ScreeningSectionsData
): string {
  if (q.type === 'phq9') {
    const v = phq9Answers[q.index];
    if (v === null || v === undefined) return 'Not answered';
    const opt = PHQ9_OPTIONS.find((o) => o.value === v);
    return opt ? opt.labelEn : String(v);
  }
  const raw = (sections as Record<string, unknown>)[q.id];
  if (Array.isArray(raw)) {
    if (raw.length === 0) return 'Not answered';
    const joined = raw.join(', ');
    if (q.id === 'q21' && sections.q21Details) {
      const d = sections.q21Details;
      const parts = [
        d.name && `Medication: ${d.name}`,
        d.dosage && `Dosage: ${d.dosage}`,
        d.reason && `Reason: ${d.reason}`,
        d.startedWhen && `Started: ${d.startedWhen}`,
      ].filter(Boolean);
      return parts.length > 0 ? `${joined} (${parts.join(' · ')})` : joined;
    }
    return joined;
  }
  if (typeof raw === 'string' && raw.trim()) {
    if (q.id === 'q24' && raw === 'Yes.' && sections.q24Specify?.trim()) {
      return `${raw} (${sections.q24Specify.trim()})`;
    }
    if (q.id === 'q27' && raw === 'Yes.' && sections.q27Details?.trim()) {
      return `${raw} (${sections.q27Details.trim()})`;
    }
    return raw;
  }
  return 'Not answered';
}

/**
 * PART 3, 4 & 5: ONE-QUESTION-AT-A-TIME SCREENING INTERFACE (Q1–Q30) + REVIEW & SUBMIT SCREEN
 */
export const ScreeningQuestionsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, lang, setHasCompletedScreening } = useApp();

  const startFresh = Boolean((location.state as { fresh?: boolean } | null)?.fresh);
  const existingDraft = startFresh ? null : readScreeningDraft(user?.id);

  const [qIndex, setQIndex] = useState<number>(existingDraft?.currentIndex ?? 0);
  const [phq9Answers, setPhq9Answers] = useState<Array<number | null>>(
    existingDraft?.phq9Answers ?? Array(9).fill(null)
  );
  const [sections, setSections] = useState<ScreeningSectionsData>(
    existingDraft?.sections ?? { ...DEFAULT_SECTIONS }
  );
  const [phase, setPhase] = useState<'questions' | 'review'>('questions');
  const [showAnswerReview, setShowAnswerReview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Auto-save progress on every answer or navigation so zero answers are ever lost
  useEffect(() => {
    const hasAnyAnswer =
      phq9Answers.some((v) => v !== null) ||
      Object.entries(sections).some(([k, v]) => {
        if (k === 'q21Details') {
          const d = v as ScreeningSectionsData['q21Details'];
          return Boolean(d && (d.name || d.dosage || d.reason || d.startedWhen));
        }
        if (Array.isArray(v)) return v.length > 0;
        return typeof v === 'string' && v.trim().length > 0;
      });

    if (hasAnyAnswer || qIndex > 0) {
      clearScreeningSkipped(user?.id);
      saveScreeningDraft(user?.id, {
        currentIndex: qIndex,
        phq9Answers,
        sections,
        updatedAt: new Date().toISOString(),
      });
    }
  }, [qIndex, phq9Answers, sections, user?.id]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [qIndex, phase]);

  const currentQ = ALL_SCREENING_QUESTIONS[qIndex];
  const currentSec = SCREENING_SECTIONS_META[currentQ.section];
  const progressPct = Math.round(((qIndex + 1) / 30) * 100);

  const isCurrentAnswered = (): boolean => {
    if (currentQ.type === 'phq9') {
      return phq9Answers[currentQ.index] !== null;
    }
    if (currentQ.type === 'multi') {
      const arr = (sections as Record<string, unknown>)[currentQ.id];
      return Array.isArray(arr) && arr.length > 0;
    }
    const val = (sections as Record<string, unknown>)[currentQ.id];
    return typeof val === 'string' && val.trim().length > 0;
  };

  const handlePhq9Select = (val: number) => {
    setPhq9Answers((prev) => {
      const next = [...prev];
      next[currentQ.index] = val;
      return next;
    });
    setError('');
  };

  const handleSingleSelect = (val: string) => {
    setSections((prev) => ({ ...prev, [currentQ.id]: val }));
    setError('');
  };

  const handleMultiToggle = (optValue: string, isExclusive?: boolean) => {
    setSections((prev) => {
      const current = Array.isArray((prev as Record<string, unknown>)[currentQ.id])
        ? ([...((prev as Record<string, unknown>)[currentQ.id] as string[])] as string[])
        : [];
      const exclusiveVals = currentQ.options.filter((o) => o.exclusive).map((o) => o.value);

      if (current.includes(optValue)) {
        return { ...prev, [currentQ.id]: current.filter((v) => v !== optValue) };
      }
      if (isExclusive) {
        return { ...prev, [currentQ.id]: [optValue] };
      }
      const cleaned = current.filter((v) => !exclusiveVals.includes(v));
      return { ...prev, [currentQ.id]: [...cleaned, optValue] };
    });
    setError('');
  };

  const handleNext = () => {
    if (!isCurrentAnswered()) {
      setError(
        t(
          lang,
          'Please select an answer before continuing.',
          'এগিয়ে যাওয়ার আগে অনুগ্রহ করে একটি উত্তর নির্বাচন করুন।'
        )
      );
      return;
    }
    setError('');
    if (qIndex < ALL_SCREENING_QUESTIONS.length - 1) {
      setQIndex(qIndex + 1);
    } else {
      setPhase('review');
    }
  };

  const handlePrevious = () => {
    setError('');
    if (qIndex > 0) {
      setQIndex(qIndex - 1);
    } else {
      navigate('/mother/screening/intro');
    }
  };

  const handlePauseToDashboard = () => {
    saveScreeningDraft(user?.id, {
      currentIndex: qIndex,
      phq9Answers,
      sections,
      updatedAt: new Date().toISOString(),
    });
    clearScreeningSkipped(user?.id);
    navigate('/mother/home');
  };

  const handleSubmitScreening = async () => {
    if (phq9Answers.some((v) => v === null)) {
      setError(
        t(
          lang,
          'Please complete all Section A (Q1–Q9) questions before submitting.',
          'জমা দেওয়ার আগে অনুগ্রহ করে বিভাগ ক (Q1–Q9)-এর সব প্রশ্ন সম্পন্ন করুন।'
        )
      );
      const firstMissing = phq9Answers.findIndex((v) => v === null);
      setQIndex(firstMissing >= 0 ? firstMissing : 0);
      setPhase('questions');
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
        phq9Answers: number[];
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

      clearScreeningDraft(user?.id);
      clearScreeningSkipped(user?.id);
      setHasCompletedScreening(true);
      navigate('/mother/screening/report', { state: result, replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save screening responses.');
    } finally {
      setSubmitting(false);
    }
  };

  // PART 5: QUESTIONNAIRE COMPLETION / REVIEW SCREEN
  if (phase === 'review') {
    const q9Positive = (phq9Answers[8] ?? 0) > 0;
    return (
      <MobileShell
        showBack
        onBack={() => {
          setPhase('questions');
          setQIndex(29);
        }}
        title="Matri-Jotno"
        maxWidth="medium"
      >
        <div className="px-4 sm:px-6 pt-6 pb-12 space-y-5">
          <div className="mj-card rounded-3xl p-6 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#240E47]">
              {t(lang, 'You have completed your screening questionnaire.', 'আপনি আপনার স্ক্রিনিং প্রশ্নাবলি সম্পন্ন করেছেন।')}
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
              {t(
                lang,
                'Thank you for sharing your experiences with Matrijo. Your responses will help healthcare professionals better understand your emotional well-being.',
                'মাতৃ যত্নের সাথে আপনার অভিজ্ঞতা ভাগ করে নেওয়ার জন্য ধন্যবাদ। আপনার উত্তরগুলো স্বাস্থ্য বিশেষজ্ঞদের আপনার মানসিক সুস্থতা বুঝতে সাহায্য করবে।'
              )}
            </p>

            {error && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 text-left">
                {error}
              </div>
            )}

            {/* Immediate Q9 safety banner even before final submit */}
            {q9Positive && (
              <div className="p-4 rounded-2xl bg-[#3E1C71] text-white text-left space-y-2 shadow-mj">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <AlertTriangle className="w-4 h-4" />
                  {t(lang, 'Immediate Safety Support', 'তাৎক্ষণিক নিরাপত্তা সহায়তা')}
                </div>
                <p className="text-xs text-purple-100 leading-relaxed">
                  {t(lang, Q9_SAFETY_MESSAGE_EN, Q9_SAFETY_MESSAGE_BN)}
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

            {/* Exact 3 Buttons per Part 5 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3">
              <button
                type="button"
                onClick={() => setShowAnswerReview((v) => !v)}
                className="py-3 px-4 rounded-2xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-xs font-bold text-[#3E1C71] flex items-center justify-center gap-1.5 transition"
              >
                <Eye className="w-4 h-4" />
                {t(lang, 'Review My Answers', 'আমার উত্তরগুলো দেখুন')}
              </button>

              <button
                type="button"
                onClick={() => {
                  setPhase('questions');
                  setQIndex(0);
                }}
                className="py-3 px-4 rounded-2xl bg-white hover:bg-purple-50 border border-purple-200 text-xs font-bold text-[#5E2B97] flex items-center justify-center gap-1.5 transition"
              >
                <Edit3 className="w-4 h-4" />
                {t(lang, 'Edit Answers', 'উত্তর পরিবর্তন করুন')}
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitScreening}
                className="mj-btn-primary py-3 px-4 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {submitting
                  ? t(lang, 'Submitting...', 'জমা দেওয়া হচ্ছে...')
                  : t(lang, 'Submit Screening', 'স্ক্রিনিং জমা দিন')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Expandable Full Q1–Q30 Answer Review with Jump-to-Edit */}
          {showAnswerReview && (
            <div className="mj-card rounded-3xl p-5 space-y-3">
              <h2 className="font-sans text-sm font-bold text-[#240E47]">
                {t(lang, 'Your Responses (Q1–Q30)', 'আপনার উত্তরসমূহ (Q1–Q30)')}
              </h2>
              <div className="space-y-2">
                {ALL_SCREENING_QUESTIONS.map((q) => (
                  <div
                    key={q.id}
                    className="p-3 rounded-2xl bg-purple-50/60 border border-purple-100 flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-bold text-[#3E1C71]">
                        {q.num}. {lang === 'bn' ? q.bn : q.en}
                      </p>
                      <p className="text-gray-700">
                        {formatAnswerSummary(q, phq9Answers, sections)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setQIndex(q.index);
                        setPhase('questions');
                      }}
                      className="px-2.5 py-1 rounded-xl bg-white border border-purple-200 text-[11px] font-bold text-[#5E2B97] hover:bg-purple-50 shrink-0"
                    >
                      {t(lang, 'Edit', 'পরিবর্তন')}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </MobileShell>
    );
  }

  // Current question state helpers
  const phq9Val = currentQ.type === 'phq9' ? phq9Answers[currentQ.index] : null;
  const singleVal =
    currentQ.type === 'single' ? ((sections as Record<string, unknown>)[currentQ.id] as string | undefined) : undefined;
  const multiVal =
    currentQ.type === 'multi' && Array.isArray((sections as Record<string, unknown>)[currentQ.id])
      ? ((sections as Record<string, unknown>)[currentQ.id] as string[])
      : [];

  const showMedDetails =
    currentQ.conditional === 'medication_details' && multiVal.some((v) => v.startsWith('Yes,'));
  const showMedicalSpecify = currentQ.conditional === 'medical_specify' && singleVal === 'Yes.';
  const showAdditionalNotes = currentQ.conditional === 'additional_notes' && singleVal === 'Yes.';
  const showQ9SafetyAlert = currentQ.isSafetyQuestion && phq9Val !== null && phq9Val > 0;
  const showQ25UnsafeAlert =
    currentQ.id === 'q25' && multiVal.includes('Domestic violence or feeling unsafe.');

  return (
    <MobileShell showBack onBack={handlePrevious} title="Matri-Jotno" maxWidth="medium">
      <div className="px-4 sm:px-6 pt-5 pb-12 space-y-5">
        {/* Progress Header (Example: Question 1 of 30 · Section A: Depression Screening) */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold text-[#5E2B97]">
                {t(lang, `Question ${qIndex + 1} of 30`, `প্রশ্ন ${qIndex + 1} / ৩০`)}
              </p>
              <p className="text-xs font-semibold text-[#784BA8] mt-0.5">
                {lang === 'bn' ? currentSec.shortBn : currentSec.shortEn}
              </p>
            </div>
            <button
              type="button"
              onClick={handlePauseToDashboard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 border border-purple-200 text-[11px] font-bold text-[#5E2B97] hover:bg-purple-50 transition"
            >
              <PauseCircle className="w-3.5 h-3.5" />
              {t(lang, 'Pause & Save', 'বিরতি ও সংরক্ষণ')}
            </button>
          </div>

          <div className="w-full h-2.5 rounded-full bg-purple-200/70 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#5E2B97] to-[#9F74D1] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Section A instructions banner (not counted as a question) */}
        {currentQ.section === 'A' && currentSec.instructionsEn && (
          <div className="mj-card-soft rounded-2xl px-4 py-3 text-xs text-[#3E1C71] font-medium">
            {lang === 'bn' ? currentSec.instructionsBn : currentSec.instructionsEn}
          </div>
        )}

        {/* Single Question Card */}
        <div className="mj-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <span className="inline-block px-2.5 py-1 rounded-xl bg-[#EDE2FA] text-[#4A2574] text-xs font-extrabold">
              {currentQ.num}
            </span>
            <h2 className="font-sans text-lg sm:text-xl font-bold text-[#240E47] leading-snug">
              {currentQ.num}. {lang === 'bn' ? currentQ.bn : currentQ.en}
            </h2>
            {(currentQ.noteEn || currentQ.noteBn) && (
              <p className="text-xs italic text-[#784BA8]">
                {lang === 'bn' ? currentQ.noteBn : currentQ.noteEn}
              </p>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {/* Radio buttons (single/phq9) or Checkboxes (multi) */}
          <div className="space-y-2.5" role={currentQ.type === 'multi' ? 'group' : 'radiogroup'}>
            {currentQ.options.map((opt) => {
              const isSelected =
                currentQ.type === 'phq9'
                  ? phq9Val === opt.score
                  : currentQ.type === 'multi'
                  ? multiVal.includes(opt.value)
                  : singleVal === opt.value;

              return (
                <button
                  key={opt.value}
                  type="button"
                  role={currentQ.type === 'multi' ? 'checkbox' : 'radio'}
                  aria-checked={isSelected}
                  onClick={() => {
                    if (currentQ.type === 'phq9' && opt.score !== undefined) {
                      handlePhq9Select(opt.score);
                    } else if (currentQ.type === 'multi') {
                      handleMultiToggle(opt.value, opt.exclusive);
                    } else {
                      handleSingleSelect(opt.value);
                    }
                  }}
                  className={`w-full p-3.5 sm:p-4 rounded-2xl border text-left transition flex items-center gap-3 ${
                    isSelected
                      ? 'bg-[#EDE2FA] border-[#5E2B97] text-[#240E47] shadow-sm'
                      : 'bg-white/95 border-purple-100 hover:border-purple-300 text-gray-800'
                  }`}
                >
                  <span
                    className={`w-5 h-5 ${
                      currentQ.type === 'multi' ? 'rounded-md' : 'rounded-full'
                    } border-2 flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-[#5E2B97] bg-[#5E2B97] text-white' : 'border-purple-300'
                    }`}
                  >
                    {isSelected &&
                      (currentQ.type === 'multi' ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-white" />
                      ))}
                  </span>
                  <span className="text-sm font-medium leading-snug">
                    {lang === 'bn' ? opt.bn : opt.en}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Conditional Q21: Four medication detail fields */}
          {showMedDetails && (
            <div className="mt-3 p-4 rounded-2xl bg-purple-50/80 border border-purple-200/80 space-y-2.5">
              <p className="text-xs font-bold text-[#3E1C71]">
                {t(lang, 'If yes, provide the following information:', 'হ্যাঁ হলে, নিচের তথ্যগুলো দিন:')}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  placeholder={t(lang, 'Medication name.', 'ওষুধের নাম।')}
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
                  className="px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
                <input
                  type="text"
                  placeholder={t(lang, 'Dosage.', 'মাত্রা।')}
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
                  className="px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
                <input
                  type="text"
                  placeholder={t(lang, 'Reason for taking it.', 'গ্রহণের কারণ।')}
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
                  className="px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
                <input
                  type="text"
                  placeholder={t(lang, 'When you started taking it.', 'কবে শুরু করেছেন।')}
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
                  className="px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
              </div>
            </div>
          )}

          {/* Conditional Q24: If yes, please specify */}
          {showMedicalSpecify && (
            <div className="mt-2 space-y-1.5">
              <label className="block text-xs font-bold text-[#3E1C71]">
                {t(lang, 'If yes, please specify:', 'হ্যাঁ হলে, অনুগ্রহ করে উল্লেখ করুন:')}
              </label>
              <input
                type="text"
                placeholder={t(lang, 'Optional details...', 'ঐচ্ছিক বিবরণ...')}
                value={sections.q24Specify || ''}
                onChange={(e) => setSections((prev) => ({ ...prev, q24Specify: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-purple-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
          )}

          {/* Conditional Q27: Optional text field */}
          {showAdditionalNotes && (
            <div className="mt-2 space-y-1.5">
              <label className="block text-xs font-bold text-[#3E1C71]">
                {t(
                  lang,
                  'Share anything else about your current circumstances or emotional challenges (optional):',
                  'আপনার বর্তমান পরিস্থিতি বা মানসিক চ্যালেঞ্জ সম্পর্কে আর কিছু লিখুন (ঐচ্ছিক):'
                )}
              </label>
              <textarea
                rows={4}
                placeholder={t(lang, 'Write freely here...', 'নিশ্চিন্তে এখানে লিখুন...')}
                value={sections.q27Details || ''}
                onChange={(e) => setSections((prev) => ({ ...prev, q27Details: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-purple-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
          )}
        </div>

        {/* IMMEDIATE Q9 SAFETY SUPPORT MESSAGE (Do not wait for final PHQ-9 severity) */}
        {showQ9SafetyAlert && (
          <div className="rounded-3xl p-4 sm:p-5 bg-[#3E1C71] text-white space-y-2.5 shadow-mj">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
              <AlertTriangle className="w-4 h-4" />
              {t(lang, 'Immediate Safety & Support', 'তাৎক্ষণিক নিরাপত্তা ও সহায়তা')}
            </div>
            <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">
              {t(lang, Q9_SAFETY_MESSAGE_EN, Q9_SAFETY_MESSAGE_BN)}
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
              <button
                type="button"
                onClick={() => navigate('/mother/support')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/40 border border-purple-300/40"
              >
                <MessageCircle className="w-3.5 h-3.5" /> {t(lang, 'Find a Specialist', 'বিশেষজ্ঞ খুঁজুন')}
              </button>
            </div>
          </div>
        )}

        {/* Q25 Domestic Violence / Unsafe Immediate Helpline */}
        {showQ25UnsafeAlert && (
          <div className="rounded-3xl p-4 bg-[#3E1C71] text-white space-y-2 shadow-mj">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
              <ShieldAlert className="w-4 h-4" />
              {t(lang, 'Confidential Safety Helplines', 'গোপনীয় নিরাপত্তা হেল্পলাইন')}
            </div>
            <p className="text-xs text-purple-100 leading-relaxed">
              {t(
                lang,
                'Your safety matters. Confidential 24/7 assistance is available if you feel unsafe at home:',
                'আপনার নিরাপত্তা সবচেয়ে গুরুত্বপূর্ণ। বাসায় অনিরাপদ বোধ করলে ২৪/৭ গোপনীয় সহায়তা পাওয়া যায়:'
              )}
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
              <a href="tel:999" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#240E47]">
                <PhoneCall className="w-3.5 h-3.5" /> 999 Emergency
              </a>
              <a href="tel:109" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/40 border border-purple-300/40">
                <PhoneCall className="w-3.5 h-3.5" /> 109 Women & Children Helpline
              </a>
            </div>
          </div>
        )}

        {/* Previous / Next Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={handlePrevious}
            className="py-3.5 rounded-2xl bg-white border border-purple-200 text-sm font-semibold text-[#5E2B97] flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            {t(lang, 'Previous', 'পূর্ববর্তী')}
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="mj-btn-primary py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-1.5"
          >
            {qIndex === 29 ? t(lang, 'Finish & Review', 'সম্পন্ন ও পর্যালোচনা') : t(lang, 'Next', 'পরবর্তী')}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <p className="text-center text-[11px] italic text-gray-500">
          {t(
            lang,
            'Your progress is automatically saved. You can pause and resume anytime from your dashboard.',
            'আপনার উত্তর স্বয়ংক্রিয়ভাবে সংরক্ষিত হচ্ছে। যেকোনো সময় বিরতি নিয়ে পরে ড্যাশবোর্ড থেকে চালিয়ে যেতে পারবেন।'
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
  phq9Answers?: number[];
  sections?: ScreeningSectionsData;
  completedAt?: string;
}

const PHQ9_BANDS: Array<{ range: string; labelEn: string; labelBn: string; key: Phq9Severity }> = [
  { range: '0–4', labelEn: 'Minimal', labelBn: 'ন্যূনতম', key: 'minimal' },
  { range: '5–9', labelEn: 'Mild', labelBn: 'মৃদু', key: 'mild' },
  { range: '10–14', labelEn: 'Moderate', labelBn: 'মাঝারি', key: 'moderate' },
  { range: '15–19', labelEn: 'Moderately severe', labelBn: 'মাঝারি-তীব্র', key: 'moderately_severe' },
  { range: '20–27', labelEn: 'Severe', labelBn: 'তীব্র', key: 'severe' },
];

/**
 * PART 6: SCREENING RESULTS PAGE
 */
export const ScreeningReportPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, lang } = useApp();
  const navState = (location.state || null) as StoredScreening | null;

  const [report, setReport] = useState<StoredScreening | null>(navState);
  const [loading, setLoading] = useState(!navState);

  useEffect(() => {
    let active = true;
    apiFetch<{ screening: StoredScreening | null }>('/api/mother/screening/latest')
      .then((d) => {
        if (active && d.screening) setReport(d.screening);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <MobileShell showBack onBack={() => navigate('/mother/home')} title="Matri-Jotno" maxWidth="medium">
        <div className="px-5 py-16 text-center text-sm font-semibold text-[#5E2B97]">
          {t(lang, 'Loading your screening summary...', 'আপনার স্ক্রিনিং প্রতিবেদন লোড হচ্ছে...')}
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
            {t(lang, 'No completed screening yet', 'এখনো কোনো স্ক্রিনিং সম্পন্ন হয়নি')}
          </h1>
          <p className="text-xs text-gray-600 max-w-sm mx-auto">
            {t(
              lang,
              'Your screening is available whenever you feel ready.',
              'যখনই আপনি প্রস্তুত মনে করবেন, স্ক্রিনিংটি নিতে পারবেন।'
            )}
          </p>
          <button
            type="button"
            onClick={() => navigate('/mother/screening/intro')}
            className="mj-btn-primary px-6 py-3 rounded-2xl text-sm font-bold inline-flex items-center gap-2"
          >
            {t(lang, 'Start Screening', 'স্ক্রিনিং শুরু করুন')}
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
  const completedDateStr = report.completedAt
    ? new Date(report.completedAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : new Date().toLocaleDateString();
  const firstName = (user?.full_name || 'Mama').split(' ')[0];
  const secData = (report.sections || {}) as ScreeningSectionsData;

  const sectionGroups: Array<{ id: 'C' | 'D' | 'E' | 'F' | 'G'; label: string }> = [
    { id: 'C', label: t(lang, 'Section C: Previous Mental Health History', 'বিভাগ গ: পূর্ববর্তী মানসিক স্বাস্থ্যের ইতিহাস') },
    { id: 'D', label: t(lang, 'Section D: Substance-Use History', 'বিভাগ ঘ: পদার্থ ব্যবহারের ইতিহাস') },
    { id: 'E', label: t(lang, 'Section E: Medication and Medical History', 'বিভাগ ঙ: ওষুধ ও চিকিৎসার ইতিহাস') },
    { id: 'F', label: t(lang, 'Section F: Environmental and Psychosocial Factors', 'বিভাগ চ: পারিবারিক ও সামাজিক পরিস্থিতি') },
    { id: 'G', label: t(lang, 'Section G: Additional Postpartum Information', 'বিভাগ ছ: প্রসবোত্তর অতিরিক্ত তথ্য') },
  ];

  return (
    <MobileShell showBack onBack={() => navigate('/mother/home')} title="Matri-Jotno" maxWidth="medium">
      <div className="px-4 sm:px-6 pt-6 pb-12 space-y-5">
        {/* Header */}
        <div className="text-center space-y-1">
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            {t(lang, 'YOUR SCREENING SUMMARY', 'আপনার স্ক্রিনিং সারসংক্ষেপ')}
          </p>
          <h1 className="font-sans text-2xl sm:text-3xl font-bold text-[#240E47]">
            {t(lang, `Thank you, ${firstName}`, `ধন্যবাদ, ${firstName}`)}
          </h1>
          <p className="text-xs text-gray-500 inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#784BA8]" />
            {t(lang, 'Completed on', 'সম্পন্ন হওয়ার তারিখ')}: <strong>{completedDateStr}</strong>
          </p>
        </div>

        {/* CRITICAL Q9 SAFETY BANNER FIRST — NEVER dismissed by overall PHQ-9 score */}
        {selfHarmFlag && (
          <div className="w-full p-4 sm:p-5 rounded-3xl bg-[#3E1C71] text-white text-left space-y-2.5 shadow-mj border-2 border-amber-300/60">
            <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-amber-300">
              <AlertTriangle className="w-4 h-4" />
              {t(lang, 'Immediate Safety Support · Flagged for Clinical Review', 'তাৎক্ষণিক নিরাপত্তা সহায়তা · ক্লিনিক্যাল পর্যালোচনার জন্য চিহ্নিত')}
            </div>
            <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">
              {t(lang, Q9_SAFETY_MESSAGE_EN, Q9_SAFETY_MESSAGE_BN)}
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
              <button
                type="button"
                onClick={() => navigate('/mother/support')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/40 border border-purple-300/40"
              >
                <MessageCircle className="w-3.5 h-3.5" /> {t(lang, 'Consult a Specialist', 'বিশেষজ্ঞের পরামর্শ নিন')}
              </button>
            </div>
          </div>
        )}

        {/* Q25 Unsafe / Domestic Violence Helpline Banner */}
        {unsafeFlag && (
          <div className="w-full p-4 rounded-3xl bg-[#3E1C71] text-white text-left space-y-2 shadow-mj">
            <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-amber-300">
              <ShieldAlert className="w-4 h-4" />
              {t(lang, 'Confidential Safety & Support Resources', 'গোপনীয় নিরাপত্তা সহায়তা')}
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <a href="tel:999" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#240E47]">
                <PhoneCall className="w-3.5 h-3.5" /> 999 Emergency
              </a>
              <a href="tel:109" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/40 border border-purple-300/40">
                <PhoneCall className="w-3.5 h-3.5" /> 109 Women & Children Helpline
              </a>
            </div>
          </div>
        )}

        {/* PHQ-9 Score + Severity Card */}
        <div className="mj-card rounded-3xl p-5 sm:p-6 flex flex-col items-center text-center space-y-3">
          <div className="w-40 h-40 rounded-full border-[10px] border-[#6A3AA8] bg-white shadow-mj flex flex-col items-center justify-center p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#784BA8]">PHQ-9 Score</span>
            <span className="font-sans text-3xl font-extrabold text-[#240E47] leading-none mt-1">
              {score}
              <span className="text-sm font-semibold text-gray-400"> / 27</span>
            </span>
            <span className={`mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeBg}`}>
              {meta.label}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 max-w-md leading-relaxed">{meta.summary}</p>

          {/* Exact Scoring Table */}
          <div className="w-full pt-2 space-y-2 text-left">
            <p className="text-[11px] font-bold text-[#3E1C71]">
              {t(lang, 'PHQ-9 Symptom Severity Reference (Q1–Q9 Only)', 'PHQ-9 লক্ষণের মাত্রা নির্দেশিকা (শুধুমাত্র Q1–Q9)')}
            </p>
            <div className="grid grid-cols-5 gap-1.5 text-center">
              {PHQ9_BANDS.map((b) => {
                const active = b.key === severity;
                return (
                  <div
                    key={b.key}
                    className={`p-2 rounded-xl border text-[10px] ${
                      active
                        ? 'bg-[#5E2B97] text-white border-[#5E2B97] font-bold shadow-sm'
                        : 'bg-purple-50/70 border-purple-100 text-gray-600'
                    }`}
                  >
                    <p className="font-extrabold">{b.range}</p>
                    <p className="truncate mt-0.5">{lang === 'bn' ? b.labelBn : b.labelEn}</p>
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-gray-500">
              {t(
                lang,
                'These categories indicate symptom severity, not a confirmed diagnosis.',
                'এই বিভাগগুলো লক্ষণের মাত্রা নির্দেশ করে, নিশ্চিত রোগ নির্ণয় নয়।'
              )}
            </p>
          </div>
        </div>

        {/* Section B: Functional Difficulty (Q10) */}
        <div className="mj-card-soft rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <p className="font-bold text-[#3E1C71]">
              {t(lang, 'Functional Difficulty (Q10)', 'দৈনন্দিন কাজের অসুবিধা (Q10)')}
            </p>
            <p className="text-[11px] text-gray-500">
              {t(lang, 'Not included in the PHQ-9 score.', 'PHQ-9 স্কোরে অন্তর্ভুক্ত নয়।')}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-white border border-purple-200 font-bold text-[#240E47]">
            {report.functionalDifficulty || secData.q10 || t(lang, 'Not answered', 'উত্তর দেওয়া হয়নি')}
          </span>
        </div>

        {/* Q15 Further Professional Assessment Flag (Non-Diagnostic) */}
        {bipolarFlag && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
            <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {t(
                lang,
                'Flagged for further professional assessment (Q15): Because you answered Yes regarding a period of unusually elevated or irritable mood, increased energy, or needing much less sleep than usual, a qualified healthcare professional should conduct further assessment.',
                'আরও পেশাদার মূল্যায়নের জন্য চিহ্নিত (Q15): অস্বাভাবিক উচ্ছ্বসিত/খিটখিটে মেজাজ বা কম ঘুমে বেশি শক্তির প্রশ্নে হ্যাঁ উত্তর দেওয়ায় একজন যোগ্য স্বাস্থ্য বিশেষজ্ঞের আরও মূল্যায়ন করা উচিত।'
              )}
            </p>
          </div>
        )}

        {/* Relevant Responses from Sections C–G */}
        <div className="mj-card rounded-3xl p-5 space-y-3">
          <h2 className="font-sans text-sm font-bold text-[#240E47]">
            {t(lang, 'Summary of Responses (Sections C–G)', 'উত্তরসমূহের সারসংক্ষেপ (বিভাগ গ–ছ)')}
          </h2>
          <div className="space-y-3">
            {sectionGroups.map((grp) => {
              const qs = ALL_SCREENING_QUESTIONS.filter((q) => q.section === grp.id);
              const answeredQs = qs.filter((q) => {
                const s = formatAnswerSummary(q, report.phq9Answers || [], secData);
                return s !== 'Not answered';
              });
              if (answeredQs.length === 0) return null;
              return (
                <div key={grp.id} className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-100 space-y-2">
                  <p className="text-xs font-bold text-[#3E1C71]">{grp.label}</p>
                  <div className="space-y-1.5 text-xs">
                    {answeredQs.map((q) => (
                      <div key={q.id} className="text-gray-700">
                        <span className="font-semibold text-[#240E47]">{q.num}:</span>{' '}
                        <span>{formatAnswerSummary(q, report.phq9Answers || [], secData)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* MANDATORY VERBATIM DISCLAIMER (Page 13) */}
        <div className="p-4 rounded-2xl bg-purple-100/80 border border-purple-200 flex items-start gap-2.5 text-left">
          <Info className="w-4 h-4 text-[#5E2B97] shrink-0 mt-0.5" />
          <p className="text-xs text-[#240E47] font-medium leading-relaxed">
            {t(lang, MANDATORY_DISCLAIMER_EN, MANDATORY_DISCLAIMER_BN)}
          </p>
        </div>

        {/* Next Steps */}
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
                {t(lang, 'Back to Dashboard', 'ড্যাশবোর্ডে ফিরে যান')}
              </p>
              <p className="text-[11px] text-gray-500">
                {t(lang, 'Self-care, videos, AI & daily mood', 'আত্ম-যত্ন, ভিডিও, AI ও মুড')}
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
                {t(lang, 'Privacy & Consent', 'গোপনীয়তা ও সম্মতি')}
              </p>
              <p className="text-[11px] text-gray-500">
                {t(lang, 'Control doctor & partner permissions', 'ডাক্তার ও পার্টনার অনুমতি নিয়ন্ত্রণ')}
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#5E2B97]" />
          </button>
        </div>
      </div>
    </MobileShell>
  );
};
