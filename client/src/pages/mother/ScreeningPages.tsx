import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Heart,
  Info,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api';
import { syncScreeningToSupabase } from '../../lib/syncStore';
import { useApp } from '../../context/AppContext';
import { SCREENING_OPTIONS, SCREENING_QUESTIONS, t } from '../../i18n/translations';
import { MotherBabyIllustration } from '../../components/Artwork';
import { MobileShell } from '../../components/MobileShell';

export const ScreeningIntroPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();

  return (
    <MobileShell showBack title="Matri-Jotno" maxWidth="medium">
      <div className="px-5 pt-6 pb-10 flex flex-col items-center text-center">
        <div className="w-36 h-36 rounded-full bg-white/80 shadow-mj flex items-center justify-center overflow-hidden border-4 border-white">
          <MotherBabyIllustration className="w-32 h-32" />
        </div>

        <h1 className="font-sans text-3xl font-extrabold text-[#240E47] mt-5 leading-tight">
          {t(lang, "Let's check in with you, Mama ♥", 'চলুন আপনার খোঁজ নিই, মা ♥')}
        </h1>
        <p className="text-xs text-gray-600 mt-2.5 leading-relaxed max-w-xs">
          {t(
            lang,
            "Sometimes motherhood comes with emotions that are difficult to express. This short questionnaire will help us understand how you've been feeling lately.",
            'মাতৃত্বে কখনো কখনো এমন অনুভূতি আসে যা প্রকাশ করা কঠিন। এই সংক্ষিপ্ত প্রশ্নাবলি আমাদের বুঝতে সাহায্য করবে সম্প্রতি আপনার মন কেমন যাচ্ছে।'
          )}
        </p>

        <div className="mt-4 px-4 py-1.5 rounded-full bg-purple-100/80 text-xs font-semibold text-[#4A2574]">
          {t(lang, '10 questions · Approximately 3–5 minutes', '১০টি প্রশ্ন · প্রায় ৩–৫ মিনিট')}
        </div>

        <div className="w-full space-y-3 mt-5 text-left">
          <div className="mj-card rounded-2xl p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#5E2B97] shrink-0 mt-0.5" />
            <p className="text-xs text-gray-700 leading-relaxed">
              {t(
                lang,
                'Your answers are private and will help guide your support journey.',
                'আপনার উত্তরগুলো সম্পূর্ণ গোপন থাকবে এবং আপনার সহায়তার যাত্রা সাজাতে সাহায্য করবে।'
              )}
            </p>
          </div>

          <div className="mj-card-soft rounded-2xl p-4">
            <p className="text-xs font-bold text-[#3E1C71]">
              {t(lang, 'Before you begin', 'শুরু করার আগে')}
            </p>
            <p className="text-xs text-gray-600 mt-1 leading-relaxed">
              {t(
                lang,
                'Please answer the following questions based on how you have been feeling during the past 7 days. Choose the answer that best describes your experience. There are no right or wrong answers.',
                'গত ৭ দিনে আপনি কেমন অনুভব করেছেন তার ভিত্তিতে নিচের প্রশ্নগুলোর উত্তর দিন। কোনো সঠিক বা ভুল উত্তর নেই।'
              )}
            </p>
          </div>

          <div className="mj-card rounded-2xl p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-[#784BA8] shrink-0 mt-0.5" />
            <p className="text-xs text-gray-600 leading-relaxed">
              {t(
                lang,
                'This is an EPDS-inspired preliminary postpartum well-being screening tool, not a medical diagnosis.',
                'এটি একটি প্রাথমিক প্রসবোত্তর মানসিক সুস্থতা যাচাইকরণ টুল, কোনো চূড়ান্ত চিকিৎসা নির্ণয় নয়।'
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/mother/screening/questions')}
          className="mt-6 w-full mj-btn-primary py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2"
        >
          {t(lang, 'Start my check-in', 'আমার চেক-ইন শুরু করুন')}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </MobileShell>
  );
};

export const ScreeningQuestionsPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang, setHasCompletedScreening } = useApp();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Array<number | null>>(Array(10).fill(null));
  const [selfHarmConcern, setSelfHarmConcern] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const q = SCREENING_QUESTIONS[step];
  const progress = (step + 1) * 10;
  const selected = answers[step];

  const handleSelect = (val: number) => {
    const next = [...answers];
    next[step] = val;
    setAnswers(next);
  };

  const handleNext = async () => {
    if (selected === null) return;
    if (step < 9) {
      setStep(step + 1);
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const result = await apiFetch<{
        id: string;
        category: 'lower' | 'moderate' | 'high';
        selfHarmFlag: boolean;
      }>('/api/mother/screening', {
        method: 'POST',
        body: JSON.stringify({ answers, selfHarmConcern }),
      });
      const numericAnswers = answers.map((a) => Number(a) || 0);
      const totalScore = numericAnswers.reduce((sum, n) => sum + n, 0);
      syncScreeningToSupabase({
        answers: numericAnswers,
        totalScore,
        category: result.category,
        selfHarmFlag: result.selfHarmFlag,
      }).catch(() => {});
      setHasCompletedScreening(true);
      navigate('/mother/screening/report', { state: result });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save check-in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MobileShell showBack title="Matri-Jotno" maxWidth="medium">
      <div className="px-5 pt-6 pb-10">
        {/* Progress bar */}
        <div className="flex items-center justify-between text-xs font-semibold text-[#5E2B97] mb-2">
          <span>
            {t(lang, `Question ${step + 1} of 10`, `প্রশ্ন ${step + 1} / ১০`)}
          </span>
          <span>{progress}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-purple-200/70 overflow-hidden mb-7">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#5E2B97] to-[#9F74D1] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="font-display text-3xl text-purple-300 font-semibold">{q.num}</p>
        <h2 className="font-display text-2xl font-semibold text-[#240E47] mt-1 leading-snug min-h-[78px]">
          {lang === 'bn' ? q.bn : q.en}
        </h2>

        {error && (
          <div className="mt-3 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-5">
          {SCREENING_OPTIONS.map((opt) => {
            const isSelected = selected === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelect(opt.value)}
                className={`w-full p-4 rounded-2xl flex items-center gap-3.5 text-left transition border ${
                  isSelected
                    ? 'bg-[#EDE2FA] border-[#5E2B97] shadow-sm'
                    : 'bg-white/90 border-purple-100 hover:border-purple-300'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    isSelected ? 'border-[#5E2B97] bg-[#5E2B97]' : 'border-purple-300'
                  }`}
                >
                  {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                </span>
                <span className="text-sm font-medium text-[#240E47]">
                  {lang === 'bn' ? opt.bn : opt.en}
                </span>
              </button>
            );
          })}
        </div>

        {/* Critical clinical safeguard on final step (PDF §4.1) */}
        {step === 9 && (
          <label className="mt-4 p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200 flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={selfHarmConcern}
              onChange={(e) => setSelfHarmConcern(e.target.checked)}
              className="mt-1 accent-[#5E2B97]"
            />
            <span className="text-xs text-amber-900 leading-relaxed">
              {t(
                lang,
                'Optional safety check: In the past 7 days, I have had thoughts of harming myself or felt unsafe.',
                'ঐচ্ছিক নিরাপত্তা যাচাই: গত ৭ দিনে নিজের ক্ষতি করার চিন্তা এসেছে বা অনিরাপদ বোধ করেছি।'
              )}
            </span>
          </label>
        )}

        <div className="grid grid-cols-2 gap-3 mt-7">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep(Math.max(0, step - 1))}
            className="py-3.5 rounded-2xl bg-white border border-purple-200 text-sm font-semibold text-[#5E2B97] disabled:opacity-40"
          >
            {t(lang, 'Previous', 'পূর্ববর্তী')}
          </button>
          <button
            type="button"
            disabled={selected === null || submitting}
            onClick={handleNext}
            className="mj-btn-primary py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-1.5"
          >
            {step === 9
              ? submitting
                ? t(lang, 'Saving...', 'সংরক্ষণ হচ্ছে...')
                : t(lang, 'Submit answers', 'উত্তর জমা দিন')
              : t(lang, 'Next', 'পরবর্তী')}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <p className="text-center text-[11px] italic text-gray-500 mt-4">
          {t(lang, 'Take your time. There are no right or wrong answers.', 'সময় নিয়ে উত্তর দিন। এখানে কোনো সঠিক বা ভুল উত্তর নেই।')}
        </p>
      </div>
    </MobileShell>
  );
};

