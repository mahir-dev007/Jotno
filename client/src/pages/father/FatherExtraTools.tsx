import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Heart,
  MessageSquareHeart,
  Moon,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { t } from '../../i18n/translations';
import { MobileShell } from '../../components/MobileShell';

interface RestShift {
  id: string;
  shift_date: string;
  title: string;
  start_time: string;
  end_time: string;
  duration_hours: number;
  completed: number;
}

export const FatherRestPlannerPage: React.FC = () => {
  const { lang } = useApp();
  const [shifts, setShifts] = useState<RestShift[]>([]);
  const [protectedHours, setProtectedHours] = useState(0);
  const [shiftFeedback, setShiftFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [form, setForm] = useState({
    title: 'Night Baby Watch (Protected Sleep)',
    startTime: '22:00',
    endTime: '02:00',
    durationHours: '4',
  });

  const load = () => {
    apiFetch<{ shifts: RestShift[]; protectedHours: number }>('/api/father/rest-shifts')
      .then((d) => {
        setShifts(d.shifts || []);
        setProtectedHours(d.protectedHours || 0);
      })
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const addShift = async (e: React.FormEvent) => {
    e.preventDefault();
    setShiftFeedback(null);
    try {
      await apiFetch('/api/father/rest-shifts', {
        method: 'POST',
        body: JSON.stringify({ ...form, durationHours: Number(form.durationHours) || 2 }),
      });
      load();
      setShiftFeedback({ type: 'ok', text: t(lang, 'Rest shift saved 💜', 'বিশ্রাম শিফট সংরক্ষিত হয়েছে 💜') });
      setTimeout(() => setShiftFeedback(null), 2500);
    } catch (err) {
      setShiftFeedback({ type: 'err', text: err instanceof ApiError ? err.message : 'Could not save shift.' });
    }
  };

  const toggleShift = async (s: RestShift) => {
    try {
      await apiFetch(`/api/father/rest-shifts/${s.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !s.completed }),
      });
      load();
    } catch {
      // ignore
    }
  };

  const removeShift = async (id: string) => {
    try {
      await apiFetch(`/api/father/rest-shifts/${id}`, { method: 'DELETE' });
      load();
    } catch {
      // ignore
    }
  };

  return (
    <MobileShell showBack bottomNav="father" activeTab="dashboard" title="Protected Rest Planner">
      <div className="px-4 sm:px-6 pt-5 pb-10 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
              PRACTICAL SLEEP PROTECTION
            </p>
            <h1 className="font-display text-3xl font-bold text-[#240E47] mt-1">
              {t(lang, 'Night-Shift & Rest Planner', 'বিশ্রাম ও রাতের শিফট পরিকল্পনাকারী')}
            </h1>
            <p className="text-xs text-gray-600 mt-1">
              Protecting uninterrupted blocks of sleep is one of the highest-impact ways a father supports postpartum recovery.
            </p>
          </div>
          <div className="mj-card rounded-2xl px-4 py-3 text-center">
            <p className="text-2xl font-extrabold text-[#5E2B97]">{protectedHours}h</p>
            <p className="text-[10px] text-gray-500 font-semibold">Rest Protected</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form onSubmit={addShift} className="lg:col-span-5 mj-card rounded-3xl p-5 space-y-3">
            <p className="text-sm font-bold text-[#240E47] flex items-center gap-2">
              <Moon className="w-4 h-4 text-[#5E2B97]" /> Schedule a Protected Rest Block
            </p>
            <div>
              <label className="text-xs font-semibold text-gray-700">Shift Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs font-semibold text-gray-700">Start</label>
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-700">End</label>
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700">Duration (hours)</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="12"
                value={form.durationHours}
                onChange={(e) => setForm({ ...form, durationHours: e.target.value })}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs"
              />
            </div>
            <button type="submit" className="w-full mj-btn-primary py-3 rounded-2xl text-xs font-bold">
              Commit to This Shift
            </button>
            {shiftFeedback && (
              <p className={`text-xs font-semibold text-center ${shiftFeedback.type === 'ok' ? 'text-emerald-700' : 'text-rose-600'}`}>
                {shiftFeedback.text}
              </p>
            )}
          </form>

          <div className="lg:col-span-7 space-y-2.5">
            <p className="text-xs font-bold text-[#3E1C71] uppercase tracking-wider px-1">
              Your Committed Rest Shifts ({shifts.length})
            </p>
            {shifts.length === 0 ? (
              <div className="mj-card rounded-3xl p-6 text-center text-xs text-gray-500">
                No rest shifts planned yet. Add your first protected sleep window on the left.
              </div>
            ) : (
              shifts.map((s) => (
              <div key={s.id} className="mj-card rounded-2xl p-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleShift(s)}
                  className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center shrink-0 ${
                    s.completed ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-purple-300 bg-white'
                  }`}
                >
                  {s.completed ? <Check className="w-4 h-4" /> : null}
                </button>
                <div className="flex-1">
                  <p className={`text-sm font-bold ${s.completed ? 'line-through text-gray-400' : 'text-[#240E47]'}`}>
                    {s.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    {s.shift_date} · {s.start_time} – {s.end_time} ({s.duration_hours} hrs)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeShift(s.id)}
                  className="p-2 text-gray-400 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              ))
            )}
          </div>
        </div>
      </div>
    </MobileShell>
  );
};

const CONVERSATION_SCRIPTS = [
  {
    situationEn: 'When she is crying or feels overwhelmed',
    situationBn: 'যখন তিনি কাঁদছেন বা দিশেহারা বোধ করছেন',
    sayEn: '“You don’t have to explain anything right now. I am right here beside you, and I’ve got the baby.”',
    sayBn: '“এখন কিছু ব্যাখ্যা করার দরকার নেই। আমি তোমার পাশেই আছি, আর বাবুকে আমি দেখছি।”',
    avoidEn: '“Why are you crying? We have a healthy baby, you should be happy.”',
    avoidBn: '“তুমি কাঁদছ কেন? সুস্থ বাবু হয়েছে, তোমার তো খুশি থাকা উচিত।”',
  },
  {
    situationEn: 'When she blames herself or feels mom-guilt',
    situationBn: 'যখন তিনি নিজেকে দোষারোপ বা অপরাধবোধ করেন',
    sayEn: '“You are learning alongside our baby, and you are doing far better than your tired mind tells you.”',
    sayBn: '“তুমি দারুণ চেষ্টা করছ—ক্লান্ত মন যা বলছে, বাস্তবে তুমি তার চেয়ে অনেক ভালো মা।”',
    avoidEn: '“You’re overthinking it, just relax.”',
    avoidBn: '“তুমি বেশি ভাবছ, চুপচাপ রিল্যাক্স করো।”',
  },
  {
    situationEn: 'When offering practical help without adding mental load',
    situationBn: 'মানসিক চাপ না বাড়িয়ে বাস্তব সাহায্য করতে চাইলে',
    sayEn: '“I’m taking the baby and handling dinner for the next 2 hours. Go shower or sleep—no need to check in.”',
    sayBn: '“পরের ২ ঘণ্টা বাবু আর রাতের খাবারের দায়িত্ব আমার। তুমি নিশ্চিন্তে ঘুমাও বা গোসল করো।”',
    avoidEn: '“Just tell me what you want me to do.” (forces her to manage you)',
    avoidBn: '“আমাকে বলো কী করতে হবে।” (এতে তাঁর ওপর বাড়তি চাপ পড়ে)',
  },
  {
    situationEn: 'When gently encouraging professional support',
    situationBn: 'যখন কোমলভাবে বিশেষজ্ঞের পরামর্শ নিতে উৎসাহিত করবেন',
    sayEn: '“You deserve to feel supported and steady again. Would you like me to look at Matri-Jotno’s verified doctors with you?”',
    sayBn: '“তোমার সুস্থ থাকা খুব জরুরি। আমরা কি একসাথে মাতৃ যত্নের যাচাইকৃত ডাক্তারদের তালিকা দেখব?”',
    avoidEn: '“Something is wrong with you, you need a psychiatrist.”',
    avoidBn: '“তোমার মাথায় সমস্যা হয়েছে, ডাক্তার দেখাতে হবে।”',
  },
];

export const FatherScriptsPage: React.FC = () => {
  const { lang } = useApp();

  return (
    <MobileShell showBack bottomNav="father" activeTab="learn" title="Supportive Scripts">
      <div className="px-4 sm:px-6 pt-5 pb-10 space-y-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            COMMUNICATION PLAYBOOK · NON-CLINICAL GUIDE
          </p>
          <h1 className="font-display text-3xl font-bold text-[#240E47] mt-1">
            {t(lang, 'What to Say & What to Avoid', 'কী বলবেন এবং কী এড়িয়ে চলবেন')}
          </h1>
          <p className="text-xs text-gray-600 mt-1">
            Gentle, stigma-free phrases that help your partner feel genuinely safe and heard.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CONVERSATION_SCRIPTS.map((s, idx) => (
            <div key={idx} className="mj-card rounded-3xl p-5 space-y-3">
              <p className="text-sm font-bold text-[#240E47]">
                {lang === 'bn' ? s.situationBn : s.situationEn}
              </p>
              <div className="p-3.5 rounded-2xl bg-emerald-50/90 border border-emerald-200/80 text-xs space-y-1">
                <p className="font-bold text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Try saying:
                </p>
                <p className="text-emerald-950 leading-relaxed">{lang === 'bn' ? s.sayBn : s.sayEn}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-rose-50/80 border border-rose-200/70 text-xs space-y-1">
                <p className="font-bold text-rose-800 flex items-center gap-1.5">
                  <XCircle className="w-4 h-4" /> Avoid saying:
                </p>
                <p className="text-rose-950 leading-relaxed">{lang === 'bn' ? s.avoidBn : s.avoidEn}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </MobileShell>
  );
};

export const FatherEncouragementPage: React.FC = () => {
  const { lang } = useApp();
  const [notes, setNotes] = useState<Array<{ id: string; message: string; created_at: string }>>([]);
  const [message, setMessage] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  const load = () => {
    apiFetch<{ notes: typeof notes }>('/api/father/encouragements')
      .then((d) => setNotes(d.notes || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const sendNote = async (text: string) => {
    setError('');
    setStatusMsg('');
    try {
      await apiFetch('/api/father/encouragements', {
        method: 'POST',
        body: JSON.stringify({ message: text }),
      });
      setMessage('');
      setStatusMsg(t(lang, 'Your warm note was delivered to her Home screen 💜', 'আপনার ভালোবাসার বার্তাটি তাঁর হোম স্ক্রিনে পাঠানো হয়েছে 💜'));
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send note.');
    }
  };

  const quickTemplates = [
    'You are doing an amazing job today—take a 30-minute break, I have baby duty covered! 💜',
    'Just reminding you that your rest and peace matter just as much as everything else today.',
    'Thank you for everything you do. Tonight, I am handling feeding/burping so you can sleep.',
  ];

  return (
    <MobileShell showBack bottomNav="father" activeTab="dashboard" title="Kindness Notes" maxWidth="medium">
      <div className="px-5 pt-5 pb-10 space-y-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            ONE-WAY SUPPORT · ZERO SURVEILLANCE
          </p>
          <h1 className="font-display text-3xl font-bold text-[#240E47] mt-1">
            {t(lang, 'Send an Encouragement Note', 'ভালোবাসা ও উৎসাহের বার্তা পাঠান')}
          </h1>
          <p className="text-xs text-gray-600 mt-1">
            Leave a gentle note of appreciation that appears warmly on her Mother Mode home screen.
          </p>
        </div>

        <div className="mj-card rounded-3xl p-5 space-y-3">
          {error && <div className="p-3 rounded-xl bg-rose-50 text-xs text-rose-700">{error}</div>}
          {statusMsg && <div className="p-3 rounded-xl bg-emerald-50 text-xs text-emerald-800 font-semibold">{statusMsg}</div>}
          <textarea
            rows={3}
            maxLength={300}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write a warm, pressure-free note of appreciation..."
            className="w-full p-3 rounded-2xl border border-purple-200 bg-white text-sm"
          />
          <button
            type="button"
            disabled={!message.trim()}
            onClick={() => sendNote(message)}
            className="w-full mj-btn-primary py-3 rounded-2xl text-xs font-bold inline-flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" /> Send Kindness Note
          </button>

          <div className="pt-2 space-y-1.5">
            <p className="text-[11px] font-bold text-gray-500">Or pick a quick warm template:</p>
            {quickTemplates.map((tpl) => (
              <button
                key={tpl}
                type="button"
                onClick={() => setMessage(tpl)}
                className="w-full p-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-left text-xs text-[#3E1C71] transition"
              >
                “{tpl}”
              </button>
            ))}
          </div>
        </div>

        {notes.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#3E1C71] uppercase tracking-wider px-1 flex items-center gap-1.5">
              <MessageSquareHeart className="w-4 h-4" /> Notes You’ve Sent
            </p>
            {notes.map((n) => (
              <div key={n.id} className="mj-card rounded-2xl p-3.5 text-xs flex items-start gap-2.5">
                <Heart className="w-4 h-4 text-[#784BA8] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#240E47]">“{n.message}”</p>
                  <p className="text-[10px] text-gray-400 mt-1">{n.created_at}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MobileShell>
  );
};
