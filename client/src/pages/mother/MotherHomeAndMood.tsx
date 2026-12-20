import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Gamepad2,
  Heart,
  Smile,
  Users,
} from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { syncSelfCareToSupabase } from '../../lib/syncStore';
import { useApp } from '../../context/AppContext';
import { t } from '../../i18n/translations';
import { computePhq9Severity, getPhq9SeverityMeta, type Phq9Severity } from '../../data/screeningQuiz';
import {
  hasSkippedScreening,
  readScreeningDraft,
  type ScreeningDraft,
  type ScreeningStatus,
} from './ScreeningPages';
import { MeditationIllustration, MotherBabyIllustration } from '../../components/Artwork';
import { MobileShell } from '../../components/MobileShell';

const QUICK_MOODS = [
  { id: 'happy', emoji: '😊', bg: 'bg-amber-100', labelEn: 'Happy', labelBn: 'খুশি' },
  { id: 'calm', emoji: '🙂', bg: 'bg-orange-100', labelEn: 'Calm', labelBn: 'শান্ত' },
  { id: 'neutral', emoji: '😐', bg: 'bg-amber-50', labelEn: 'Neutral', labelBn: 'স্বাভাবিক' },
  { id: 'sad', emoji: '🙁', bg: 'bg-purple-100', labelEn: 'Sad', labelBn: 'মন খারাপ' },
  { id: 'overwhelmed', emoji: '😢', bg: 'bg-purple-200', labelEn: 'Overwhelmed', labelBn: 'দিশেহারা' },
];

const EXTRA_MOODS = [
  { id: 'tired', emoji: '😮‍💨', labelEn: 'Tired', labelBn: 'ক্লান্ত' },
  { id: 'anxious', emoji: '😟', labelEn: 'Anxious', labelBn: 'উদ্বিগ্ন' },
  { id: 'stressed', emoji: '😣', labelEn: 'Stressed', labelBn: 'চাপে আছি' },
];

