import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Bot,
  Check,
  ChevronRight,
  ClipboardPlus,
  Gamepad2,
  Heart,
  Link2,
  LogOut,
  MessageSquare,
  PhoneCall,
  ShieldCheck,
  ShoppingCart,
  User,
  Users,
} from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { FATHER_GUIDELINES, t } from '../../i18n/translations';
import { MobileShell } from '../../components/MobileShell';
import { ProfileAvatarUploader } from '../../components/ProfileAvatarUploader';
import { AppUpdateCard } from '../../components/AppUpdateChecker';

interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

interface PartnerUpdate {
  linked: boolean;
  motherFirstName?: string;
  currentMoodShared: boolean;
  currentMood?: string | null;
  gentleTip?: string;
  weeklyPositiveUpdate?: string | null;
}

const MOOD_META: Record<string, { emoji: string; labelEn: string; labelBn: string }> = {
  happy: { emoji: '😊', labelEn: 'happy', labelBn: 'খুশি' },
  calm: { emoji: '🙂', labelEn: 'calm', labelBn: 'শান্ত' },
  neutral: { emoji: '😐', labelEn: 'steady', labelBn: 'স্বাভাবিক' },
  tired: { emoji: '😮‍💨', labelEn: 'tired', labelBn: 'ক্লান্ত' },
  sad: { emoji: '🙁', labelEn: 'a bit down', labelBn: 'মন খারাপ' },
  anxious: { emoji: '😟', labelEn: 'anxious', labelBn: 'উদ্বিগ্ন' },
  stressed: { emoji: '😣', labelEn: 'stressed', labelBn: 'চাপে আছেন' },
  overwhelmed: { emoji: '😢', labelEn: 'overwhelmed', labelBn: 'অভিভূত' },
};