export const ScreeningReportPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, lang } = useApp();
  const state = (location.state || {}) as {
    category?: 'lower' | 'moderate' | 'high';
    selfHarmFlag?: boolean;
  };

  const category = state.category || 'moderate';
  const selfHarmFlag = Boolean(state.selfHarmFlag);
  const firstName = (user?.full_name || 'Mama').split(' ')[0];

  const copy = {
    lower: {
      badge: t(lang, 'Gentle Well-Being Support', 'হালকা যত্ন ও সুস্থতা'),
      body: t(
        lang,
        'Your responses suggest you are managing steadily right now, though every postpartum day can shift. Keep nurturing yourself with gentle self-care—and remember a lower result does not rule out future support needs.',
        'আপনার উত্তরগুলো বলছে এখন আপনি তুলনামূলকভাবে স্থির আছেন, তবে প্রসবোত্তর প্রতিটি দিন ভিন্ন হতে পারে। নিজের যত্ন অব্যাহত রাখুন—প্রয়োজনে যেকোনো সময় সহায়তা নিন।'
      ),
    },
    moderate: {
      badge: t(lang, 'Extra Care Recommended', 'অতিরিক্ত যত্ন ও সহায়তা প্রয়োজন'),
      body: t(
        lang,
        'You have been carrying a lot lately, and you are not alone. Gentle daily self-care together with a caring conversation with a qualified counsellor or clinician can bring real relief.',
        'সম্প্রতি আপনি অনেক মানসিক চাপ বহন করছেন, তবে আপনি একা নন। আত্ম-যত্ন এবং একজন যোগ্য কাউন্সেলর বা চিকিৎসকের সাথে কথা বলা আপনাকে স্বস্তি দিতে পারে।'
      ),
    },
    high: {
      badge: t(lang, 'Significant Support Needs', 'বিশেষ পেশাদার সহায়তা প্রয়োজন'),
      body: t(
        lang,
        'You are not alone—what you are going through matters deeply and is treatable. We gently and warmly encourage you to connect with a qualified mental health professional or trusted healthcare provider soon.',
        'আপনি একা নন—আপনার অনুভূতিগুলো অত্যন্ত গুরুত্বপূর্ণ এবং সঠিক চিকিৎসায় নিরাময়যোগ্য। অনুগ্রহ করে দ্রুত একজন যোগ্য মানসিক স্বাস্থ্য বিশেষজ্ঞ বা চিকিৎসকের সাথে যোগাযোগ করুন।'
      ),
    },
  }[category];

  return (
    <MobileShell showBack onBack={() => navigate('/mother/home')} title="Matri-Jotno" maxWidth="medium">
      <div className="px-5 pt-6 pb-10 flex flex-col items-center text-center">
        <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
          {t(lang, 'YOUR WELL-BEING SCREENING REPORT', 'আপনার মানসিক সুস্থতার প্রতিবেদন')}
        </p>
        <h1 className="font-sans text-2xl font-bold text-[#240E47] mt-1">
          {t(lang, `Thank you for checking in, ${firstName}`, `চেক-ইন করার জন্য ধন্যবাদ, ${firstName}`)}
        </h1>

        {/* Warm supportive emblem ring — intentionally avoids frightening numeric judgment per PDF §4.1 */}
        <div className="mt-5 w-36 h-36 rounded-full border-[10px] border-[#6A3AA8] bg-white shadow-mj flex flex-col items-center justify-center p-3">
          <Heart className="w-8 h-8 text-[#6A3AA8] fill-purple-100" />
          <span className="text-[11px] font-bold text-[#3E1C71] mt-1.5 uppercase tracking-wide">
            {t(lang, 'Completed', 'সম্পন্ন')}
          </span>
        </div>

        <h2 className="font-sans text-lg font-bold text-[#5E2B97] mt-4">{copy.badge}</h2>
        <p className="text-xs text-gray-600 mt-2 leading-relaxed max-w-xs">{copy.body}</p>

        {/* Critical clinical safeguard escalation banner */}
        {(selfHarmFlag || category === 'high') && (
          <div className="w-full mt-4 p-4 rounded-2xl bg-[#3E1C71] text-white text-left space-y-2 shadow-mj">
            <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-purple-200">
              <AlertTriangle className="w-4 h-4 text-amber-300" />
              {t(lang, 'Immediate Support Pathway', 'তাৎক্ষণিক সহায়তা')}
            </div>
            <p className="text-xs text-purple-100 leading-relaxed">
              {t(
                lang,
                'If you feel overwhelmed or unsafe right now, please reach out to immediate human support:',
                'আপনি যদি এই মুহূর্তে অনিরাপদ বা অসহায় বোধ করেন, অনুগ্রহ করে এখনই জরুরি সহায়তা নিন:'
              )}
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
              <a
                href="tel:999"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#240E47]"
              >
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

        <div className="w-full mt-4 p-3.5 rounded-2xl bg-purple-100/70 border border-purple-200/70 flex items-start gap-2.5 text-left">
          <Info className="w-4 h-4 text-[#5E2B97] shrink-0 mt-0.5" />
          <p className="text-[11px] text-gray-600 leading-relaxed">
            {t(
              lang,
              'This preliminary well-being check-in is a supportive screening guide—never a final medical diagnosis. Your detailed internal responses remain private unless you authorize a doctor.',
              'এই প্রাথমিক যাচাইকরণটি একটি সহায়ক নির্দেশিকা—কোনো চূড়ান্ত চিকিৎসা নির্ণয় নয়। আপনি অনুমতি না দেওয়া পর্যন্ত আপনার উত্তরগুলো সম্পূর্ণ গোপন থাকবে।'
            )}
          </p>
        </div>

        <div className="w-full mt-5 text-left">
          <p className="text-xs font-bold text-[#240E47] mb-2.5">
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
                  {t(lang, 'Talk to a Counselor', 'কাউন্সেলরের সাথে কথা বলুন')}
                </p>
                <p className="text-[11px] text-gray-500">
                  {t(lang, 'Verified professional support & psychiatrists', 'যাচাইকৃত পেশাদার সহায়তা ও বিশেষজ্ঞ')}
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
                  {t(lang, 'My Postpartum Journey', 'আমার প্রসবোত্তর যাত্রা')}
                </p>
                <p className="text-[11px] text-gray-500">
                  {t(lang, 'Home, self-care tools, and daily mood tracker', 'হোম, আত্ম-যত্ন এবং দৈনিক মুড ট্র্যাকার')}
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
                  {t(lang, 'Partner linking and mother-controlled consent', 'পার্টনার লিংকিং ও আপনার নিয়ন্ত্রিত অনুমতি')}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#5E2B97]" />
            </button>
          </div>
        </div>
      </div>
    </MobileShell>
  );
};
