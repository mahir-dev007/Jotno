import React, { useEffect, useState } from 'react';
import {
  Baby,
  CheckCircle2,
  Heart,
  PhoneCall,
  Play,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Square,
  Trash2,
  Wind,
} from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { t } from '../../i18n/translations';
import { MobileShell } from '../../components/MobileShell';

const BREATH_PATTERNS = {
  calm: {
    name: '4-4-6 Gentle Calm',
    phases: [
      { label: 'Inhale slowly', labelBn: 'ধীরে শ্বাস নিন', secs: 4, scale: 'scale-110' },
      { label: 'Hold gently', labelBn: 'আলতো করে ধরে রাখুন', secs: 4, scale: 'scale-110' },
      { label: 'Exhale softly', labelBn: 'ধীরে ধীরে ছাড়ুন', secs: 6, scale: 'scale-90' },
    ],
  },
  box: {
    name: '4-4-4-4 Grounding Box',
    phases: [
      { label: 'Inhale', labelBn: 'শ্বাস নিন', secs: 4, scale: 'scale-110' },
      { label: 'Hold', labelBn: 'ধরে রাখুন', secs: 4, scale: 'scale-110' },
      { label: 'Exhale', labelBn: 'শ্বাস ছাড়ুন', secs: 4, scale: 'scale-90' },
      { label: 'Rest', labelBn: 'বিশ্রাম', secs: 4, scale: 'scale-90' },
    ],
  },
};

