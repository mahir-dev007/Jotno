import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Apple,
  BarChart3,
  BookOpen,
  Check,
  ChevronRight,
  Droplet,
  Heart,
  Lightbulb,
  Moon,
  Palette,
  PenLine,
  Scissors,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api';
import { readLocalCache, syncSelfCareToSupabase, writeLocalCache } from '../../lib/syncStore';
import { useApp } from '../../context/AppContext';
import { t } from '../../i18n/translations';
import { MeditationIllustration, MotherBabyIllustration } from '../../components/Artwork';
import { MobileShell } from '../../components/MobileShell';

export const RelaxHubPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();

  const items = [
    {
      path: '/mother/relax/water',
      icon: Droplet,
      title: t(lang, 'Drink Water', 'পানি পান করুন'),
      desc: t(lang, 'Stay hydrated — it helps with mood and energy.', 'পর্যাপ্ত পানি পান করুন — এটি মন ও শক্তি ভালো রাখে।'),
    },
    {
      path: '/mother/relax/breathing',
      icon: Heart,
      title: t(lang, 'Guided Breathing Timer', 'গাইডেড শ্বাস-প্রশ্বাস টাইমার'),
      desc: t(lang, 'Follow a gentle 4-4-6 visual breathing pacer for 1 calm minute.', 'শান্ত হতে ৪-৪-৬ শ্বাস-প্রশ্বাসের কোমল টাইমার অনুসরণ করুন।'),
    },
    {
      path: '/mother/relax/meditation',
      icon: Sparkles,
      title: t(lang, 'Try a Short Meditation', 'সংক্ষিপ্ত মেডিটেশন চেষ্টা করুন'),
      desc: t(lang, 'Take a few minutes to breathe and relax.', 'কয়েক মিনিট গভীর শ্বাস নিন এবং শান্ত হোন।'),
    },
    {
      path: '/mother/relax/sleep',
      icon: Moon,
      title: t(lang, 'Get Enough Rest', 'পর্যাপ্ত বিশ্রাম নিন'),
      desc: t(lang, 'Rest when you can — your well-being matters.', 'সুযোগ পেলেই বিশ্রাম নিন — আপনার সুস্থতা গুরুত্বপূর্ণ।'),
    },
    {
      path: '/mother/relax/hobbies',
      icon: BookOpen,
      title: t(lang, 'Do Something You Love', 'পছন্দের কিছু করুন'),
      desc: t(lang, "Enjoy a favorite hobby or activity, even if it's small.", 'ছোট হলেও নিজের পছন্দের শখকে সময় দিন।'),
    },
    {
      path: '/mother/relax/nutritionist',
      icon: Apple,
      title: t(lang, 'Nutritionist', 'পুষ্টিবিদ'),
      desc: t(lang, 'Learn about nutritionist support.', 'পুষ্টিবিদ সহায়তা সম্পর্কে জানুন।'),
    },
  ];

  return (
    <MobileShell showBack bottomNav="mother" activeTab="home" title="Matri-Jotno">
      <div className="px-4 sm:px-6 pt-5 pb-10 space-y-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#240E47]">
            {t(lang, "You're doing great! ♡", 'আপনি দারুণ করছেন! ♡')}
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            {t(
              lang,
              'Here are some gentle self-care tips to support your mind and body today:',
              'আজ আপনার মন ও শরীরকে ভালো রাখার জন্য কিছু কোমল আত্ম-যত্ন:'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className="w-full mj-card rounded-3xl p-4 flex items-center gap-4 text-left hover:shadow-mj-lg hover:-translate-y-0.5 transition"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <p className="font-display text-base font-bold text-[#240E47]">{item.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-purple-400 shrink-0" />
              </button>
            );
          })}
        </div>

        <div className="flex justify-center pt-1">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 border border-purple-200/70 text-xs text-[#3E1C71] font-medium">
            <Lightbulb className="w-4 h-4 text-[#784BA8]" />
            {t(lang, 'Small steps make a big difference. ♡', 'ছোট ছোট পদক্ষেপ বড় পরিবর্তন আনে। ♡')}
          </div>
        </div>

        <div className="flex justify-center">
          <MotherBabyIllustration className="w-40 h-40" />
        </div>
      </div>
    </MobileShell>
  );
};

interface HydrationSession {
  id: string;
  label: string;
  ml: number;
  subtitle: string;
}

const DEFAULT_HYDRATION_SESSIONS: HydrationSession[] = [
  { id: 'morning', label: 'Morning', ml: 400, subtitle: 'Start gently with your first sips.' },
  { id: 'late_morning', label: 'Late Morning', ml: 400, subtitle: 'A calm pause to refresh and recharge.' },
  { id: 'afternoon', label: 'Afternoon', ml: 500, subtitle: 'Keep a glass nearby while you rest.' },
  { id: 'evening', label: 'Evening', ml: 400, subtitle: 'A little refill for a softer evening.' },
  { id: 'night', label: 'Night', ml: 300, subtitle: 'Finish your day with gentle care.' },
];