export const MotherHomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, lang } = useApp();
  const [entitlement, setEntitlement] = useState({ free_sessions_remaining: 2, replacements_remaining: 2 });
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [moodToast, setMoodToast] = useState('');
  const [encouragement, setEncouragement] = useState<{ father_name: string; message: string } | null>(null);
  const [latestScreening, setLatestScreening] = useState<{
    id: string;
    phq9Score: number;
    severity: Phq9Severity;
    category: 'lower' | 'moderate' | 'high';
    completedAt?: string;
  } | null>(null);
  const [draft, setDraft] = useState<ScreeningDraft | null>(null);
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    setDraft(readScreeningDraft(user?.id));
    setSkipped(hasSkippedScreening(user?.id));
  }, [user?.id]);

  useEffect(() => {
    apiFetch<{
      entitlement: { free_sessions_remaining: number; replacements_remaining: number };
      latestMood?: { mood: string } | null;
      latestScreening?: {
        id: string;
        phq9Score: number;
        severity: Phq9Severity;
        category: 'lower' | 'moderate' | 'high';
        completedAt?: string;
      } | null;
    }>('/api/mother/dashboard')
      .then((d) => {
        if (d.entitlement) setEntitlement(d.entitlement);
        if (d.latestMood?.mood) setSelectedMood(d.latestMood.mood);
        if (d.latestScreening) setLatestScreening(d.latestScreening);
      })
      .catch(() => {});
    apiFetch<{ notes: Array<{ father_name: string; message: string }> }>('/api/mother/encouragements')
      .then((d) => {
        if (d.notes && d.notes.length > 0) setEncouragement(d.notes[0]);
      })
      .catch(() => {});
  }, []);

  // Determine exact 4-state screening status per Part 8 (Not Started / In Progress / Skipped / Completed)
  const screeningStatus: ScreeningStatus = draft
    ? 'in_progress'
    : latestScreening
    ? 'completed'
    : skipped
    ? 'skipped'
    : 'not_started';

  const logQuickMood = async (moodId: string) => {
    setSelectedMood(moodId);
    try {
      await apiFetch('/api/mother/moods', {
        method: 'POST',
        body: JSON.stringify({ mood: moodId }),
      });
      syncSelfCareToSupabase('mood_check_in', { mood: moodId }).catch(() => {});
      setMoodToast(t(lang, 'Mood saved privately ♥', 'আপনার অনুভূতি গোপনে সংরক্ষিত হয়েছে ♥'));
      setTimeout(() => setMoodToast(''), 2500);
    } catch {
      // ignore
    }
  };

  const firstName = (user?.full_name || 'Friend').split(' ')[0];

  return (
    <MobileShell bottomNav="mother" activeTab="home" title="Matri-Jotno">
      <div className="px-4 sm:px-6 pt-5 pb-6 space-y-5">
        <div>
          <h1 className="font-sans text-3xl sm:text-4xl font-bold text-[#240E47]">
            {t(lang, `Good morning, ${firstName}`, `সুপ্রভাত, ${firstName}`)}{' '}
            <span className="text-[#784BA8]">♥</span>
          </h1>
          <p className="text-base text-[#4A2574] mt-0.5">
            {t(lang, "You're doing great!", 'আপনি অসাধারণ করছেন!')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left / Main Column */}
          <div className="lg:col-span-8 space-y-4">
            {/* Warm One-Way Encouragement Note from Partner (Zero Surveillance) */}
            {encouragement && (
              <div className="rounded-3xl p-4 bg-gradient-to-r from-[#F5ECFF] to-[#FFF2F8] border border-purple-200/80 flex items-start gap-3 shadow-sm">
                <span className="text-2xl">💌</span>
                <div className="flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#784BA8]">
                    {t(lang, `A kind note from ${encouragement.father_name.split(' ')[0]}`, `${encouragement.father_name.split(' ')[0]}-এর পক্ষ থেকে ভালোবাসার বার্তা`)}
                  </p>
                  <p className="text-xs sm:text-sm text-[#240E47] mt-0.5 leading-relaxed">
                    “{encouragement.message}”
                  </p>
                </div>
              </div>
            )}

            {/* Mood Check-in dashed card matching Figma */}
            <div className="rounded-3xl bg-white/80 border border-dashed border-[#5E2B97]/50 p-4 sm:p-5 shadow-mj">
              <button
                type="button"
                onClick={() => navigate('/mother/progress')}
                className="w-full flex items-center justify-between"
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="w-11 h-11 rounded-full bg-[#E9D7FA] flex items-center justify-center text-[#5E2B97]">
                    <Smile className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-[#240E47]">
                      {t(lang, 'Mood Check-in', 'মুড চেক-ইন')}
                    </p>
                    <p className="text-xs text-gray-500">
                      {t(lang, 'How are you feeling today?', 'আজ আপনার মন কেমন আছে?')}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#5E2B97]" />
              </button>

              <div className="grid grid-cols-5 gap-2 sm:gap-3 mt-4">
                {QUICK_MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => logQuickMood(m.id)}
                    className={`h-12 sm:h-14 rounded-full ${m.bg} flex items-center justify-center text-2xl sm:text-3xl transition transform hover:scale-105 ${
                      selectedMood === m.id ? 'ring-2 ring-[#5E2B97] scale-105' : ''
                    }`}
                    title={lang === 'bn' ? m.labelBn : m.labelEn}
                  >
                    {m.emoji}
                  </button>
                ))}
              </div>
              {moodToast && (
                <p className="text-[11px] text-center font-semibold text-[#5E2B97] mt-2.5">{moodToast}</p>
              )}
            </div>

            {/* Single Maternal Mental Health Screening Dashboard Card (4 states: Not Started / In Progress / Skipped / Completed) */}
            <div className="mj-card rounded-3xl p-4 sm:p-5 border border-[#784BA8]/35 bg-gradient-to-br from-white via-[#FAF5FF] to-[#F3E8FF] space-y-3">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
                  <ClipboardList className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-sm sm:text-base text-[#240E47]">
                      {t(lang, 'Maternal Mental Health Screening', 'মাতৃ মানসিক স্বাস্থ্য যাচাইকরণ')}
                    </p>
                    {screeningStatus === 'completed' && latestScreening && (
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          getPhq9SeverityMeta(
                            latestScreening.severity || computePhq9Severity(latestScreening.phq9Score),
                            lang
                          ).badgeBg
                        }`}
                      >
                        {t(lang, 'Completed', 'সম্পন্ন')} · PHQ-9: {latestScreening.phq9Score}/27 (
                        {
                          getPhq9SeverityMeta(
                            latestScreening.severity || computePhq9Severity(latestScreening.phq9Score),
                            lang
                          ).label
                        }
                        )
                      </span>
                    )}
                    {screeningStatus === 'in_progress' && draft && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                        {t(
                          lang,
                          `In Progress · Question ${draft.currentIndex + 1} of 30`,
                          `চলমান · প্রশ্ন ${draft.currentIndex + 1} / ৩০`
                        )}
                      </span>
                    )}
                    {screeningStatus === 'skipped' && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-[#4A2574] border border-purple-200">
                        {t(lang, 'Skipped', 'স্কিপ করা হয়েছে')}
                      </span>
                    )}
                    {screeningStatus === 'not_started' && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-[#4A2574] border border-purple-200">
                        {t(lang, 'Not Started', 'শুরু হয়নি')}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    {screeningStatus === 'not_started' &&
                      t(
                        lang,
                        'Take a confidential screening to help us understand your emotional well-being and identify whether additional support may be helpful.',
                        'আপনার মানসিক সুস্থতা বুঝতে এবং অতিরিক্ত সহায়তা প্রয়োজন কিনা তা জানতে একটি গোপনীয় স্ক্রিনিং নিন।'
                      )}
                    {screeningStatus === 'skipped' &&
                      t(
                        lang,
                        'Your screening is available whenever you feel ready.',
                        'যখনই আপনি প্রস্তুত মনে করবেন, আপনার স্ক্রিনিংটি এখানে প্রস্তুত আছে।'
                      )}
                    {screeningStatus === 'in_progress' &&
                      t(
                        lang,
                        'Your saved answers are preserved. Resume from your last saved question whenever you feel ready.',
                        'আপনার সংরক্ষিত উত্তরগুলো সুরক্ষিত আছে। প্রস্তুত হলে সর্বশেষ সংরক্ষিত প্রশ্ন থেকে আবার শুরু করুন।'
                      )}
                    {screeningStatus === 'completed' &&
                      latestScreening &&
                      t(
                        lang,
                        `Latest screening completed${
                          latestScreening.completedAt
                            ? ` on ${new Date(latestScreening.completedAt).toLocaleDateString()}`
                            : ''
                        }. You may review your confidential screening report anytime.`,
                        `সর্বশেষ স্ক্রিনিং সম্পন্ন হয়েছে${
                          latestScreening.completedAt
                            ? ` (${new Date(latestScreening.completedAt).toLocaleDateString()})`
                            : ''
                        }। যেকোনো সময় আপনার গোপনীয় প্রতিবেদন পর্যালোচনা করতে পারবেন।`
                      )}
                  </p>
                </div>
              </div>

              <div>
                {screeningStatus === 'completed' ? (
                  <button
                    type="button"
                    onClick={() => navigate('/mother/screening/report')}
                    className="w-full mj-btn-primary py-2.5 px-4 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    {t(lang, 'Review Screening Report', 'স্ক্রিনিং প্রতিবেদন দেখুন')}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : screeningStatus === 'in_progress' ? (
                  <button
                    type="button"
                    onClick={() => navigate('/mother/screening/questions')}
                    className="w-full mj-btn-primary py-2.5 px-4 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    {t(lang, 'Resume Screening', 'স্ক্রিনিং পুনরায় শুরু করুন')}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate('/mother/screening/intro')}
                    className="w-full mj-btn-primary py-2.5 px-4 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    {t(lang, 'Start Screening', 'স্ক্রিনিং শুরু করুন')}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Free Sessions & Replacements strip (visible here on mobile/tablet, side panel on desktop) */}
            <div className="grid grid-cols-2 gap-3 lg:hidden">
              <button
                type="button"
                onClick={() => navigate('/mother/support')}
                className="mj-card rounded-2xl px-4 py-3 flex items-center justify-between hover:shadow-mj-lg transition"
              >
                <span className="text-xs text-gray-600">{t(lang, 'Free Sessions', 'ফ্রি সেশন')}</span>
                <span className="text-lg font-extrabold text-[#3E1C71]">
                  {entitlement.free_sessions_remaining}
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/mother/support')}
                className="mj-card rounded-2xl px-4 py-3 flex items-center justify-between hover:shadow-mj-lg transition"
              >
                <span className="text-xs text-gray-600">{t(lang, 'Replacements', 'পরিবর্তন')}</span>
                <span className="text-lg font-extrabold text-[#3E1C71]">
                  {entitlement.replacements_remaining}/2
                </span>
              </button>
            </div>

            {/* 2x2 Primary Feature Cards matching Figma, expands to 4-col on sm/md tablet */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/mother/support')}
                className="mj-card rounded-3xl p-5 flex flex-col items-center justify-center text-center gap-3 hover:shadow-mj-lg hover:-translate-y-0.5 transition min-h-[152px]"
              >
                <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center text-[#5E2B97]">
                  <CalendarDays className="w-7 h-7" />
                </div>
                <p className="font-semibold text-sm text-[#240E47] leading-snug">
                  {t(lang, 'Take Your Free Counselling', 'আপনার ফ্রি কাউন্সেলিং নিন')}
                </p>
              </button>

              <button
                type="button"
                onClick={() => navigate('/mother/chat')}
                className="mj-card rounded-3xl p-5 flex flex-col items-center justify-center text-center gap-3 hover:shadow-mj-lg hover:-translate-y-0.5 transition min-h-[152px]"
              >
                <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center text-[#5E2B97]">
                  <Bot className="w-7 h-7" />
                </div>
                <p className="font-semibold text-sm text-[#240E47] leading-snug">
                  {t(lang, 'Chat with Matri-Jotno AI', 'মাতৃ যত্ন AI-এর সাথে কথা বলুন')}
                </p>
              </button>

              <button
                type="button"
                onClick={() => navigate('/mother/community')}
                className="mj-card rounded-3xl p-5 flex flex-col items-center justify-center text-center gap-3 hover:shadow-mj-lg hover:-translate-y-0.5 transition min-h-[152px]"
              >
                <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center text-[#5E2B97]">
                  <Users className="w-7 h-7" />
                </div>
                <p className="font-semibold text-sm text-[#240E47] leading-snug">
                  {t(lang, 'Join the Community', 'কমিউনিটিতে যুক্ত হোন')}
                </p>
              </button>

              <button
                type="button"
                onClick={() => navigate('/mother/relax')}
                className="mj-card rounded-3xl p-4 flex flex-col items-center justify-center text-center gap-2 hover:shadow-mj-lg hover:-translate-y-0.5 transition min-h-[152px]"
              >
                <MeditationIllustration className="w-16 h-16" />
                <p className="font-semibold text-sm text-[#240E47] leading-snug">
                  {t(lang, 'Relax & Breathe', 'রিল্যাক্স ও শ্বাস-প্রশ্বাস')}
                </p>
              </button>
            </div>

            {/* Mini Games & Couple Multiplayer Quick Card */}
            <button
              type="button"
              onClick={() => navigate('/mother/games')}
              className="w-full mj-card rounded-3xl p-4 flex items-center gap-3.5 text-left hover:shadow-mj-lg hover:-translate-y-0.5 transition"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
                <Gamepad2 className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm text-[#240E47]">
                  {t(lang, 'Mini Games & Couple Play 💜', 'মিনি গেমস ও স্বামী-স্ত্রী খেলা 💜')}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {t(lang, 'Memory Match, Bubble Pop, 2048 & live Husband–Wife multiplayer!', 'মেমোরি ম্যাচ, বাবল পপ, ২০৪৮ এবং একসাথে খেলার গেমস!')}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5E2B97] shrink-0" />
            </button>
          </div>

          {/* Right Companion Column on Desktop / Footer Artwork on Mobile */}
          <div className="lg:col-span-4 space-y-4">
            <div className="hidden lg:grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => navigate('/mother/support')}
                className="mj-card rounded-2xl p-4 text-left hover:shadow-mj-lg transition"
              >
                <span className="text-[11px] text-gray-500 block">{t(lang, 'Free Sessions', 'ফ্রি সেশন')}</span>
                <span className="text-2xl font-extrabold text-[#3E1C71] mt-1 block">
                  {entitlement.free_sessions_remaining}
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/mother/support')}
                className="mj-card rounded-2xl p-4 text-left hover:shadow-mj-lg transition"
              >
                <span className="text-[11px] text-gray-500 block">{t(lang, 'Replacements', 'পরিবর্তন')}</span>
                <span className="text-2xl font-extrabold text-[#3E1C71] mt-1 block">
                  {entitlement.replacements_remaining}/2
                </span>
              </button>
            </div>

            <div className="lg:mj-card lg:rounded-3xl lg:p-6 flex flex-col items-center text-center pt-1">
              <MotherBabyIllustration className="w-40 h-40 lg:w-44 lg:h-44" />
              <p className="hidden lg:block font-display text-sm text-[#3E1C71] mt-2">
                {t(lang, 'Your well-being matters just as much as your baby’s.', 'আপনার সুস্থতাও আপনার শিশুর মতোই গুরুত্বপূর্ণ।')}
              </p>
              <div className="w-full grid grid-cols-2 gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => navigate('/mother/baby-log')}
                  className="px-3 py-2.5 rounded-2xl bg-purple-50 hover:bg-purple-100 border border-purple-200/70 text-[11px] font-bold text-[#3E1C71] transition"
                >
                  🍼 {t(lang, 'Baby Care Log', 'শিশুর যত্ন লগ')}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/mother/safety-plan')}
                  className="px-3 py-2.5 rounded-2xl bg-purple-50 hover:bg-purple-100 border border-purple-200/70 text-[11px] font-bold text-[#3E1C71] transition"
                >
                  🛡️ {t(lang, 'Safety Plan', 'নিরাপত্তা পরিকল্পনা')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MobileShell>
  );
};

interface MoodRecord {
  id: string;
  mood: string;
  note?: string | null;
  log_date: string;
  created_at: string;
}

const MOOD_EMOJI_MAP: Record<string, string> = {
  happy: '😊',
  calm: '🙂',
  neutral: '😐',
  tired: '😮‍💨',
  sad: '🙁',
  anxious: '😟',
  stressed: '😣',
  overwhelmed: '😢',
};

export const MotherProgressPage: React.FC = () => {
  const { lang } = useApp();
  const [entries, setEntries] = useState<MoodRecord[]>([]);
  const [selectedMood, setSelectedMood] = useState('calm');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const loadMoods = () => {
    apiFetch<{ entries: MoodRecord[] }>('/api/mother/moods')
      .then((d) => setEntries(d.entries || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadMoods();
  }, []);

  const saveMood = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/mother/moods', {
        method: 'POST',
        body: JSON.stringify({ mood: selectedMood, note }),
      });
      syncSelfCareToSupabase('mood_check_in', { mood: selectedMood, note }).catch(() => {});
      setNote('');
      loadMoods();
    } finally {
      setSaving(false);
    }
  };

  // Build 7-day strip (S M T W T F S)
  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const today = new Date();
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    const iso = d.toISOString().slice(0, 10);
    const match = entries.find((e) => e.log_date === iso);
    return {
      label: dayLabels[d.getDay()],
      iso,
      emoji: match ? MOOD_EMOJI_MAP[match.mood] || '🙂' : null,
    };
  });

  const checkInsCount = weekDays.filter((w) => w.emoji).length;

  return (
    <MobileShell showBack bottomNav="mother" activeTab="progress" title="Matri-Jotno">
      <div className="px-4 sm:px-6 pt-5 pb-8 space-y-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            {t(lang, 'YOUR EMOTIONAL RHYTHM', 'আপনার আবেগের ছন্দ')}
          </p>
          <h1 className="font-sans text-2xl sm:text-3xl font-bold text-[#3E1C71] mt-1">
            {t(lang, 'Mood History & Progress', 'মুড ইতিহাস ও অগ্রগতি')}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {t(lang, "A gentle view of how you've been feeling over time.", 'সময়ের সাথে আপনার অনুভূতির একটি কোমল চিত্র।')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-4">
            {/* This week card matching Figma */}
            <div className="mj-card rounded-3xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-sans text-sm font-bold text-[#240E47]">
                  {t(lang, 'This week', 'এই সপ্তাহ')}
                </h2>
                <span className="text-xs text-gray-500">
                  {checkInsCount} {t(lang, 'check-ins', 'চেক-ইন')}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-2 text-center">
                {weekDays.map((d) => (
                  <div key={d.iso} className="flex flex-col items-center gap-2">
                    <span className="text-[11px] text-gray-400 font-semibold">{d.label}</span>
                    <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-xl">
                      {d.emoji || <span className="w-1.5 h-1.5 rounded-full bg-purple-300" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Gentle reminder card matching Figma */}
            <div className="mj-card-soft rounded-3xl p-4 flex items-start gap-3">
              <Heart className="w-5 h-5 text-[#5E2B97] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#240E47]">
                  {t(lang, 'A gentle reminder', 'একটি কোমল স্মরণ')}
                </p>
                <p className="text-xs text-gray-600 mt-0.5">
                  {t(
                    lang,
                    'Every feeling is valid. Checking in regularly is what matters most.',
                    'আপনার প্রতিটি অনুভূতিই গুরুত্বপূর্ণ। নিয়মিত নিজের খোঁজ নেওয়াই সবচেয়ে বড় বিষয়।'
                  )}
                </p>
              </div>
            </div>

            {/* Recent entries */}
            {entries.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#3E1C71] px-1">
                  {t(lang, 'Recent Private Check-ins', 'সাম্প্রতিক গোপন চেক-ইন')}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {entries.slice(0, 6).map((e) => (
                    <div key={e.id} className="mj-card rounded-2xl p-3.5 flex items-center gap-3">
                      <span className="text-2xl">{MOOD_EMOJI_MAP[e.mood] || '🙂'}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold capitalize text-[#240E47]">{e.mood}</span>
                          <span className="text-[11px] text-gray-400">{e.log_date}</span>
                        </div>
                        {e.note && <p className="text-xs text-gray-600 truncate mt-0.5">{e.note}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right column: Record detailed mood entry */}
          <form onSubmit={saveMood} className="lg:col-span-5 mj-card rounded-3xl p-5 space-y-3.5 lg:sticky lg:top-20">
            <p className="text-sm font-bold text-[#3E1C71]">
              {t(lang, 'Log how you feel right now', 'এই মুহূর্তে কেমন লাগছে তা লিখুন')}
            </p>
            <div className="flex flex-wrap gap-2">
              {[...QUICK_MOODS, ...EXTRA_MOODS].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMood(m.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border flex items-center gap-1.5 transition ${
                    selectedMood === m.id
                      ? 'bg-[#EDE2FA] border-[#5E2B97] text-[#240E47]'
                      : 'bg-white border-purple-100 text-gray-600'
                  }`}
                >
                  <span>{m.emoji}</span>
                  <span>{lang === 'bn' ? m.labelBn : m.labelEn}</span>
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t(lang, 'Optional private reflection...', 'ঐচ্ছিক ব্যক্তিগত অনুভূতি লিখুন...')}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-purple-200/80 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full mj-btn-primary py-3 rounded-2xl text-xs font-bold"
            >
              {saving ? t(lang, 'Saving...', 'সংরক্ষণ হচ্ছে...') : t(lang, 'Save Mood Entry', 'মুড সংরক্ষণ করুন')}
            </button>
          </form>
        </div>
      </div>
    </MobileShell>
  );
};