export const FatherDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, lang } = useApp();
  const [partnerUpdate, setPartnerUpdate] = useState<PartnerUpdate>({
    linked: false,
    currentMoodShared: false,
  });
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);

  useEffect(() => {
    apiFetch<{ partnerUpdate: PartnerUpdate; checklist: ChecklistItem[] }>('/api/father/dashboard')
      .then((d) => {
        setPartnerUpdate(d.partnerUpdate);
        setChecklist(d.checklist || []);
      })
      .catch(() => {});
  }, []);

  const toggleItem = async (id: string) => {
    const next = checklist.map((item) => (item.id === id ? { ...item, done: !item.done } : item));
    setChecklist(next);
    await apiFetch('/api/father/checklist', {
      method: 'PUT',
      body: JSON.stringify({ items: next }),
    }).catch(() => {});
  };

  const firstName = (user?.full_name || 'Friend').split(' ')[0];
  const doneCount = checklist.filter((c) => c.done).length;
  const moodKey = partnerUpdate.currentMood || 'tired';
  const moodInfo = MOOD_META[moodKey] || MOOD_META.tired;

  return (
    <MobileShell bottomNav="father" activeTab="dashboard" title="Matri-Jotno">
      <div className="px-4 sm:px-6 pt-5 pb-6 space-y-5">
        <div>
          <p className="text-xs font-medium text-[#5E2B97]">
            {t(lang, `Good morning, ${firstName} 💜`, `সুপ্রভাত, ${firstName} 💜`)}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#240E47] mt-0.5 leading-tight">
            {t(lang, 'Today is a day to show up.', 'আজ পাশে দাঁড়ানোর দিন।')}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-4">
        {/* Consent-based Partner's Mood Card matching Figma */}
        {partnerUpdate.linked && partnerUpdate.currentMoodShared ? (
          <button
            type="button"
            onClick={() => navigate('/father/partner-mood', { state: partnerUpdate })}
            className="w-full mj-card rounded-3xl p-4 flex items-center gap-3.5 text-left hover:shadow-mj-lg transition"
          >
            <div className="w-14 h-14 rounded-2xl bg-purple-50 flex items-center justify-center text-3xl shrink-0">
              {moodInfo.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold tracking-wider uppercase text-[#784BA8] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                {t(lang, 'SHARED WITH CONSENT', 'সম্মতিতে শেয়ারকৃত')}
              </p>
              <p className="font-bold text-sm text-[#240E47] mt-0.5">
                {partnerUpdate.motherFirstName}{' '}
                {t(lang, `is feeling ${moodInfo.labelEn} today.`, `আজ ${moodInfo.labelBn} অনুভব করছেন।`)}
              </p>
              <p className="text-[11px] text-gray-500">
                {t(lang, 'View only what she has agreed to share.', 'শুধুমাত্র তিনি যা শেয়ার করতে সম্মত হয়েছেন তা দেখছেন।')}
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-[#5E2B97] shrink-0" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate('/father/profile')}
            className="w-full mj-card-soft rounded-3xl p-4 flex items-center gap-3 text-left"
          >
            <div className="w-11 h-11 rounded-2xl bg-white text-[#5E2B97] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold text-[#240E47]">
                {partnerUpdate.linked
                  ? t(lang, 'Privacy respected', 'গোপনীয়তা সুরক্ষিত')
                  : t(lang, 'Link with your partner (optional)', 'পার্টনারের সাথে যুক্ত হোন (ঐচ্ছিক)')}
              </p>
              <p className="text-[11px] text-gray-600 mt-0.5">
                {partnerUpdate.linked
                  ? t(lang, 'Your partner keeps full control over what updates to share.', 'আপনার সঙ্গী কোন তথ্য শেয়ার করবেন তা সম্পূর্ণভাবে তিনিই নিয়ন্ত্রণ করেন।')
                  : t(lang, 'Enter her partner code in Profile if she chooses to share gentle updates.', 'তিনি চাইলে প্রোফাইলে তাঁর পার্টনার কোড দিয়ে যুক্ত হতে পারেন।')}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-[#5E2B97]" />
          </button>
        )}

        {/* Weekly Positive Progress Banner (PDF §5.2) */}
        {partnerUpdate.weeklyPositiveUpdate && (
          <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200/70 text-xs text-emerald-900">
            <span className="font-bold">Weekly Positive Update: </span>
            {partnerUpdate.weeklyPositiveUpdate}
          </div>
        )}

        {/* 2x2 Primary Cards matching Figma, 4-col on tablet */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => navigate('/father/guidelines')}
            className="mj-card rounded-3xl p-4 flex flex-col items-center text-center gap-2.5 hover:shadow-mj-lg transition"
          >
            <div className="w-full h-20 rounded-2xl bg-[#EDE2FA] flex items-center justify-center text-[#5E2B97]">
              <Heart className="w-9 h-9" />
            </div>
            <div>
              <p className="font-bold text-xs text-[#240E47]">
                {t(lang, 'Guidelines for Father', 'বাবার জন্য নির্দেশিকা')}
              </p>
              <p className="text-[10px] text-gray-500 mt-0.5">
                {t(lang, 'Learn how to support her.', 'কীভাবে পাশে থাকবেন শিখুন।')}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/father/consultation')}
            className="mj-card rounded-3xl p-4 flex flex-col items-center text-center gap-2.5 hover:shadow-mj-lg transition"
          >
            <div className="w-full h-20 rounded-2xl bg-[#EDE2FA] flex items-center justify-center text-[#5E2B97]">
              <ClipboardPlus className="w-9 h-9" />
            </div>
            <div>
              <p className="font-bold text-xs text-[#240E47]">
                {t(lang, 'Take Your Free Consultation', 'ফ্রি পরামর্শ জানুন')}
              </p>
              <p className="text-[10px] text-gray-500 mt-0.5">
                {t(lang, 'Get professional guidance.', 'পেশাদার নির্দেশনা পান।')}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/father/chat')}
            className="mj-card rounded-3xl p-4 flex flex-col items-center text-center gap-2.5 hover:shadow-mj-lg transition"
          >
            <div className="w-full h-20 rounded-2xl bg-[#F3E8FF] flex items-center justify-center text-[#5E2B97]">
              <Bot className="w-9 h-9" />
            </div>
            <div>
              <p className="font-bold text-xs text-[#240E47]">
                {t(lang, 'Chat with Matri-Jotno AI', 'মাতৃ যত্ন AI-এর সাথে কথা বলুন')}
              </p>
              <p className="text-[10px] text-gray-500 mt-0.5">
                {t(lang, 'Ask questions and get guidance.', 'প্রশ্ন করুন ও পরামর্শ নিন।')}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/father/community')}
            className="mj-card rounded-3xl p-4 flex flex-col items-center text-center gap-2.5 hover:shadow-mj-lg transition"
          >
            <div className="w-full h-20 rounded-2xl bg-[#EDE2FA] flex items-center justify-center text-[#5E2B97]">
              <Users className="w-9 h-9" />
            </div>
            <div>
              <p className="font-bold text-xs text-[#240E47]">
                {t(lang, 'Join the Community', 'কমিউনিটিতে যুক্ত হোন')}
              </p>
              <p className="text-[10px] text-gray-500 mt-0.5">
                {t(lang, 'Connect with other dads.', 'অন্য বাবাদের সাথে যুক্ত হোন।')}
              </p>
            </div>
          </button>
        </div>

        {/* Mini Games & Husband-Wife Multiplayer Card */}
        <button
          type="button"
          onClick={() => navigate('/father/games')}
          className="w-full mj-card rounded-3xl p-4 flex items-center gap-3.5 text-left hover:shadow-mj-lg hover:-translate-y-0.5 transition"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
            <Gamepad2 className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm text-[#240E47]">
              {t(lang, 'Mini Games & Play With Wife 💙💜', 'মিনি গেমস ও একসাথে খেলুন 💙💜')}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {t(lang, 'Live Couple Tic-Tac-Toe, Couple Quiz, Story Builder & solo relax games.', 'লাইভ টিক-ট্যাক-টো, দম্পতি কুইজ, গল্প তৈরি এবং সোলো গেমস।')}
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-[#5E2B97] shrink-0" />
        </button>

          </div>

          <div className="lg:col-span-5 space-y-4">
        {/* How to Help Today Card matching Figma */}
        <div className="mj-card rounded-3xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[9px] font-bold tracking-wider uppercase text-purple-600">
                TOGETHER, ONE STEP AT A TIME
              </p>
              <p className="text-sm font-bold text-[#240E47]">
                {t(lang, 'How to Help Today', 'আজ কীভাবে সাহায্য করবেন')}
              </p>
            </div>
            <span className="text-sm font-extrabold text-[#5E2B97]">
              {doneCount}/{checklist.length || 5}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-purple-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#5E2B97] transition-all"
              style={{ width: `${checklist.length ? (doneCount / checklist.length) * 100 : 0}%` }}
            />
          </div>
          <div className="space-y-2">
            {checklist.slice(0, 3).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleItem(item.id)}
                className="w-full flex items-center gap-3 text-left py-1"
              >
                <span
                  className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 ${
                    item.done
                      ? 'bg-[#5E2B97] border-[#5E2B97] text-white'
                      : 'border-purple-300 bg-white'
                  }`}
                >
                  {item.done && <Check className="w-3.5 h-3.5" />}
                </span>
                <span
                  className={`text-xs ${
                    item.done ? 'line-through text-gray-400' : 'text-[#240E47] font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            ))}
          </div>
          <div className="text-right">
            <button
              type="button"
              onClick={() => navigate('/father/checklist')}
              className="text-xs font-bold text-[#3E1C71] hover:underline"
            >
              {t(lang, 'Manage the full checklist →', 'সম্পূর্ণ তালিকা দেখুন →')}
            </button>
          </div>
        </div>

        {/* Need Help? warm card matching Figma */}
        <button
          type="button"
          onClick={() => navigate('/father/support')}
          className="w-full rounded-3xl p-4 bg-gradient-to-r from-[#FFF1EE] to-[#FCEBE9] border border-rose-200/70 flex items-center gap-3.5 text-left"
        >
          <div className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center text-rose-700 shadow-sm">
            <PhoneCall className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-[#240E47]">{t(lang, 'Need Help?', 'সাহায্য প্রয়োজন?')}</p>
            <p className="text-xs text-gray-600">{t(lang, 'Get guidance when you need it.', 'প্রয়োজনে সঠিক নির্দেশনা পান।')}</p>
          </div>
          <ChevronRight className="w-5 h-5 text-rose-700" />
        </button>

        {/* Quick Father Action Pills (Rest Planner, Kindness Note, Supportive Scripts) */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => navigate('/father/rest-planner')}
            className="mj-card rounded-2xl p-3 text-center hover:shadow-mj-lg transition"
          >
            <span className="text-xl block">🌙</span>
            <span className="text-[11px] font-bold text-[#3E1C71] block mt-1">Rest Planner</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/father/encouragement')}
            className="mj-card rounded-2xl p-3 text-center hover:shadow-mj-lg transition"
          >
            <span className="text-xl block">💌</span>
            <span className="text-[11px] font-bold text-[#3E1C71] block mt-1">Kind Note</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/father/scripts')}
            className="mj-card rounded-2xl p-3 text-center hover:shadow-mj-lg transition"
          >
            <span className="text-xl block">💬</span>
            <span className="text-[11px] font-bold text-[#3E1C71] block mt-1">What to Say</span>
          </button>
        </div>

        <p className="text-center font-display italic text-xs text-purple-800/70 pt-1">
          “Supporting a mother starts with understanding, caring, and showing up.”
        </p>
          </div>
        </div>
      </div>
    </MobileShell>
  );
};

export const PartnerMoodPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();
  const [data, setData] = useState<PartnerUpdate | null>(null);

  useEffect(() => {
    apiFetch<{ partnerUpdate: PartnerUpdate }>('/api/father/dashboard')
      .then((d) => setData(d.partnerUpdate))
      .catch(() => {});
  }, []);

  const moodInfo = MOOD_META[data?.currentMood || 'tired'] || MOOD_META.tired;

  return (
    <MobileShell showBack bottomNav="father" activeTab="dashboard" title="Partner's Mood" maxWidth="medium">
      <div className="px-5 pt-6 pb-10 space-y-4">
        <div className="mj-card rounded-3xl p-6 text-center space-y-3">
          <div className="w-20 h-20 rounded-3xl bg-purple-50 flex items-center justify-center text-5xl mx-auto">
            {moodInfo.emoji}
          </div>
          <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#784BA8]">
            {t(lang, 'SHARED WITH CONSENT', 'সম্মতিতে শেয়ারকৃত')}
          </p>
          <h1 className="font-display text-2xl font-bold text-[#240E47]">
            {data?.motherFirstName || 'Your partner'} is feeling {moodInfo.labelEn} today.
          </h1>
          <p className="text-xs text-gray-600">
            She has chosen to share only her current mood and this short update with you.
          </p>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-100/80 text-xs font-semibold text-[#3E1C71]">
            <ShieldCheck className="w-4 h-4" />
            Her privacy choices are respected
          </div>
        </div>

        <div className="mj-card rounded-3xl p-5 space-y-1.5">
          <p className="text-sm font-bold text-[#240E47]">A gentle way to show up today</p>
          <p className="text-xs text-gray-600 leading-relaxed">
            {data?.gentleTip ||
              'Before offering solutions, try asking: "Would you like me to listen, or help with something practical?"'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/father/dashboard')}
          className="w-full py-3.5 rounded-2xl bg-white border border-purple-200 text-xs font-bold text-[#3E1C71]"
        >
          Back to Dashboard
        </button>
      </div>
    </MobileShell>
  );
};

export const FatherGuidelinesPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();

  const iconMap = {
    heart: Heart,
    message: MessageSquare,
    cart: ShoppingCart,
    shield: ShieldCheck,
  };

  return (
    <MobileShell showBack bottomNav="father" activeTab="dashboard" title="Guidelines for Father">
      <div className="px-5 pt-5 pb-10 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-purple-100 text-[#5E2B97] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#240E47]">
              {t(lang, 'Understand, care, and show up', 'বুঝুন, যত্ন নিন এবং পাশে থাকুন')}
            </h1>
            <p className="text-xs text-gray-600 mt-0.5">
              {t(lang, 'Practical guidance for supporting your partner through the postpartum period.', 'প্রসবোত্তর সময়ে সঙ্গীকে সহায়তার বাস্তব নির্দেশিকা।')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {FATHER_GUIDELINES.map((g) => {
            const Icon = iconMap[g.icon as keyof typeof iconMap] || Heart;
            return (
              <div key={g.num} className="mj-card rounded-3xl p-4 flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-purple-400">{g.num}</p>
                  <p className="text-sm font-bold text-[#240E47]">
                    {lang === 'bn' ? g.titleBn : g.titleEn}
                  </p>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    {lang === 'bn' ? g.bodyBn : g.bodyEn}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 rounded-2xl bg-purple-100/70 text-center font-display italic text-xs text-[#3E1C71]">
          “Supporting her does not mean having every answer. It means being present.”
        </div>

        <button
          type="button"
          onClick={() => navigate('/father/dashboard')}
          className="w-full py-3.5 rounded-2xl bg-white border border-purple-200 text-xs font-bold text-[#3E1C71]"
        >
          Back to Dashboard
        </button>
      </div>
    </MobileShell>
  );
};

export const FatherChecklistPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();
  const [items, setItems] = useState<ChecklistItem[]>([]);

  useEffect(() => {
    apiFetch<{ checklist: ChecklistItem[] }>('/api/father/dashboard')
      .then((d) => setItems(d.checklist || []))
      .catch(() => {});
  }, []);

  const toggle = async (id: string) => {
    const next = items.map((i) => (i.id === id ? { ...i, done: !i.done } : i));
    setItems(next);
    await apiFetch('/api/father/checklist', {
      method: 'PUT',
      body: JSON.stringify({ items: next }),
    }).catch(() => {});
  };

  const doneCount = items.filter((i) => i.done).length;

  return (
    <MobileShell showBack bottomNav="father" activeTab="dashboard" title="How to Help Today" maxWidth="medium">
      <div className="px-5 pt-5 pb-10 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-purple-100 text-[#5E2B97] flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#240E47]">
              {t(lang, 'Small acts can bring real relief', 'ছোট যত্ন বড় স্বস্তি আনে')}
            </h1>
            <p className="text-xs text-gray-600 mt-0.5">
              Manage today's supportive activities at your own pace.
            </p>
          </div>
        </div>

        <div className="mj-card rounded-3xl p-4 flex items-center gap-4">
          <div className="text-center">
            <p className="text-xl font-extrabold text-[#3E1C71]">
              {doneCount}/{items.length || 5}
            </p>
            <p className="text-[10px] text-gray-500">completed</p>
          </div>
          <div className="flex-1 h-2.5 rounded-full bg-purple-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#5E2B97] transition-all"
              style={{ width: `${items.length ? (doneCount / items.length) * 100 : 0}%` }}
            />
          </div>
        </div>

        <div className="space-y-3">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(item.id)}
              className={`w-full mj-card rounded-2xl p-4 flex items-center gap-3.5 text-left transition ${
                item.done ? 'bg-purple-50/90 border-[#784BA8]/40' : ''
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center shrink-0 ${
                  item.done ? 'bg-[#5E2B97] border-[#5E2B97] text-white' : 'border-purple-300 bg-white'
                }`}
              >
                {item.done && <Check className="w-4 h-4" />}
              </span>
              <div>
                <p className="text-sm font-bold text-[#240E47]">{item.label}</p>
                <p className="text-[11px] text-gray-500">One caring action for today</p>
              </div>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => navigate('/father/dashboard')}
          className="w-full py-3.5 rounded-2xl bg-white border border-purple-200 text-xs font-bold text-[#3E1C71]"
        >
          Back to Dashboard
        </button>
      </div>
    </MobileShell>
  );
};

export const FatherSupportPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();

  return (
    <MobileShell showBack bottomNav="father" activeTab="support" title="Matri-Jotno" maxWidth="medium">
      <div className="px-5 pt-5 pb-10 space-y-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            TOGETHER, ONE STEP AT A TIME
          </p>
          <h1 className="font-sans text-2xl font-extrabold text-[#2E0F66] mt-1">
            {t(lang, 'Asking for support is part of caring', 'সহায়তা চাওয়াও যত্নেরই অংশ')}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => navigate('/father/consultation')}
          className="w-full mj-card rounded-3xl p-4 flex items-center gap-3.5 text-left hover:shadow-mj-lg transition"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-[#240E47]">Talk to a counsellor</p>
            <p className="text-xs text-gray-500">Get confidential guidance on supporting your partner.</p>
          </div>
          <ChevronRight className="w-5 h-5 text-[#5E2B97]" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/father/guidelines')}
          className="w-full mj-card rounded-3xl p-4 flex items-center gap-3.5 text-left hover:shadow-mj-lg transition"
        >
          <div className="w-12 h-12 rounded-2xl bg-pink-50 text-[#8C4D6D] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-[#240E47]">Practical guide for fathers</p>
            <p className="text-xs text-gray-500">Learn about hard conversations, self-care, and urgent signs.</p>
          </div>
          <ChevronRight className="w-5 h-5 text-[#5E2B97]" />
        </button>

        {/* Immediate Support deep purple card matching Figma */}
        <div className="rounded-3xl p-5 bg-[#4B1D84] text-white space-y-2.5 shadow-mj-lg">
          <Heart className="w-6 h-6 text-purple-200" />
          <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-purple-200">
            IMMEDIATE SUPPORT
          </p>
          <h2 className="font-sans text-xl font-bold">You are not alone</h2>
          <p className="text-xs text-purple-100 leading-relaxed">
            If anyone is in immediate danger, contact local emergency services right away.
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-xs font-bold">
            <a href="tel:999" className="px-3.5 py-1.5 rounded-full bg-white text-[#240E47]">
              Call 999
            </a>
            <a
              href="tel:+8801779554391"
              className="px-3.5 py-1.5 rounded-full bg-white/15 border border-white/30"
            >
              Kaan Pete Roi: 01779-554391
            </a>
          </div>
        </div>
      </div>
    </MobileShell>
  );
};

export const FatherConsultationPage: React.FC = () => {
  const { lang } = useApp();
  const [docs, setDocs] = useState<
    Array<{ id: string; full_name: string; qualifications: string; specialization: string; consultation_mode: string; fee_bdt: number }>
  >([]);

  useEffect(() => {
    apiFetch<{ psychiatrists: typeof docs }>('/api/father/counselling')
      .then((d) => setDocs(d.psychiatrists || []))
      .catch(() => {});
  }, []);

  return (
    <MobileShell showBack bottomNav="father" activeTab="support" title="Matri-Jotno" maxWidth="medium">
      <div className="px-5 pt-5 pb-10 space-y-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            PROFESSIONAL CARE FOR YOUR FAMILY
          </p>
          <h1 className="font-sans text-2xl font-extrabold text-[#2E0F66] mt-1">
            {t(lang, 'Counselling & Specialist Directory', 'কাউন্সেলিং ও বিশেষজ্ঞ তালিকা')}
          </h1>
        </div>

        <div className="mj-card rounded-3xl p-5 text-center space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-purple-100 text-[11px] font-bold text-[#5E2B97]">
            Coming Soon
          </span>
          <h2 className="font-sans text-base font-bold text-[#240E47]">Free Family Counselling</h2>
          <p className="text-xs text-gray-600">
            Matri-Jotno is onboarding verified counsellors. In the meantime, encourage your partner to explore her verified psychiatrist options whenever professional care would help.
          </p>
        </div>

        <div className="rounded-3xl bg-[#F3E9FC]/85 border border-purple-200/80 p-4 sm:p-5 space-y-3.5">
          <div className="space-y-1">
            <h2 className="font-sans text-lg font-extrabold text-[#3E1C71]">
              {t(lang, 'Available Specialists', 'উপলব্ধ বিশেষজ্ঞগণ')}
            </h2>
            <p className="text-xs text-gray-700 leading-relaxed">
              {t(
                lang,
                'Connect with qualified professionals who can support your family’s mental health and well-being.',
                'আপনার পরিবারের মানসিক স্বাস্থ্য ও সুস্থতায় সহায়তা করতে সক্ষম যোগ্য বিশেষজ্ঞদের সাথে যুক্ত হোন।'
              )}
            </p>
            {docs.length === 0 && (
              <p className="text-xs font-medium text-[#5E2B97]">
                {t(
                  lang,
                  'Demo only. These profiles do not represent real doctors.',
                  'শুধুমাত্র ডেমোর জন্য। এই প্রোফাইলগুলো বাস্তব চিকিৎসক নন।'
                )}
              </p>
            )}
          </div>
          {docs.length === 0 ? (
            <div className="space-y-3">
              {['Dr. A', 'Dr. B', 'Dr. C'].map((name) => (
                <div
                  key={name}
                  className="p-4 rounded-2xl bg-white border border-purple-100 shadow-sm flex items-start justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <p className="text-base font-extrabold text-[#3E1C71]">{name}</p>
                    <p className="text-xs font-bold text-[#240E47]">Psychiatrist</p>
                    <p className="text-xs text-gray-600">Mental Health Specialist</p>
                    <p className="text-xs text-gray-500">Sample Profile</p>
                    <p className="text-xs font-bold text-[#4A2574] pt-0.5">Consultation available</p>
                  </div>
                  <span className="px-3 py-1.5 rounded-xl bg-purple-100 text-[11px] font-bold text-[#4A2574] shrink-0">
                    Sample
                  </span>
                </div>
              ))}
            </div>
          ) : (
            docs.map((doc) => (
              <div key={doc.id} className="p-3.5 rounded-2xl bg-white border border-purple-100 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#240E47]">{doc.full_name}</p>
                  <p className="text-[11px] text-gray-500">{doc.qualifications}</p>
                  <p className="text-[11px] font-semibold text-[#5E2B97]">
                    {doc.consultation_mode} · ৳{doc.fee_bdt}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#5E2B97] shrink-0" />
              </div>
            ))
          )}
        </div>
      </div>
    </MobileShell>
  );
};

export const FatherProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, lang, theme, setTheme, logout, refreshMe } = useApp();
  const [linkCode, setLinkCode] = useState('');
  const [linkMsg, setLinkMsg] = useState('');
  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; body: string }>>([]);
  const [editing, setEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileToast, setProfileToast] = useState('');
  const [form, setForm] = useState({
    fullName: user?.full_name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.full_name || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
  }, [user]);

  useEffect(() => {
    apiFetch<{ notifications: typeof notifications }>('/api/father/notifications')
      .then((d) => setNotifications(d.notifications || []))
      .catch(() => {});
  }, []);

  const saveProfile = async () => {
    setSavingProfile(true);
    setProfileToast('');
    try {
      await apiFetch('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify(form),
      });
      await refreshMe();
      setEditing(false);
      setProfileToast(t(lang, 'Profile updated ♥', 'প্রোফাইল আপডেট হয়েছে ♥'));
      setTimeout(() => setProfileToast(''), 2500);
    } catch (err) {
      setProfileToast(err instanceof ApiError ? err.message : 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinkMsg('');
    try {
      const res = await apiFetch<{ message: string }>('/api/father/link-partner', {
        method: 'POST',
        body: JSON.stringify({ linkCode }),
      });
      setLinkMsg(res.message);
      setLinkCode('');
    } catch (err) {
      setLinkMsg(err instanceof ApiError ? err.message : 'Could not link.');
    }
  };

  return (
    <MobileShell showBack bottomNav="father" activeTab="profile" title="Matri-Jotno">
      <div className="px-4 sm:px-6 pt-6 pb-8 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-4">
        <div className="flex flex-col items-center text-center">
          <ProfileAvatarUploader />
          <h1 className="font-display text-2xl font-bold text-[#240E47] mt-3">{user?.full_name}</h1>
          <p className="text-xs text-gray-500">@{user?.username} · Father Account</p>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="mt-3 px-5 py-2 rounded-full bg-white border border-purple-200 text-xs font-bold text-[#3E1C71] shadow-sm hover:bg-purple-50"
          >
            {editing ? t(lang, 'Cancel Edit', 'বাতিল করুন') : t(lang, 'Edit Profile', 'প্রোফাইল সম্পাদনা')}
          </button>
          {profileToast && <p className="mt-1.5 text-xs font-semibold text-emerald-700">{profileToast}</p>}
        </div>

        <div className="mj-card rounded-3xl p-4 space-y-2 text-xs">
          <div className="flex items-center gap-2 font-bold text-[#240E47] pb-2 border-b border-purple-100">
            <User className="w-4 h-4 text-[#5E2B97]" /> Personal Information
          </div>
          {editing ? (
            <div className="space-y-2.5 pt-1">
              <input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Full Name"
                className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white"
              />
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Phone"
                className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white"
              />
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Address"
                className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white"
              />
              <button
                type="button"
                disabled={savingProfile}
                onClick={saveProfile}
                className="w-full mj-btn-primary py-2.5 rounded-xl font-bold disabled:opacity-60"
              >
                {savingProfile ? t(lang, 'Saving...', 'সংরক্ষণ হচ্ছে...') : t(lang, 'Save Changes', 'পরিবর্তন সংরক্ষণ করুন')}
              </button>
            </div>
          ) : (
            [
              ['Full name', user?.full_name],
              ['Account type', 'Father'],
              ['Email', user?.email],
              ['Phone', user?.phone || 'Not provided'],
              ['Address', user?.address || 'Not provided'],
            ].map(([k, v]) => (
              <div key={String(k)} className="flex justify-between py-1">
                <span className="text-gray-500">{k}</span>
                <span className="font-semibold text-[#240E47]">{v}</span>
              </div>
            ))
          )}
        </div>

          </div>

          <div className="lg:col-span-7 space-y-4">
        {/* Appearance Theme (Light / Dark Mode) */}
        <div className="mj-card rounded-3xl p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#240E47]">
              {t(lang, 'Appearance Theme', 'থিম মোড (লাইট / ডার্ক)')}
            </p>
            <p className="text-[11px] text-gray-500">
              {t(lang, 'Switch between pastel light and midnight dark mode', 'লাইট ও রাতের ডার্ক মোডের মধ্যে পরিবর্তন করুন')}
            </p>
          </div>
          <div className="inline-flex rounded-full p-1 bg-purple-100/70 text-xs font-bold shrink-0">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`px-3 py-1 rounded-full transition ${
                theme === 'light' ? 'bg-[#5E2B97] text-white shadow-sm' : 'text-gray-500'
              }`}
            >
              {t(lang, 'Light', 'লাইট')}
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`px-3 py-1 rounded-full transition ${
                theme === 'dark' ? 'bg-[#5E2B97] text-white shadow-sm' : 'text-gray-500'
              }`}
            >
              {t(lang, 'Dark', 'ডার্ক')}
            </button>
          </div>
        </div>

        {/* App Updates & Android APK Checker */}
        <AppUpdateCard />

        {/* Partner Link Code form */}
        <form onSubmit={handleLink} className="mj-card rounded-3xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#240E47]">
            <Link2 className="w-4 h-4 text-[#5E2B97]" />
            {t(lang, 'Connect With Partner', 'পার্টনারের সাথে যুক্ত হোন')}
          </div>
          <p className="text-[11px] text-gray-600">
            Enter the code your partner shares from her Profile. Her privacy controls always decide what you see.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={linkCode}
              onChange={(e) => setLinkCode(e.target.value)}
              placeholder="e.g. MJ-XXXXXX"
              className="flex-1 px-3 py-2 rounded-xl border border-purple-200 text-xs uppercase bg-white"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#5E2B97] text-white text-xs font-bold">
              Link
            </button>
          </div>
          {linkMsg && <p className="text-xs font-semibold text-[#5E2B97]">{linkMsg}</p>}
        </form>

        {/* Father Notifications */}
        <div className="mj-card rounded-3xl p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#240E47]">
            <Bell className="w-4 h-4 text-[#5E2B97]" />
            Notifications ({notifications.length})
          </div>
          {notifications.length === 0 ? (
            <p className="text-xs text-gray-500">No updates yet.</p>
          ) : (
            notifications.slice(0, 6).map((n) => (
              <div key={n.id} className="p-3 rounded-2xl bg-purple-50/70 text-xs">
                <p className="font-bold text-[#240E47]">{n.title}</p>
                <p className="text-gray-600 mt-0.5">{n.body}</p>
              </div>
            ))
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('/legal')}
          className="w-full py-3 rounded-2xl bg-white hover:bg-purple-50 border border-purple-200 text-[#5E2B97] font-bold text-xs"
        >
          {t(lang, 'Read User Agreement & Strict Privacy Policy', 'ব্যবহারকারী চুক্তি ও কঠোর গোপনীয়তা নীতিমালা পড়ুন')}
        </button>

        <button
          type="button"
          onClick={async () => {
            const payload = await apiFetch('/api/auth/export-data');
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `matri-jotno-father-${user?.username || 'export'}.json`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="w-full py-3 rounded-2xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-[#3E1C71] font-bold text-xs"
        >
          Download My Personal Data (JSON)
        </button>

        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="w-full py-3.5 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-sm flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          {t(lang, 'Log Out', 'লগ আউট')}
        </button>
          </div>
        </div>
      </div>
    </MobileShell>
  );
};
