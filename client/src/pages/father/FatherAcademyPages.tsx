import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Heart,
  Play,
  Sparkles,
} from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import {
  FATHER_ANIMATIONS,
  FATHER_ARTICLES,
  FATHER_LESSONS,
  t,
} from '../../i18n/translations';
import { MobileShell } from '../../components/MobileShell';

export const FatherLearnPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();

  const cards = [
    {
      num: '01 / 03',
      bg: 'from-[#5B2191] to-[#6E2FA8]',
      titleEn: 'What Is Postpartum Depression?',
      titleBn: 'প্রসবোত্তর বিষণ্ণতা কী?',
      descEn: 'A common, treatable mental health condition that can affect mood, sleep, and daily life after childbirth.',
      descBn: 'সন্তান জন্মের পর মন, ঘুম ও দৈনন্দিন জীবনে প্রভাব ফেলা একটি সাধারণ ও নিরাময়যোগ্য মানসিক স্বাস্থ্য অবস্থা।',
      path: '/father/learn/articles',
    },
    {
      num: '02 / 03',
      bg: 'from-[#9E5272] to-[#B76686]',
      titleEn: 'Common Warning Signs',
      titleBn: 'সাধারণ সতর্কতা লক্ষণ',
      descEn: 'Persistent sadness, panic, guilt, withdrawal, or inability to sleep even when baby rests.',
      descBn: 'দীর্ঘস্থায়ী মন খারাপ, আতঙ্ক, অপরাধবোধ, চুপচাপ হয়ে যাওয়া বা ঘুমের তীব্র সমস্যা।',
      path: '/father/learn/course',
    },
    {
      num: '03 / 03',
      bg: 'from-[#4A6B82] to-[#6388A1]',
      titleEn: 'How Fathers Make a Difference',
      titleBn: 'বাবারা কীভাবে বড় পরিবর্তন আনেন',
      descEn: 'Listening without judgment, sharing the daily load, and protecting her rest builds real recovery.',
      descBn: 'বিচার না করে শোনা, দায়িত্ব ভাগ করে নেওয়া ও বিশ্রাম নিশ্চিত করা সুস্থতায় বড় ভূমিকা রাখে।',
      path: '/father/learn/animations',
    },
  ];

  return (
    <MobileShell showBack bottomNav="father" activeTab="learn" title="Matri-Jotno">
      <div className="px-5 pt-5 pb-8 space-y-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            {t(lang, 'KNOWLEDGE FOR DADS · FATHER ACADEMY', 'বাবার জ্ঞানকোষ · ফাদার একাডেমি')}
          </p>
          <h1 className="font-sans text-2xl font-extrabold text-[#2E0F66] mt-1 leading-tight">
            {t(lang, 'Understanding is the first step to caring', 'বোঝাই যত্ন নেওয়ার প্রথম ধাপ')}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            {t(lang, 'Bite-sized guidance to help you notice, understand, and act.', 'লক্ষ্য করা, বোঝা এবং পাশে দাঁড়ানোর সহজ পাঠ।')}
          </p>
        </div>

        {/* Swipeable horizontal cards on mobile, full 3-column grid on tablet/PC */}
        <div className="flex md:grid md:grid-cols-3 gap-3.5 overflow-x-auto md:overflow-visible pb-2 snap-x">
          {cards.map((c) => (
            <button
              key={c.num}
              type="button"
              onClick={() => navigate(c.path)}
              className={`snap-start shrink-0 w-[275px] md:w-auto rounded-3xl p-6 bg-gradient-to-br ${c.bg} text-white text-left flex flex-col justify-between min-h-[260px] shadow-mj-lg hover:-translate-y-0.5 transition`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/80">{c.num}</span>
                <span className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center">
                  <Heart className="w-5 h-5" />
                </span>
              </div>
              <div className="my-4">
                <h2 className="font-display text-2xl font-semibold leading-snug">
                  {lang === 'bn' ? c.titleBn : c.titleEn}
                </h2>
                <p className="text-xs text-white/85 mt-2 leading-relaxed">
                  {lang === 'bn' ? c.descBn : c.descEn}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                {t(lang, 'Learn more', 'আরও জানুন')} <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          ))}
        </div>
        <p className="md:hidden text-center text-[11px] text-gray-400">← Swipe to explore →</p>

        {/* Quote box */}
        <div className="mj-card rounded-2xl p-4 font-display text-sm text-[#3E1C71] leading-relaxed">
          “Before offering solutions, try saying: ‘I’m here, and I’m listening.’”
        </div>

        {/* Explore More & Learn matching Figma */}
        <div className="space-y-3">
          <div>
            <p className="text-[10px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
              KEEP EXPLORING
            </p>
            <h2 className="font-display text-xl font-bold text-[#240E47]">Explore More & Learn</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <button
            type="button"
            onClick={() => navigate('/father/learn/articles')}
            className="w-full mj-card rounded-3xl p-4 flex items-center gap-4 text-left hover:shadow-mj-lg transition"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
              <BookOpen className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-[#240E47]">Small Articles on Postpartum Depression</p>
              <p className="text-[11px] text-gray-500 mt-0.5">Read simple articles about PPD and maternal mental health.</p>
            </div>
            <ChevronRight className="w-5 h-5 text-[#5E2B97]" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/father/learn/course')}
            className="w-full mj-card rounded-3xl p-4 flex items-center gap-4 text-left hover:shadow-mj-lg transition"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-bold text-[#240E47]">Micro Course on PPD</p>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[9px] font-bold uppercase">
                  Free
                </span>
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5">Self-paced lessons & knowledge check quiz.</p>
            </div>
            <ChevronRight className="w-5 h-5 text-[#5E2B97]" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/father/learn/animations')}
            className="w-full mj-card rounded-3xl p-4 flex items-center gap-4 text-left hover:shadow-mj-lg transition"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#F3E8FF] text-[#784BA8] flex items-center justify-center shrink-0">
              <Play className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-[#240E47]">Animation Videos</p>
              <p className="text-[11px] text-gray-500 mt-0.5">Understand postpartum mental health through short animations.</p>
            </div>
            <ChevronRight className="w-5 h-5 text-[#5E2B97]" />
          </button>
          </div>

          {/* Interactive Paid Academy preview per PDF §5.6 */}
          <div className="mj-card-soft rounded-3xl p-4 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#5E2B97] shrink-0 mt-0.5" />
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-[#240E47]">Interactive Live Father Cohorts</p>
                <span className="px-2 py-0.5 rounded-full bg-purple-200 text-[#3E1C71] text-[9px] font-bold uppercase">
                  Paid · Upcoming
                </span>
              </div>
              <p className="text-[11px] text-gray-600 mt-1">
                Guided interactive sessions and Q&A workshops led by clinicians are coming soon to Father Academy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </MobileShell>
  );
};

export const FatherArticlesPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <MobileShell showBack bottomNav="father" activeTab="learn" title="Matri-Jotno">
      <div className="px-5 pt-5 pb-10 space-y-4">
        <button
          type="button"
          onClick={() => navigate('/father/learn')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-purple-200 text-xs font-semibold text-[#3E1C71]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Learn
        </button>

        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            ARTICLES LIBRARY
          </p>
          <h1 className="font-display text-3xl font-bold text-[#240E47] mt-1">
            {t(lang, 'Short reads for thoughtful support', 'যত্নশীল সহায়তার জন্য ছোট পাঠ')}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Simple introductions to postpartum depression and maternal mental health.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FATHER_ARTICLES.map((art) => {
            const isOpen = openId === art.id;
            return (
              <div key={art.id} className="mj-card rounded-3xl p-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : art.id)}
                  className="w-full flex items-start gap-3.5 text-left"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#EDE2FA] text-[#5E2B97] font-bold text-sm flex items-center justify-center shrink-0">
                    {art.num}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-[#240E47]">
                      {lang === 'bn' ? art.titleBn : art.titleEn}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      {lang === 'bn' ? art.summaryBn : art.summaryEn}
                    </p>
                    <p className="text-xs font-bold text-[#5E2B97] mt-2 inline-flex items-center gap-1">
                      {lang === 'bn' ? art.readTimeBn : art.readTimeEn} →
                    </p>
                  </div>
                </button>
                {isOpen && (
                  <div className="pt-3 border-t border-purple-100 space-y-2 text-xs text-gray-700 leading-relaxed">
                    {(lang === 'bn' ? art.bodyBn : art.bodyEn).map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="p-3 rounded-2xl bg-purple-100/70 text-center text-[11px] text-gray-600">
          Educational information only—not a diagnosis or medical advice.
        </div>
      </div>
    </MobileShell>
  );
};

export const FatherMicroCoursePage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [openLesson, setOpenLesson] = useState<string | null>('lesson-1');
  const [quizChoice, setQuizChoice] = useState<number | null>(null);

  useEffect(() => {
    apiFetch<{ courseProgress: Array<{ lesson_id: string }> }>('/api/father/dashboard')
      .then((d) => setCompletedIds((d.courseProgress || []).map((c) => c.lesson_id)))
      .catch(() => {});
  }, []);

  const markComplete = async (lessonId: string) => {
    const res = await apiFetch<{ progress: Array<{ lesson_id: string }> }>('/api/father/academy/progress', {
      method: 'POST',
      body: JSON.stringify({ lessonId, quizPassed: quizChoice === 1 }),
    });
    setCompletedIds((res.progress || []).map((p) => p.lesson_id));
  };

  const count = FATHER_LESSONS.filter((l) => completedIds.includes(l.id)).length;

  return (
    <MobileShell showBack bottomNav="father" activeTab="learn" title="Matri-Jotno">
      <div className="px-5 pt-5 pb-10 space-y-4">
        <button
          type="button"
          onClick={() => navigate('/father/learn')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-purple-200 text-xs font-semibold text-[#3E1C71]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Learn
        </button>

        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            PPD MICRO COURSE
          </p>
          <h1 className="font-display text-3xl font-bold text-[#240E47] mt-1">
            {t(lang, 'Learn in small, meaningful steps', 'ছোট ছোট অর্থবহ ধাপে শিখুন')}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">Complete bite-sized lessons at your own pace.</p>
        </div>

        {/* Purple progress banner matching Figma */}
        <div className="rounded-3xl p-5 bg-gradient-to-r from-[#6B3FA0] to-[#9368C4] text-white flex items-center gap-4 shadow-mj">
          <div>
            <p className="text-2xl font-extrabold">{count}/4</p>
            <p className="text-[10px] text-purple-100">lessons complete</p>
          </div>
          <div className="flex-1 h-2.5 rounded-full bg-white/25 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all"
              style={{ width: `${(count / 4) * 100}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FATHER_LESSONS.map((lesson) => {
            const done = completedIds.includes(lesson.id);
            const isOpen = openLesson === lesson.id;
            return (
              <div key={lesson.id} className="mj-card rounded-3xl p-4 space-y-3">
                <button
                  type="button"
                  onClick={() => setOpenLesson(isOpen ? null : lesson.id)}
                  className="w-full flex items-center gap-3.5 text-left"
                >
                  <div
                    className={`w-10 h-10 rounded-xl font-bold text-sm flex items-center justify-center shrink-0 ${
                      done ? 'bg-emerald-100 text-emerald-700' : 'bg-[#EDE2FA] text-[#5E2B97]'
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-5 h-5" /> : lesson.num}
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold uppercase text-purple-500">
                      LESSON {lesson.num}
                    </p>
                    <p className="text-sm font-bold text-[#240E47]">
                      {lang === 'bn' ? lesson.titleBn : lesson.titleEn}
                    </p>
                  </div>
                  <ChevronRight className={`w-4 h-4 text-[#5E2B97] transition ${isOpen ? 'rotate-90' : ''}`} />
                </button>

                {isOpen && (
                  <div className="pt-3 border-t border-purple-100 space-y-2.5 text-xs text-gray-700">
                    <p>{lang === 'bn' ? lesson.summaryBn : lesson.summaryEn}</p>
                    <ul className="list-disc pl-4 space-y-1">
                      {(lang === 'bn' ? lesson.keyPointsBn : lesson.keyPointsEn).map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => markComplete(lesson.id)}
                      className="w-full py-2.5 rounded-xl bg-[#5E2B97] text-white font-bold"
                    >
                      {done ? '✓ Lesson Completed' : 'Mark Lesson Complete'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Quick Knowledge Check matching Figma (PDF §5.7 — assesses understanding, not diagnosis) */}
        <div className="mj-card rounded-3xl p-5 space-y-3">
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            QUICK KNOWLEDGE CHECK
          </p>
          <p className="text-sm font-bold text-[#240E47]">
            What is a caring first response when your partner shares a difficult feeling?
          </p>
          <div className="space-y-2">
            {[
              'Offer an immediate solution',
              'Listen and validate what she feels',
              'Tell her not to worry',
            ].map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => setQuizChoice(idx)}
                className={`w-full p-3.5 rounded-2xl border text-left text-xs font-medium transition ${
                  quizChoice === idx
                    ? idx === 1
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold'
                      : 'bg-amber-50 border-amber-400 text-amber-900'
                    : 'bg-white border-purple-200 text-gray-700 hover:bg-purple-50'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {quizChoice !== null && (
            <div
              className={`p-3 rounded-2xl text-xs ${
                quizChoice === 1
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-purple-50 text-[#3E1C71]'
              }`}
            >
              {quizChoice === 1
                ? '✓ Wonderful! Listening with warmth and validating her feelings first helps her feel truly safe and heard.'
                : 'Gentle tip: Before offering advice or reassurance like "don’t worry," listening and validating what she feels makes the biggest difference.'}
            </div>
          )}
        </div>
      </div>
    </MobileShell>
  );
};

export const FatherAnimationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0);

  return (
    <MobileShell showBack bottomNav="father" activeTab="learn" title="Matri-Jotno">
      <div className="px-5 pt-5 pb-10 space-y-4">
        <button
          type="button"
          onClick={() => navigate('/father/learn')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-purple-200 text-xs font-semibold text-[#3E1C71]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Learn
        </button>

        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            ANIMATION VIDEO LIBRARY
          </p>
          <h1 className="font-display text-3xl font-bold text-[#240E47] mt-1">
            Watch, understand, and show up
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Understand postpartum mental health through short educational animations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FATHER_ANIMATIONS.map((anim) => {
            const isOpen = playingId === anim.id;
            const scenes = lang === 'bn' ? anim.scenesBn : anim.scenesEn;
            return (
              <div key={anim.id} className="mj-card rounded-3xl p-4 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    setPlayingId(isOpen ? null : anim.id);
                    setSceneIdx(0);
                  }}
                  className="w-full flex items-center gap-3.5 text-left"
                >
                  <div className="relative w-24 h-16 rounded-2xl bg-gradient-to-br from-[#8862A8] to-[#5E2B97] text-white flex items-center justify-center shrink-0">
                    <Play className="w-6 h-6 fill-white" />
                    <span className="absolute bottom-1 right-2 text-[10px] font-bold opacity-80">
                      {anim.num}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold uppercase text-purple-500">
                      {anim.duration} · ANIMATION
                    </p>
                    <p className="text-sm font-bold text-[#240E47] mt-0.5">
                      {lang === 'bn' ? anim.titleBn : anim.titleEn}
                    </p>
                  </div>
                </button>

                {isOpen && (
                  <div className="rounded-2xl bg-[#240E47] text-white p-4 space-y-3">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-purple-300">
                      <span>Interactive Storyboard Preview</span>
                      <span>
                        Slide {sceneIdx + 1} / {scenes.length}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-purple-50 min-h-[54px]">
                      {scenes[sceneIdx]}
                    </p>
                    <div className="flex justify-between gap-2">
                      <button
                        type="button"
                        disabled={sceneIdx === 0}
                        onClick={() => setSceneIdx((i) => Math.max(0, i - 1))}
                        className="px-3 py-1.5 rounded-xl bg-white/15 text-xs font-semibold disabled:opacity-40"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSceneIdx((i) => (i + 1 < scenes.length ? i + 1 : 0))
                        }
                        className="px-4 py-1.5 rounded-xl bg-purple-500 text-xs font-bold"
                      >
                        {sceneIdx + 1 < scenes.length ? 'Next Scene →' : 'Replay'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </MobileShell>
  );
};