export const DrinkWaterPage: React.FC = () => {
  const { user, lang } = useApp();
  const [sessions, setSessions] = useState<HydrationSession[]>(DEFAULT_HYDRATION_SESSIONS);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [totalMl, setTotalMl] = useState(0);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const goalMl = 2000;
  const todayKey = `hydration_${user?.id || 'anon'}_${new Date().toISOString().slice(0, 10)}`;

  useEffect(() => {
    const cached = readLocalCache<{ completedIds?: string[]; totalMl?: number } | null>(todayKey, null);
    if (cached?.completedIds) {
      setCompletedIds(cached.completedIds);
      setTotalMl(cached.totalMl || 0);
    }
    apiFetch<{ sessions: HydrationSession[]; completedIds: string[]; totalMl: number }>(
      '/api/mother/hydration'
    )
      .then((d) => {
        if (d.sessions && d.sessions.length > 0) setSessions(d.sessions);
        const ids = Array.isArray(d.completedIds) ? d.completedIds : [];
        const ml = typeof d.totalMl === 'number' ? d.totalMl : 0;
        setCompletedIds(ids);
        setTotalMl(ml);
        writeLocalCache(todayKey, { completedIds: ids, totalMl: ml });
      })
      .catch(() => {
        // Keep user+date-scoped local cache if temporarily offline
      });
  }, [todayKey]);

  const toggleSession = async (id: string) => {
    const prevIds = completedIds;
    const prevMl = totalMl;
    const next = completedIds.includes(id)
      ? completedIds.filter((x) => x !== id)
      : [...completedIds, id];
    const optimisticMl = sessions.reduce((sum, s) => (next.includes(s.id) ? sum + s.ml : sum), 0);

    setCompletedIds(next);
    setTotalMl(optimisticMl);
    setSavingId(id);
    setFeedback(null);

    try {
      const res = await apiFetch<{ totalMl: number; completedIds: string[] }>('/api/mother/hydration', {
        method: 'PUT',
        body: JSON.stringify({ completedIds: next }),
      });
      setCompletedIds(res.completedIds);
      setTotalMl(res.totalMl);
      writeLocalCache(todayKey, { completedIds: res.completedIds, totalMl: res.totalMl });
      syncSelfCareToSupabase('hydration', { completedIds: res.completedIds, totalMl: res.totalMl }).catch(() => {});
      setFeedback({
        type: 'ok',
        text: t(lang, 'Water intake saved ♥', 'পানি পানের তথ্য সংরক্ষিত হয়েছে ♥'),
      });
      setTimeout(() => setFeedback(null), 2000);
    } catch (err) {
      setCompletedIds(prevIds);
      setTotalMl(prevMl);
      setFeedback({
        type: 'err',
        text:
          err instanceof ApiError
            ? err.message
            : t(lang, 'Could not save water intake. Please try again.', 'পানি পানের তথ্য সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।'),
      });
    } finally {
      setSavingId(null);
    }
  };

  const pct = Math.min(100, Math.round((totalMl / goalMl) * 100));
  const remaining = Math.max(0, goalMl - totalMl);

  return (
    <MobileShell showBack bottomNav="mother" activeTab="home" title="Relax & Breathe">
      <div className="px-4 sm:px-6 pt-5 pb-10 space-y-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            {t(lang, 'GENTLE SELF-CARE', 'কোমল আত্ম-যত্ন')}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#240E47] mt-1">
            {t(lang, 'Drink Water', 'পানি পান করুন')}
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            {t(
              lang,
              'A little hydration goes a long way. Take care of yourself, one glass at a time.',
              'অল্প অল্প করে পানি পান করাও দারুণ উপকারী। এক গ্লাস করে নিজের যত্ন নিন।'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-4">
        {/* Ring + progress card matching Figma */}
        <div className="mj-card rounded-3xl p-5 flex items-center gap-5">
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center shrink-0"
            style={{
              background: `conic-gradient(#6B3FA0 ${pct * 3.6}deg, #E7DDF5 0deg)`,
            }}
          >
            <div className="w-[74px] h-[74px] rounded-full bg-white flex flex-col items-center justify-center">
              <Droplet className="w-4 h-4 text-[#6B3FA0]" />
              <span className="text-sm font-extrabold text-[#240E47]">{pct}%</span>
            </div>
          </div>
          <div className="flex-1">
            <p className="text-[11px] text-gray-500">{t(lang, 'Consumed today', 'আজ পান করা হয়েছে')}</p>
            <p className="text-2xl font-extrabold text-[#240E47]">
              {totalMl.toLocaleString()} ml{' '}
              <span className="text-xs font-normal text-gray-400">/ 2,000 ml</span>
            </p>
            <div className="w-full h-2 rounded-full bg-purple-100 mt-2 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#5E2B97] to-[#9F74D1] transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-[11px] text-gray-500 mt-1.5">
              {remaining.toLocaleString()} ml {t(lang, 'remaining', 'বাকি')}
            </p>
          </div>
        </div>

          </div>

          <div className="lg:col-span-7 space-y-3">
        <div>
          <p className="text-sm font-bold text-[#240E47]">
            {t(lang, "Today's hydration schedule", 'আজকের পানি পানের সূচি')}
          </p>
          <p className="text-xs text-gray-500">
            {completedIds.length} of {sessions.length} {t(lang, 'sessions complete', 'সেশন সম্পন্ন')}
          </p>
        </div>

        <div className="space-y-3">
          {feedback && (
            <div
              className={`px-3.5 py-2.5 rounded-2xl text-xs font-semibold ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border border-rose-200 text-rose-700'
              }`}
            >
              {feedback.text}
            </div>
          )}
          {sessions.map((s) => {
            const done = completedIds.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                disabled={savingId === s.id}
                onClick={() => toggleSession(s.id)}
                className={`w-full mj-card rounded-2xl p-4 flex items-center gap-3.5 text-left transition disabled:opacity-70 ${
                  done ? 'ring-2 ring-[#784BA8]/50 bg-purple-50/70' : ''
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
                  <Droplet className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-[#240E47]">
                    {s.label} <span className="text-xs font-semibold text-[#784BA8] ml-1">{s.ml} ml</span>
                  </p>
                  <p className="text-[11px] text-gray-500 mt-0.5">{s.subtitle}</p>
                </div>
                <div
                  className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition ${
                    done
                      ? 'bg-[#5E2B97] border-[#5E2B97] text-white'
                      : 'border-purple-300 bg-white'
                  }`}
                >
                  {done && <Check className="w-4 h-4" />}
                </div>
              </button>
            );
          })}
        </div>

        <div className="text-center space-y-1 pt-2">
          <p className="text-xs font-bold text-[#3E1C71]">
            You've completed {completedIds.length} out of {sessions.length} hydration sessions today!
          </p>
          <p className="text-[10px] text-gray-500">
            This is a gentle daily plan. Your hydration needs may vary based on your health and professional advice.
          </p>
        </div>
          </div>
        </div>
      </div>
    </MobileShell>
  );
};

export const MeditationComingSoonPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();

  return (
    <MobileShell showBack bottomNav="mother" activeTab="home" title="Relax & Breathe" maxWidth="medium">
      <div className="px-6 pt-8 pb-12 flex flex-col items-center text-center">
        <span className="px-4 py-1 rounded-full bg-white border border-purple-200 text-[10px] font-bold tracking-[0.2em] uppercase text-[#5E2B97]">
          {t(lang, 'COMING SOON', 'শীঘ্রই আসছে')}
        </span>

        <div className="my-6">
          <MeditationIllustration className="w-52 h-52" />
        </div>

        <h1 className="font-display text-3xl font-bold text-[#240E47] leading-tight">
          {t(lang, 'Something Peaceful is Coming!', 'শান্তিময় কিছু আসছে!')}
        </h1>
        <p className="text-xs text-gray-600 mt-3 leading-relaxed max-w-xs">
          {t(
            lang,
            "We're working on creating a relaxing meditation experience just for you. Soon, you'll be able to take a moment for yourself, breathe, and find a little peace in your day.",
            'আমরা আপনার জন্য একটি প্রশান্তিদায়ক মেডিটেশন অভিজ্ঞতা তৈরি করছি। শীঘ্রই আপনি নিজের জন্য একটু শান্ত সময় বের করে নিতে পারবেন।'
          )}
        </p>

        <div className="w-full mt-6 p-3.5 rounded-2xl bg-white/80 border border-purple-200 flex items-center justify-center gap-2 text-xs font-semibold text-[#3E1C71]">
          <Heart className="w-4 h-4 text-[#784BA8]" />
          {t(lang, 'Your moment of peace is on its way. Stay tuned!', 'আপনার শান্তির মুহূর্ত আসছে। সাথেই থাকুন!')}
        </div>

        <button
          type="button"
          onClick={() => navigate('/mother/relax')}
          className="mt-4 w-full mj-btn-primary py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2"
        >
          {t(lang, 'Back to Relax & Breathe', 'রিল্যাক্স ও শ্বাস-প্রশ্বাসে ফিরুন')}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </MobileShell>
  );
};