export const BreathingTimerPage: React.FC = () => {
  const { lang } = useApp();
  const [patternKey, setPatternKey] = useState<'calm' | 'box'>('calm');
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [countdown, setCountdown] = useState(4);
  const [cycles, setCycles] = useState(0);
  const [totalSessions, setTotalSessions] = useState(0);
  const [savedMsg, setSavedMsg] = useState('');

  const pattern = BREATH_PATTERNS[patternKey];
  const currentPhase = pattern.phases[phaseIdx];

  useEffect(() => {
    apiFetch<{ totalSessions: number }>('/api/mother/breathing')
      .then((d) => setTotalSessions(d.totalSessions || 0))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIdx((pIdx) => {
          const nextIdx = (pIdx + 1) % pattern.phases.length;
          if (nextIdx === 0) setCycles((c) => c + 1);
          setCountdown(pattern.phases[nextIdx].secs);
          return nextIdx;
        });
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, pattern]);

  const toggleRun = () => {
    if (running) {
      setRunning(false);
      apiFetch<{ totalSessions: number }>('/api/mother/breathing', {
        method: 'POST',
        body: JSON.stringify({ pattern: pattern.name, cyclesCompleted: Math.max(1, cycles) }),
      })
        .then((d) => {
          setTotalSessions(d.totalSessions);
          setSavedMsg(t(lang, 'Wonderful pause! Session logged ♥', 'চমৎকার বিরতি! সেশন সংরক্ষিত হয়েছে ♥'));
          setTimeout(() => setSavedMsg(''), 3000);
        })
        .catch(() => {
          setSavedMsg(t(lang, 'Could not save session. Please try again.', 'সেশন সংরক্ষণ করা যায়নি।'));
        });
    } else {
      setPhaseIdx(0);
      setCountdown(pattern.phases[0].secs);
      setCycles(0);
      setRunning(true);
    }
  };

  return (
    <MobileShell showBack bottomNav="mother" activeTab="home" title="Relax & Breathe" maxWidth="medium">
      <div className="px-5 pt-6 pb-10 space-y-5 text-center">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            {t(lang, 'GENTLE BREATHING PACER', 'কোমল শ্বাস-প্রশ্বাস অনুশীলন')}
          </p>
          <h1 className="font-display text-3xl font-bold text-[#240E47] mt-1">
            {t(lang, 'Breathe & Ground Yourself', 'ধীরে শ্বাস নিন ও শান্ত হোন')}
          </h1>
          <p className="text-xs text-gray-600 mt-1">
            {t(lang, 'One calm minute can soften overwhelm. Stop anytime if you feel lightheaded.', 'এক মিনিট ধীরে শ্বাস নিলে মানসিক চাপ অনেকটা হালকা হয়।')}
          </p>
        </div>

        <div className="flex justify-center gap-2">
          {(['calm', 'box'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setRunning(false);
                setPatternKey(k);
                setPhaseIdx(0);
                setCountdown(BREATH_PATTERNS[k].phases[0].secs);
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition ${
                patternKey === k
                  ? 'bg-[#5E2B97] text-white border-[#5E2B97]'
                  : 'bg-white border-purple-200 text-[#3E1C71]'
              }`}
            >
              {BREATH_PATTERNS[k].name}
            </button>
          ))}
        </div>

        {/* Animated Breathing Circle */}
        <div className="mj-card rounded-3xl py-10 px-6 flex flex-col items-center space-y-6">
          <div
            className={`w-48 h-48 rounded-full bg-gradient-to-br from-[#C4B5FD] via-[#9F74D1] to-[#5E2B97] shadow-mj-glow flex flex-col items-center justify-center text-white transition-transform duration-1000 ${
              running ? currentPhase.scale : 'scale-100'
            }`}
          >
            <Wind className="w-7 h-7 mb-1 opacity-90" />
            <p className="text-3xl font-extrabold">{running ? countdown : '●'}</p>
            <p className="text-sm font-semibold mt-1">
              {running
                ? lang === 'bn'
                  ? currentPhase.labelBn
                  : currentPhase.label
                : t(lang, 'Ready when you are', 'শুরু করতে প্রস্তুত')}
            </p>
          </div>

          <div className="flex items-center gap-6 text-xs text-gray-600">
            <span>Cycles this pause: <strong className="text-[#3E1C71]">{cycles}</strong></span>
            <span>Total calm pauses: <strong className="text-[#3E1C71]">{totalSessions}</strong></span>
          </div>

          <button
            type="button"
            onClick={toggleRun}
            className="px-8 py-3.5 rounded-full mj-btn-primary text-sm font-bold inline-flex items-center gap-2"
          >
            {running ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? t(lang, 'Finish & Save Pause', 'শেষ ও সংরক্ষণ করুন') : t(lang, 'Start Breathing', 'শ্বাস অনুশীলন শুরু করুন')}
          </button>
          {savedMsg && <p className="text-xs font-bold text-emerald-700">{savedMsg}</p>}
        </div>

        <p className="text-[11px] text-gray-500">
          Wellness relaxation tool only — not a clinical therapy or medical treatment.
        </p>
      </div>
    </MobileShell>
  );
};

interface BabyLog {
  id: string;
  log_type: 'breastfeed' | 'bottle' | 'pump' | 'diaper' | 'nap';
  duration_mins?: number | null;
  note?: string | null;
  logged_at: string;
}

const BABY_TYPES = [
  { id: 'breastfeed' as const, emoji: '🤱', labelEn: 'Breastfeed', labelBn: 'বুকের দুধ' },
  { id: 'bottle' as const, emoji: '🍼', labelEn: 'Bottle', labelBn: 'বোতল ফিড' },
  { id: 'pump' as const, emoji: '🫧', labelEn: 'Pumping', labelBn: 'পাম্পিং' },
  { id: 'diaper' as const, emoji: '🧷', labelEn: 'Diaper', labelBn: 'ডায়াপার' },
  { id: 'nap' as const, emoji: '😴', labelEn: 'Baby Nap', labelBn: 'শিশুর ঘুম' },
];

export const BabyCareLogPage: React.FC = () => {
  const { lang } = useApp();
  const [logs, setLogs] = useState<BabyLog[]>([]);
  const [logType, setLogType] = useState<BabyLog['log_type']>('breastfeed');
  const [durationMins, setDurationMins] = useState('15');
  const [note, setNote] = useState('');
  const [babyFeedback, setBabyFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const load = () => {
    apiFetch<{ logs: BabyLog[] }>('/api/mother/baby-logs')
      .then((d) => setLogs(d.logs || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const addLog = async (e: React.FormEvent) => {
    e.preventDefault();
    setBabyFeedback(null);
    try {
      await apiFetch('/api/mother/baby-logs', {
        method: 'POST',
        body: JSON.stringify({
          logType,
          durationMins: logType === 'diaper' ? null : Number(durationMins) || null,
          note,
        }),
      });
      setNote('');
      load();
      setBabyFeedback({ type: 'ok', text: t(lang, 'Care moment logged ♥', 'তথ্য সংরক্ষিত হয়েছে ♥') });
      setTimeout(() => setBabyFeedback(null), 2500);
    } catch (err) {
      setBabyFeedback({ type: 'err', text: err instanceof ApiError ? err.message : 'Could not save log.' });
    }
  };

  const remove = async (id: string) => {
    try {
      await apiFetch(`/api/mother/baby-logs/${id}`, { method: 'DELETE' });
      load();
    } catch {
      // ignore
    }
  };

  return (
    <MobileShell showBack bottomNav="mother" activeTab="home" title="Matri-Jotno">
      <div className="px-4 sm:px-6 pt-5 pb-10 space-y-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            {t(lang, 'ZERO-GUILT MEMORY HELPER', 'সহজ দৈনিক স্মৃতি-সহায়ক')}
          </p>
          <h1 className="font-display text-3xl font-bold text-[#240E47] mt-1">
            {t(lang, 'Gentle Newborn Care Log', 'নবজাতকের যত্নের সহজ লগ')}
          </h1>
          <p className="text-xs text-gray-600 mt-1">
            {t(
              lang,
              'Quick personal log so you never have to remember when baby last fed or napped at 3 AM. Purely a personal memory aid—not pediatric medical tracking.',
              'রাতের বেলা কখন বাবুকে খাওয়ানো হয়েছে তা মনে রাখার সহজ নোট। এটি কেবল ব্যক্তিগত সুবিধার জন্য, কোনো চিকিৎসা পরামর্শ নয়।'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form onSubmit={addLog} className="lg:col-span-5 mj-card rounded-3xl p-5 space-y-4">
            <p className="text-sm font-bold text-[#240E47] flex items-center gap-2">
              <Baby className="w-4 h-4 text-[#5E2B97]" /> Quick Log Entry
            </p>
            <div className="flex flex-wrap gap-2">
              {BABY_TYPES.map((bt) => (
                <button
                  key={bt.id}
                  type="button"
                  onClick={() => setLogType(bt.id)}
                  className={`px-3 py-2 rounded-2xl text-xs font-bold border flex items-center gap-1.5 transition ${
                    logType === bt.id
                      ? 'bg-[#EDE2FA] border-[#5E2B97] text-[#240E47]'
                      : 'bg-white border-purple-100 text-gray-600'
                  }`}
                >
                  <span>{bt.emoji}</span>
                  <span>{lang === 'bn' ? bt.labelBn : bt.labelEn}</span>
                </button>
              ))}
            </div>

            {logType !== 'diaper' && (
              <div>
                <label className="text-xs font-semibold text-gray-700">Duration (minutes, optional)</label>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={durationMins}
                  onChange={(e) => setDurationMins(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-purple-200 bg-white text-sm"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-gray-700">Optional note</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Left side, peaceful nap, wet diaper..."
                className="w-full mt-1 px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs"
              />
            </div>

            <button type="submit" className="w-full mj-btn-primary py-3 rounded-2xl text-xs font-bold">
              Log Care Moment
            </button>
            {babyFeedback && (
              <p className={`text-xs font-semibold text-center ${babyFeedback.type === 'ok' ? 'text-emerald-700' : 'text-rose-600'}`}>
                {babyFeedback.text}
              </p>
            )}
          </form>

          <div className="lg:col-span-7 space-y-2.5">
            <p className="text-xs font-bold text-[#3E1C71] uppercase tracking-wider px-1">
              Recent Entries ({logs.length})
            </p>
            {logs.length === 0 ? (
              <div className="mj-card rounded-3xl p-6 text-center text-xs text-gray-500">
                No entries yet. Tap any activity on the left to record it effortlessly.
              </div>
            ) : (
              logs.map((l) => {
                const meta = BABY_TYPES.find((b) => b.id === l.log_type);
                return (
                  <div key={l.id} className="mj-card rounded-2xl p-3.5 flex items-center gap-3">
                    <span className="text-2xl">{meta?.emoji || '🍼'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#240E47]">
                        {lang === 'bn' ? meta?.labelBn : meta?.labelEn}
                        {l.duration_mins ? ` · ${l.duration_mins} min` : ''}
                      </p>
                      {l.note && <p className="text-xs text-gray-600 mt-0.5">{l.note}</p>}
                      <p className="text-[10px] text-gray-400 mt-0.5">{l.logged_at}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(l.id)}
                      className="p-2 text-gray-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </MobileShell>
  );
};

interface ContactItem {
  name: string;
  phone: string;
  relation: string;
}

export const SafetyPlanPage: React.FC = () => {
  const { lang } = useApp();
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [steps, setSteps] = useState<string[]>([]);
  const [warningSigns, setWarningSigns] = useState('');
  const [newContact, setNewContact] = useState({ name: '', phone: '', relation: '' });
  const [newStep, setNewStep] = useState('');
  const [saved, setSaved] = useState('');

  useEffect(() => {
    apiFetch<{ plan: { trustedContacts: ContactItem[]; calmingSteps: string[]; warningSigns: string } }>(
      '/api/mother/safety-plan'
    )
      .then((d) => {
        setContacts(d.plan.trustedContacts || []);
        setSteps(d.plan.calmingSteps || []);
        setWarningSigns(d.plan.warningSigns || '');
      })
      .catch(() => {});
  }, []);

  const savePlan = async (nextContacts = contacts, nextSteps = steps, nextSigns = warningSigns) => {
    try {
      await apiFetch('/api/mother/safety-plan', {
        method: 'PUT',
        body: JSON.stringify({
          trustedContacts: nextContacts,
          calmingSteps: nextSteps,
          warningSigns: nextSigns,
        }),
      });
      setSaved(t(lang, 'Safety plan saved privately ♥', 'নিরাপত্তা পরিকল্পনা গোপনে সংরক্ষিত হয়েছে ♥'));
      setTimeout(() => setSaved(''), 2500);
    } catch (err) {
      setSaved(err instanceof ApiError ? err.message : 'Could not save safety plan.');
    }
  };

  return (
    <MobileShell showBack bottomNav="mother" activeTab="support" title="Matri-Jotno">
      <div className="px-4 sm:px-6 pt-5 pb-10 space-y-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            {t(lang, 'PERSONAL PREPAREDNESS · STRICTLY PRIVATE', 'ব্যক্তিগত নিরাপত্তা পরিকল্পনা · সম্পূর্ণ গোপন')}
          </p>
          <h1 className="font-display text-3xl font-bold text-[#240E47] mt-1">
            {t(lang, 'My Support & Safety Plan', 'আমার সহায়তা ও নিরাপত্তা পরিকল্পনা')}
          </h1>
          <p className="text-xs text-gray-600 mt-1">
            Keep your trusted loved ones, personal grounding steps, and emergency numbers in one calm place.
          </p>
        </div>

        {/* Immediate Verified Crisis Contacts */}
        <div className="rounded-3xl p-5 bg-[#3E1C71] text-white space-y-2.5 shadow-mj-lg">
          <p className="text-xs font-bold uppercase tracking-wider text-purple-200 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-amber-300" />
            Immediate Human Support (24/7)
          </p>
          <p className="text-xs text-purple-100">
            Matri-Jotno is not an emergency service. If you ever feel unsafe or in crisis, call immediately:
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-xs font-bold">
            <a href="tel:999" className="px-4 py-2 rounded-full bg-white text-[#240E47] inline-flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5" /> National Emergency: 999
            </a>
            <a
              href="tel:+8801779554391"
              className="px-4 py-2 rounded-full bg-purple-500/40 border border-purple-300/40 inline-flex items-center gap-1.5"
            >
              <PhoneCall className="w-3.5 h-3.5" /> Kaan Pete Roi: 01779-554391
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {/* Trusted Support Circle */}
          <div className="mj-card rounded-3xl p-5 space-y-3.5">
            <h2 className="font-sans text-sm font-bold text-[#240E47] flex items-center gap-2">
              <Heart className="w-4 h-4 text-[#5E2B97]" /> My Trusted People to Call
            </h2>
            <div className="space-y-2">
              {contacts.map((c, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-purple-50/80 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#240E47]">
                      {c.name} <span className="text-purple-600 font-normal">({c.relation})</span>
                    </p>
                    <p className="text-xs text-gray-600">{c.phone}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${c.phone}`}
                      className="px-3 py-1.5 rounded-full bg-[#5E2B97] text-white text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <PhoneCall className="w-3 h-3" /> Call
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        const next = contacts.filter((_, i) => i !== idx);
                        setContacts(next);
                        savePlan(next, steps, warningSigns);
                      }}
                      className="text-gray-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-purple-100">
              <input
                placeholder="Name"
                value={newContact.name}
                onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                className="px-3 py-2 rounded-xl border border-purple-200 text-xs bg-white"
              />
              <input
                placeholder="Phone"
                value={newContact.phone}
                onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                className="px-3 py-2 rounded-xl border border-purple-200 text-xs bg-white"
              />
              <input
                placeholder="Relation"
                value={newContact.relation}
                onChange={(e) => setNewContact({ ...newContact, relation: e.target.value })}
                className="px-3 py-2 rounded-xl border border-purple-200 text-xs bg-white"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!newContact.name || !newContact.phone) return;
                const next = [...contacts, newContact];
                setContacts(next);
                setNewContact({ name: '', phone: '', relation: '' });
                savePlan(next, steps, warningSigns);
              }}
              className="w-full py-2.5 rounded-xl bg-[#EDE2FA] text-[#3E1C71] text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Trusted Person
            </button>
          </div>

          {/* Personal Calming Steps & Early Signs */}
          <div className="mj-card rounded-3xl p-5 space-y-4">
            <h2 className="font-sans text-sm font-bold text-[#240E47] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#5E2B97]" /> Gentle Coping Steps That Help Me
            </h2>
            <div className="space-y-2">
              {steps.map((s, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-purple-50/70 flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 text-[#240E47]">
                    <CheckCircle2 className="w-4 h-4 text-[#5E2B97] shrink-0" />
                    {s}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = steps.filter((_, i) => i !== idx);
                      setSteps(next);
                      savePlan(contacts, next, warningSigns);
                    }}
                    className="text-gray-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={newStep}
                onChange={(e) => setNewStep(e.target.value)}
                placeholder="Add a calming step (e.g. warm tea, step outside)..."
                className="flex-1 px-3 py-2 rounded-xl border border-purple-200 text-xs bg-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newStep.trim()) return;
                  const next = [...steps, newStep.trim()];
                  setSteps(next);
                  setNewStep('');
                  savePlan(contacts, next, warningSigns);
                }}
                className="px-4 py-2 rounded-xl bg-[#5E2B97] text-white text-xs font-bold"
              >
                Add
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-[#3E1C71]">My Personal Early Signals to Reach Out</label>
              <textarea
                rows={3}
                value={warningSigns}
                onChange={(e) => setWarningSigns(e.target.value)}
                className="w-full mt-1.5 p-3 rounded-2xl border border-purple-200 text-xs bg-white"
              />
            </div>

            <button
              type="button"
              onClick={() => savePlan()}
              className="w-full mj-btn-primary py-3 rounded-2xl text-xs font-bold"
            >
              Save Safety Plan
            </button>
            {saved && <p className="text-center text-xs font-bold text-emerald-700">{saved}</p>}
          </div>
        </div>
      </div>
    </MobileShell>
  );
};