interface SleepLog {
  id: string;
  log_date: string;
  bedtime: string;
  wake_time: string;
  duration_minutes: number;
  quality: string;
  wake_feeling?: string | null;
}

function calcSleepMinutes(bedtime: string, wakeTime: string, wokeUpNight: boolean): number {
  const [bh, bm] = bedtime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  if ([bh, bm, wh, wm].some((n) => Number.isNaN(n))) return 0;
  let start = bh * 60 + bm;
  let end = wh * 60 + wm;
  if (end <= start) end += 24 * 60;
  let diff = end - start;
  if (wokeUpNight) diff = Math.max(0, diff - 45);
  return diff;
}

export const SleepTrackerPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();
  const [bedtime, setBedtime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [sleptWithoutWaking, setSleptWithoutWaking] = useState(true);
  const [calculatedMins, setCalculatedMins] = useState<number | null>(null);
  const [quality, setQuality] = useState('Good');
  const [wakeFeeling, setWakeFeeling] = useState('Relaxed');
  const [logs, setLogs] = useState<SleepLog[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [savedToast, setSavedToast] = useState('');
  const [sleepError, setSleepError] = useState('');
  const [savingSleep, setSavingSleep] = useState(false);

  const loadLogs = () => {
    apiFetch<{ logs: SleepLog[] }>('/api/mother/sleep')
      .then((d) => setLogs(d.logs || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleCalculate = () => {
    setCalculatedMins(calcSleepMinutes(bedtime, wakeTime, !sleptWithoutWaking));
  };

  const handleSave = async () => {
    const mins = calculatedMins ?? calcSleepMinutes(bedtime, wakeTime, !sleptWithoutWaking);
    setCalculatedMins(mins);
    setSavingSleep(true);
    setSleepError('');
    try {
      await apiFetch('/api/mother/sleep', {
        method: 'POST',
        body: JSON.stringify({
          bedtime,
          wakeTime,
          wokeUpNight: !sleptWithoutWaking,
          durationMinutes: mins,
          quality,
          wakeFeeling,
        }),
      });
      syncSelfCareToSupabase('sleep', { bedtime, wakeTime, durationMinutes: mins, quality, wakeFeeling }).catch(() => {});
      setSavedToast(t(lang, 'Sleep record saved gently ♥', 'ঘুমের তথ্য সংরক্ষিত হয়েছে ♥'));
      loadLogs();
      setTimeout(() => setSavedToast(''), 2500);
    } catch (err) {
      setSleepError(err instanceof ApiError ? err.message : t(lang, 'Could not save sleep record.', 'ঘুমের তথ্য সংরক্ষণ করা যায়নি।'));
    } finally {
      setSavingSleep(false);
    }
  };

  const goalMins = 8 * 60;
  const pct = calculatedMins !== null ? Math.min(100, Math.round((calculatedMins / goalMins) * 100)) : 0;
  const hrsText =
    calculatedMins !== null
      ? `${Math.floor(calculatedMins / 60)}h ${calculatedMins % 60}m`
      : '—';
  const remMins = calculatedMins !== null ? Math.max(0, goalMins - calculatedMins) : goalMins;

  return (
    <MobileShell showBack bottomNav="mother" activeTab="home" title="Relax & Breathe">
      <div className="px-4 sm:px-6 pt-5 pb-10 space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
              {t(lang, 'REST & RESTORE', 'বিশ্রাম ও পুনরুজ্জীবন')}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#240E47] mt-0.5">
              {t(lang, 'Get Enough Rest', 'পর্যাপ্ত বিশ্রাম নিন')}
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              {t(lang, "Your body deserves rest. Let's build healthier sleep habits together.", 'আপনার শরীরের বিশ্রাম প্রাপ্য। চলুন একসাথে সুন্দর ঘুমের অভ্যাস গড়ি।')}
            </p>
          </div>
          <span className="px-3.5 py-2 rounded-2xl bg-white shadow-sm border border-purple-100 text-xs font-extrabold text-[#5E2B97]">
            8h
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 space-y-4">
        {/* Sleep Goal Ring Card */}
        <div className="mj-card rounded-3xl p-5 flex items-center gap-4">
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center shrink-0"
            style={{ background: `conic-gradient(#6B3FA0 ${pct * 3.6}deg, #E7DDF5 0deg)` }}
          >
            <div className="w-[74px] h-[74px] rounded-full bg-white flex flex-col items-center justify-center">
              <Moon className="w-4 h-4 text-[#6B3FA0]" />
              <span className="text-sm font-extrabold text-[#240E47]">{pct}%</span>
              <span className="text-[9px] text-gray-400">of ref</span>
            </div>
          </div>
          <div className="flex-1 space-y-2">
            <div>
              <p className="text-[11px] text-gray-500">Total sleep</p>
              <p className="text-xl font-extrabold text-[#240E47]">{hrsText}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 rounded-xl bg-purple-50">
                <p className="text-[10px] text-gray-500">Reference</p>
                <p className="text-xs font-bold text-[#240E47]">8 hrs</p>
              </div>
              <div className="p-2 rounded-xl bg-purple-50">
                <p className="text-[10px] text-gray-500">Remaining</p>
                <p className="text-xs font-bold text-[#240E47]">
                  {(remMins / 60).toFixed(1)} hrs
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sleep times */}
        <div className="mj-card rounded-3xl p-4 space-y-3">
          <p className="text-sm font-bold text-[#240E47]">
            {t(lang, 'Your sleep times', 'আপনার ঘুমের সময়')}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-gray-600">When did you go to bed?</label>
              <input
                type="time"
                value={bedtime}
                onChange={(e) => setBedtime(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-2xl border border-purple-200 bg-white text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-600">When did you wake up?</label>
              <input
                type="time"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-2xl border border-purple-200 bg-white text-sm font-semibold"
              />
            </div>
          </div>
        </div>

        {/* Night wake toggle */}
        <div className="mj-card rounded-3xl p-4 space-y-2">
          <p className="text-sm font-bold text-[#240E47]">Did You Wake Up During the Night?</p>
          <label className="flex items-center gap-3 p-3 rounded-2xl bg-purple-50/80 border border-purple-200/70 cursor-pointer">
            <input
              type="checkbox"
              checked={sleptWithoutWaking}
              onChange={(e) => setSleptWithoutWaking(e.target.checked)}
              className="w-5 h-5 accent-[#5E2B97]"
            />
            <span className="text-xs font-semibold text-[#3E1C71]">I slept without waking up.</span>
          </label>
        </div>

        <button
          type="button"
          onClick={handleCalculate}
          className="w-full py-3.5 rounded-2xl bg-white border border-purple-200 shadow-sm text-sm font-bold text-[#4A2574] flex items-center justify-center gap-2 hover:bg-purple-50 transition"
        >
          <Moon className="w-4 h-4" />
          {t(lang, 'Calculate My Sleep', 'আমার ঘুম হিসাব করুন')}
        </button>

          </div>

          <div className="lg:col-span-6 space-y-4">
        {/* Quality cards */}
        <div className="mj-card rounded-3xl p-4 space-y-3">
          <p className="text-sm font-bold text-[#240E47]">How Was Your Sleep?</p>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'Very Good', desc: 'I feel refreshed.' },
              { id: 'Good', desc: 'I slept comfortably.' },
              { id: 'Fair', desc: 'My sleep was interrupted.' },
              { id: 'Poor', desc: 'I feel tired and unrested.' },
            ].map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setQuality(q.id)}
                className={`p-3 rounded-2xl border text-left transition ${
                  quality === q.id
                    ? 'bg-[#EDE2FA] border-[#5E2B97]'
                    : 'bg-white border-purple-100'
                }`}
              >
                <p className="text-xs font-bold text-[#240E47]">{q.id}</p>
                <p className="text-[10px] text-gray-500 mt-0.5">{q.desc}</p>
              </button>
            ))}
          </div>
          <div>
            <p className="text-[11px] text-gray-500 mb-2">How do you feel after waking up? (Optional)</p>
            <div className="flex flex-wrap gap-2">
              {['Refreshed', 'Relaxed', 'A little tired', 'Exhausted'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setWakeFeeling(chip)}
                  className={`px-3 py-1.5 rounded-full text-xs border transition ${
                    wakeFeeling === chip
                      ? 'bg-[#5E2B97] text-white border-[#5E2B97]'
                      : 'bg-white border-purple-200 text-gray-600'
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={savingSleep}
          onClick={handleSave}
          className="w-full mj-btn-primary py-3.5 rounded-2xl text-sm font-bold disabled:opacity-60"
        >
          {savingSleep ? t(lang, 'Saving...', 'সংরক্ষণ হচ্ছে...') : t(lang, 'Save Sleep Record', 'ঘুমের তথ্য সংরক্ষণ করুন')}
        </button>
        {savedToast && <p className="text-center text-xs font-bold text-emerald-700">{savedToast}</p>}
        {sleepError && <p className="text-center text-xs font-bold text-rose-600">{sleepError}</p>}

        {/* My Sleep History collapsible chart */}
        <button
          type="button"
          onClick={() => setShowHistory(!showHistory)}
          className="w-full mj-card rounded-2xl p-4 flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#5E2B97] flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#240E47]">My Sleep History</p>
              <p className="text-[11px] text-gray-500">View daily records and your 7-day chart</p>
            </div>
          </div>
          <ChevronRight className={`w-5 h-5 text-purple-400 transition ${showHistory ? 'rotate-90' : ''}`} />
        </button>

        {showHistory && (
          <div className="mj-card rounded-3xl p-4 space-y-3">
            <div className="flex items-end gap-2 h-28 pt-2">
              {logs.slice(0, 7).reverse().map((l) => {
                const hPct = Math.min(100, Math.round((l.duration_minutes / 480) * 100));
                return (
                  <div key={l.id} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                    <span className="text-[9px] text-[#5E2B97] font-bold">
                      {(l.duration_minutes / 60).toFixed(1)}h
                    </span>
                    <div
                      className="w-full max-w-[28px] rounded-t-lg bg-gradient-to-t from-[#5E2B97] to-[#B794F4]"
                      style={{ height: `${Math.max(12, hPct)}%` }}
                    />
                    <span className="text-[9px] text-gray-400">{l.log_date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="p-3.5 rounded-2xl bg-purple-100/60 flex items-start gap-2.5 text-[11px] text-gray-600">
          <ShieldCheck className="w-4 h-4 text-[#5E2B97] shrink-0 mt-0.5" />
          <span>
            The 8-hour target is a gentle wellness reference, not a medical requirement—newborn care naturally affects sleep.
          </span>
        </div>

        <button
          type="button"
          onClick={() => navigate('/mother/relax')}
          className="w-full py-3 rounded-2xl bg-white border border-purple-200 text-xs font-bold text-[#3E1C71]"
        >
          Back to Relax & Breathe
        </button>
          </div>
        </div>
      </div>
    </MobileShell>
  );
};

interface HobbyEntry {
  id: string;
  hobby_type: string;
  title: string;
  content?: string | null;
  drawing_data_url?: string | null;
  created_at: string;
}

export const HobbiesPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();
  const [activeHobby, setActiveHobby] = useState<'journaling' | 'drawing' | 'reading' | 'knitting' | null>(null);
  const [entries, setEntries] = useState<HobbyEntry[]>([]);
  const [journalTitle, setJournalTitle] = useState('');
  const [journalBody, setJournalBody] = useState('');
  const [savingHobby, setSavingHobby] = useState(false);
  const [hobbyFeedback, setHobbyFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [stitchCount, setStitchCount] = useState(0);
  const [rowCount, setRowCount] = useState(1);

  // Canvas drawing state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#5E2B97');

  const loadEntries = () => {
    apiFetch<{ entries: HobbyEntry[] }>('/api/mother/hobbies')
      .then((d) => setEntries(d.entries || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadEntries();
  }, []);

  const saveJournal = async () => {
    if (!journalBody.trim()) {
      setHobbyFeedback({
        type: 'err',
        text: t(lang, 'Please write a few words before saving.', 'সংরক্ষণ করার আগে কিছু লিখুন।'),
      });
      return;
    }
    setSavingHobby(true);
    setHobbyFeedback(null);
    try {
      const title = journalTitle.trim() || 'Quiet Reflection';
      const content = journalBody.trim();
      await apiFetch('/api/mother/hobbies', {
        method: 'POST',
        body: JSON.stringify({
          hobbyType: 'journaling',
          title,
          content,
        }),
      });
      syncSelfCareToSupabase('journaling', { title, content }).catch(() => {});
      setJournalTitle('');
      setJournalBody('');
      loadEntries();
      setHobbyFeedback({
        type: 'ok',
        text: t(lang, 'Journal entry saved privately ♥', 'জার্নাল এন্ট্রি গোপনে সংরক্ষিত হয়েছে ♥'),
      });
      setTimeout(() => setHobbyFeedback(null), 2800);
    } catch (err) {
      setHobbyFeedback({
        type: 'err',
        text:
          err instanceof ApiError
            ? err.message
            : t(lang, 'Could not save journal entry. Please try again.', 'জার্নাল সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।'),
      });
    } finally {
      setSavingHobby(false);
    }
  };

  const deleteEntry = async (id: string) => {
    try {
      await apiFetch(`/api/mother/hobbies/${id}`, { method: 'DELETE' });
      setEntries((prev) => prev.filter((e) => e.id !== id));
    } catch {
      // ignore
    }
  };

  const saveDrawing = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSavingHobby(true);
    setHobbyFeedback(null);
    try {
      await apiFetch('/api/mother/hobbies', {
        method: 'POST',
        body: JSON.stringify({
          hobbyType: 'drawing',
          title: 'Lavender Sketch',
          drawingDataUrl: canvas.toDataURL('image/png'),
        }),
      });
      syncSelfCareToSupabase('drawing', { title: 'Lavender Sketch' }).catch(() => {});
      loadEntries();
      setHobbyFeedback({
        type: 'ok',
        text: t(lang, 'Artwork saved ♥', 'আঁকা ছবি সংরক্ষিত হয়েছে ♥'),
      });
      setTimeout(() => setHobbyFeedback(null), 2800);
    } catch (err) {
      setHobbyFeedback({
        type: 'err',
        text: err instanceof ApiError ? err.message : t(lang, 'Could not save artwork.', 'ছবি সংরক্ষণ করা যায়নি।'),
      });
    } finally {
      setSavingHobby(false);
    }
  };

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    setDrawing(true);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const comingSoonJoys = [
    { icon: '🌷', label: 'Gardening' },
    { icon: '🎵', label: 'Listening to Music' },
    { icon: '💃', label: 'Dancing' },
    { icon: '🧁', label: 'Cooking & Baking' },
    { icon: '📷', label: 'Photography' },
    { icon: '🎨', label: 'DIY Crafts' },
    { icon: '🎬', label: 'Watching Favourite Movies' },
    { icon: '🌱', label: 'Learning Something New' },
  ];

  return (
    <MobileShell showBack bottomNav="mother" activeTab="home" title="Relax & Breathe">
      <div className="px-4 sm:px-6 pt-5 pb-10 space-y-5">
        <div className="mj-card rounded-3xl p-5">
          <p className="text-[10px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            YOUR PERSONAL SELF-CARE CORNER
          </p>
          <h1 className="font-display text-3xl font-bold text-[#240E47] mt-1">
            {t(lang, 'Do Something You Love 💜', 'পছন্দের কিছু করুন 💜')}
          </h1>
          <p className="text-xs text-gray-600 mt-1.5">
            {t(
              lang,
              'Take a little time for yourself. Your identity extends beyond parenting—and there is zero guilt if today is busy.',
              'নিজের জন্য একটু সময় নিন। মাতৃত্বের বাইরেও আপনার নিজস্ব শখ ও পরিচয় আছে—কোনো তাড়া বা অপরাধবোধ নেই।'
            )}
          </p>
        </div>

        {/* Active interactive studio if user clicked a hobby */}
        {activeHobby === 'journaling' && (
          <div className="mj-card rounded-3xl p-4 space-y-3 border-2 border-[#784BA8]/40">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-[#3E1C71]">My Private Journal</p>
              <button type="button" onClick={() => setActiveHobby(null)} className="text-xs text-gray-400">
                Close
              </button>
            </div>
            <input
              type="text"
              placeholder="Title (optional)"
              value={journalTitle}
              onChange={(e) => setJournalTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-purple-200 text-xs"
            />
            <textarea
              rows={4}
              placeholder="Write freely—your thoughts, gratitude, or anything you need to let out..."
              value={journalBody}
              onChange={(e) => setJournalBody(e.target.value)}
              className="w-full p-3 rounded-xl border border-purple-200 text-xs"
            />
            <button
              type="button"
              disabled={savingHobby}
              onClick={saveJournal}
              className="w-full mj-btn-primary py-2.5 rounded-xl text-xs font-bold disabled:opacity-60"
            >
              {savingHobby
                ? t(lang, 'Saving...', 'সংরক্ষণ হচ্ছে...')
                : t(lang, 'Save Journal Entry', 'জার্নাল সংরক্ষণ করুন')}
            </button>
            {hobbyFeedback && (
              <p
                className={`text-xs font-semibold text-center ${
                  hobbyFeedback.type === 'ok' ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {hobbyFeedback.text}
              </p>
            )}
            {entries.filter((e) => e.hobby_type === 'journaling').map((e) => (
              <div key={e.id} className="p-3 rounded-xl bg-purple-50 text-xs flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-[#240E47]">{e.title}</p>
                  <p className="text-gray-600 mt-0.5 whitespace-pre-wrap">{e.content}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{String(e.created_at).slice(0, 16).replace('T', ' ')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteEntry(e.id)}
                  className="text-gray-400 hover:text-rose-600 p-1 shrink-0"
                  title="Delete entry"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {activeHobby === 'drawing' && (
          <div className="mj-card rounded-3xl p-4 space-y-3 border-2 border-[#784BA8]/40">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-[#3E1C71]">Calm Sketch Pad</p>
              <button type="button" onClick={() => setActiveHobby(null)} className="text-xs text-gray-400">
                Close
              </button>
            </div>
            <div className="flex items-center gap-2">
              {['#5E2B97', '#9F74D1', '#EC4899', '#10B981', '#F59E0B'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setBrushColor(c)}
                  className={`w-6 h-6 rounded-full ${brushColor === c ? 'ring-2 ring-offset-2 ring-[#240E47]' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <button
                type="button"
                onClick={() => {
                  const ctx = canvasRef.current?.getContext('2d');
                  if (ctx && canvasRef.current) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                }}
                className="ml-auto text-xs text-gray-500 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
            </div>
            <canvas
              ref={canvasRef}
              width={320}
              height={200}
              onPointerDown={startDraw}
              onPointerMove={moveDraw}
              onPointerUp={() => setDrawing(false)}
              onPointerLeave={() => setDrawing(false)}
              className="w-full h-48 rounded-2xl bg-[#FAF6FF] border border-purple-200 touch-none cursor-crosshair"
            />
            <button
              type="button"
              disabled={savingHobby}
              onClick={saveDrawing}
              className="w-full mj-btn-primary py-2.5 rounded-xl text-xs font-bold disabled:opacity-60"
            >
              {savingHobby ? t(lang, 'Saving...', 'সংরক্ষণ হচ্ছে...') : t(lang, 'Save Artwork', 'ছবি সংরক্ষণ করুন')}
            </button>
            {hobbyFeedback && (
              <p
                className={`text-xs font-semibold text-center ${
                  hobbyFeedback.type === 'ok' ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {hobbyFeedback.text}
              </p>
            )}
            {entries.filter((e) => e.hobby_type === 'drawing' && e.drawing_data_url).length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
                {entries
                  .filter((e) => e.hobby_type === 'drawing' && e.drawing_data_url)
                  .slice(0, 6)
                  .map((d) => (
                    <div key={d.id} className="relative rounded-xl overflow-hidden border border-purple-100 bg-white">
                      <img src={d.drawing_data_url!} alt={d.title} className="w-full h-24 object-contain" />
                      <button
                        type="button"
                        onClick={() => deleteEntry(d.id)}
                        className="absolute top-1 right-1 p-1 rounded-full bg-white/80 text-gray-500 hover:text-rose-600"
                        title="Delete artwork"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {activeHobby === 'reading' && (
          <div className="mj-card rounded-3xl p-4 space-y-3 border-2 border-[#784BA8]/40">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-[#3E1C71]">Peaceful 2-Minute Reads</p>
              <button type="button" onClick={() => setActiveHobby(null)} className="text-xs text-gray-400">
                Close
              </button>
            </div>
            <div className="p-3.5 rounded-2xl bg-purple-50 text-xs text-gray-700 leading-relaxed space-y-2">
              <p className="font-bold text-[#3E1C71]">“You are still you.”</p>
              <p>
                Becoming a mother expands your world, yet the person you were before—your laughter, curiosity, and quiet dreams—still lives gently within you. Five peaceful pages while holding warm tea is a worthy pause.
              </p>
            </div>
          </div>
        )}

        {activeHobby === 'knitting' && (
          <div className="mj-card rounded-3xl p-4 space-y-3 border-2 border-[#784BA8]/40 text-center">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-[#3E1C71]">Mindful Stitch Counter</p>
              <button type="button" onClick={() => setActiveHobby(null)} className="text-xs text-gray-400">
                Close
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-purple-50">
                <p className="text-[11px] text-gray-500">Stitches</p>
                <p className="text-2xl font-extrabold text-[#3E1C71]">{stitchCount}</p>
                <button
                  type="button"
                  onClick={() => setStitchCount((c) => c + 1)}
                  className="mt-2 px-4 py-1.5 rounded-full bg-[#5E2B97] text-white text-xs font-bold"
                >
                  +1 Stitch
                </button>
              </div>
              <div className="p-3 rounded-2xl bg-purple-50">
                <p className="text-[11px] text-gray-500">Row</p>
                <p className="text-2xl font-extrabold text-[#3E1C71]">{rowCount}</p>
                <button
                  type="button"
                  onClick={() => {
                    setRowCount((r) => r + 1);
                    setStitchCount(0);
                  }}
                  className="mt-2 px-4 py-1.5 rounded-full bg-[#784BA8] text-white text-xs font-bold"
                >
                  Next Row
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Four specified activity cards matching Figma */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              key: 'journaling' as const,
              icon: PenLine,
              title: 'Journaling',
              desc: 'Write down your thoughts, feelings, or little moments from your day.',
              cta: 'Start Journaling',
            },
            {
              key: 'drawing' as const,
              icon: Palette,
              title: 'Drawing & Painting',
              desc: 'Express yourself through colours, creativity, and art.',
              cta: 'Start Creating',
            },
            {
              key: 'reading' as const,
              icon: BookOpen,
              title: 'Reading',
              desc: 'Escape into a story or enjoy a few peaceful pages of your favourite book.',
              cta: 'Start Reading',
            },
            {
              key: 'knitting' as const,
              icon: Scissors,
              title: 'Knitting',
              desc: 'Enjoy a relaxing creative activity, one stitch at a time.',
              cta: 'Start Knitting',
            },
          ].map((h) => {
            const Icon = h.icon;
            return (
              <div key={h.key} className="mj-card rounded-3xl p-4 flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
                  <Icon className="w-7 h-7" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-[#240E47]">{h.title}</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">{h.desc}</p>
                  <button
                    type="button"
                    onClick={() => setActiveHobby(h.key)}
                    className="mt-2.5 px-4 py-1.5 rounded-full bg-[#6B3FA0] text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    {h.cta} <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* More Little Joys Coming Soon ✨ */}
        <div>
          <h2 className="font-sans text-base font-bold text-[#240E47]">More Little Joys Coming Soon ✨</h2>
          <p className="text-xs text-gray-500">We're preparing more gentle ways to make time for you.</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
            {comingSoonJoys.map((j) => (
              <div
                key={j.label}
                className="rounded-2xl border border-dashed border-purple-300/80 bg-white/50 p-4 flex flex-col items-center text-center gap-1.5"
              >
                <span className="text-2xl">{j.icon}</span>
                <p className="text-xs font-semibold text-[#3E1C71]">{j.label}</p>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-[9px] font-bold text-purple-600 uppercase">
                  Coming Soon
                </span>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/mother/relax')}
          className="w-full py-3 rounded-2xl bg-white border border-purple-200 text-xs font-bold text-[#3E1C71]"
        >
          Back to Relax & Breathe
        </button>
      </div>
    </MobileShell>
  );
};

export const NutritionistPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();

  return (
    <MobileShell showBack bottomNav="mother" activeTab="home" title="Matri-Jotno" maxWidth="medium">
      <div className="px-5 pt-10 pb-12 space-y-5">
        <div className="mj-card rounded-3xl p-7 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center">
            <Apple className="w-10 h-10" />
          </div>
          <span className="mt-4 px-3.5 py-1 rounded-full bg-[#EDE2FA] text-xs font-bold text-[#5E2B97]">
            {t(lang, 'Upcoming', 'শীঘ্রই আসছে')}
          </span>
          <h1 className="font-display text-3xl font-bold text-[#240E47] mt-3">
            {t(lang, 'Nutritionist', 'পুষ্টিবিদ')}
          </h1>
          <p className="text-sm text-gray-600 mt-2 max-w-xs">
            {t(
              lang,
              "Nutritionist support isn't available in Matri-Jotno yet. Soon you'll be able to browse verified maternal nutritionists and receive tailored postpartum meal guidance.",
              'মাতৃ যত্নে পুষ্টিবিদ সহায়তা এখনো চালু হয়নি। শীঘ্রই যাচাইকৃত পুষ্টিবিদের সাথে পরামর্শ ও প্রসবোত্তর খাদ্যতালিকা যুক্ত হবে।'
            )}
          </p>
          <button
            type="button"
            onClick={() => navigate('/mother/relax')}
            className="mt-6 px-7 py-3 rounded-full mj-btn-primary text-xs font-bold"
          >
            {t(lang, 'Back to self-care tips', 'আত্ম-যত্নে ফিরে যান')}
          </button>
        </div>

        {/* Educational preview per PDF §4.11 */}
        <div className="mj-card-soft rounded-3xl p-5 space-y-2">
          <p className="text-xs font-bold text-[#3E1C71]">
            {t(lang, 'Gentle Postpartum Nutrition Reminders', 'প্রসবোত্তর পুষ্টির সাধারণ টিপস')}
          </p>
          <ul className="text-xs text-gray-600 space-y-1.5 list-disc pl-4">
            <li>Iron, protein, calcium, and steady hydration support recovery and energy.</li>
            <li>Keep easy, nourishing snacks nearby during feeding sessions.</li>
            <li>Nutritionists support healthy eating habits and do not diagnose or treat postpartum depression.</li>
          </ul>
        </div>
      </div>
    </MobileShell>
  );
};
