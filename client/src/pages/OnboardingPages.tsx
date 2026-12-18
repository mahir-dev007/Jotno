import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Droplet,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { apiFetch, ApiError } from '../lib/api';
import { syncSupabaseSignIn, syncSupabaseSignUp } from '../lib/syncStore';
import { type DoctorProfile, useApp, type UserProfile } from '../context/AppContext';
import { t } from '../i18n/translations';
import {
  DoctorIllustration,
  FatherBabyIllustration,
  LotusLogo,
  MotherBabyIllustration,
} from '../components/Artwork';
import { LanguageToggle, MobileShell } from '../components/MobileShell';

export const SplashPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang, setSession } = useApp();
  const [showDemo, setShowDemo] = useState(false);
  const [busyRole, setBusyRole] = useState<string | null>(null);

  const quickDemoLogin = async (email: string) => {
    setBusyRole(email);
    try {
      const res = await apiFetch<{
        token: string;
        user: UserProfile;
        doctorProfile?: DoctorProfile | null;
        hasCompletedScreening?: boolean;
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier: email, password: 'JotnoDemo24!' }),
      });
      setSession(res);
      if (res.user.email) {
        syncSupabaseSignIn(res.user.email, 'JotnoDemo24!').catch(() => {});
      }
      if (res.user.role === 'mother') {
        navigate(res.hasCompletedScreening ? '/mother/home' : '/mother/screening/intro');
      } else if (res.user.role === 'father') {
        navigate('/father/dashboard');
      } else if (res.user.role === 'doctor') {
        navigate(
          res.doctorProfile?.verification_status === 'approved'
            ? '/doctor/dashboard'
            : '/doctor/under-review'
        );
      } else {
        navigate('/admin/verification');
      }
    } finally {
      setBusyRole(null);
    }
  };

  return (
    <div className="relative min-h-screen w-full mj-splash-bg overflow-hidden text-white flex flex-col justify-between">
      {/* Decorative glowing starfield & waves */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-24 left-12 w-1.5 h-1.5 rounded-full bg-purple-200 animate-shimmer" />
        <div className="absolute top-36 right-16 w-2 h-2 rounded-full bg-fuchsia-200 animate-shimmer" />
        <div className="absolute top-1/2 left-1/3 w-1.5 h-1.5 rounded-full bg-white/80 animate-shimmer" />
        <div className="absolute bottom-48 right-1/3 w-2 h-2 rounded-full bg-purple-100 animate-shimmer" />
        <svg
          className="absolute bottom-0 left-0 w-full h-56 sm:h-72 opacity-50"
          viewBox="0 0 1440 240"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M-20 175 C290 100 580 230 960 145 C1180 95 1320 140 1460 105 L1460 250 L-20 250 Z"
            fill="url(#wave1)"
          />
          <path
            d="M-20 195 C340 245 680 100 1060 175 C1260 215 1360 165 1460 145"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="2"
          />
          <path
            d="M-20 155 C380 195 760 120 1460 190"
            stroke="rgba(240,171,252,0.45)"
            strokeWidth="1.5"
          />
          <defs>
            <linearGradient id="wave1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#A855F7" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#F0ABFC" stopOpacity="0.2" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Top Bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 pt-6 flex items-center justify-between">
        <div className="hidden md:flex items-center gap-2.5">
          <LotusLogo size={36} glowing />
          <span className="font-display text-lg font-semibold tracking-wide">Matri-Jotno · মাতৃ যত্ন</span>
        </div>
        <div className="ml-auto">
          <LanguageToggle dark />
        </div>
      </header>

      {/* Main Hero: Single column on mobile, balanced 2-column split on PC/Tablet */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 py-6 flex-1 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Hero Branding */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
            <div className="animate-float-slow mb-4 lg:mb-6">
              <LotusLogo size={120} glowing />
            </div>
            <h1 className="font-display text-5xl sm:text-6xl font-semibold tracking-tight text-white drop-shadow-[0_4px_20px_rgba(232,162,255,0.65)]">
              Matri-Jotno
            </h1>
            <p className="mt-3 text-xl sm:text-2xl font-medium text-purple-100/95 tracking-wide">
              - যত্ন, মায়ের জন্যও। -
            </p>
            <p className="mt-3 text-sm sm:text-base text-purple-200/85 max-w-lg leading-relaxed">
              {t(
                lang,
                'A gentle postpartum mental health platform uniting mothers, supportive fathers, and verified mental-health professionals.',
                'মা, সহানুভূতিশীল বাবা এবং যাচাইকৃত মানসিক স্বাস্থ্য বিশেষজ্ঞদের একত্রিত করার একটি কোমল প্রসবোত্তর সহায়তা প্ল্যাটফর্ম।'
              )}
            </p>

            {/* Three Pillars visible on Tablet & PC */}
            <div className="hidden md:grid grid-cols-3 gap-3 mt-7 w-full max-w-xl">
              {[
                {
                  title: t(lang, 'Awareness', 'সচেতনতা'),
                  desc: t(lang, 'Postpartum education for mothers & families', 'মা ও পরিবারের জন্য প্রসবোত্তর শিক্ষা'),
                },
                {
                  title: t(lang, 'Support', 'সহায়তা'),
                  desc: t(lang, 'Self-care, mood rhythm & Father Mode', 'আত্ম-যত্ন, মুড ট্র্যাকার ও ফাদার মোড'),
                },
                {
                  title: t(lang, 'Clinical Care', 'পেশাদার যত্ন'),
                  desc: t(lang, 'Verified psychiatrists & private folders', 'যাচাইকৃত বিশেষজ্ঞ ও সুরক্ষিত নথি'),
                },
              ].map((p) => (
                <div
                  key={p.title}
                  className="p-3.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md text-left"
                >
                  <p className="text-xs font-bold text-fuchsia-200">{p.title}</p>
                  <p className="text-[11px] text-purple-100/80 mt-1 leading-snug">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Action Card */}
          <div className="lg:col-span-5 w-full max-w-md mx-auto lg:ml-auto lg:mr-0">
            <div className="lg:p-7 lg:rounded-3xl lg:bg-[#1B093B]/65 lg:border lg:border-white/20 lg:backdrop-blur-xl lg:shadow-2xl space-y-3">
              <p className="hidden lg:block text-xs font-bold uppercase tracking-[0.2em] text-purple-200/80 mb-2">
                {t(lang, 'Welcome to your safe space', 'আপনার নিরাপদ পরিসরে স্বাগতম')}
              </p>
              <button
                type="button"
                onClick={() => navigate('/choose-account')}
                className="w-full py-3.5 rounded-2xl bg-[#2E1359]/90 hover:bg-[#3A196E] border border-purple-300/35 font-semibold text-white shadow-lg backdrop-blur-md transition"
              >
                {t(lang, 'Create Account', 'অ্যাকাউন্ট তৈরি করুন')}
              </button>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/40 font-semibold text-white backdrop-blur-md transition"
              >
                {t(lang, 'Log In', 'লগ ইন করুন')}
              </button>

              {/* Quick Demo Switcher */}
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setShowDemo((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs text-purple-200/90 hover:text-white underline underline-offset-4"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {t(lang, 'Quick Demo Accounts (Mother / Father / Doctor / Admin)', 'ডেমো অ্যাকাউন্ট (মা / বাবা / ডাক্তার / অ্যাডমিন)')}
                </button>
                {showDemo && (
                  <div className="mt-3 p-3 rounded-2xl bg-[#1A0838]/90 border border-purple-300/30 backdrop-blur-md grid grid-cols-2 gap-2 text-left">
                    {[
                      { label: 'Mother (Aysha)', email: 'aysha@matrijotno.app' },
                      { label: 'Father (Arif)', email: 'arif@matrijotno.app' },
                      { label: 'Doctor (Verified)', email: 'dr.ayesha@matrijotno.app' },
                      { label: 'Doctor (Pending)', email: 'jotno.doctor.demo@gmail.com' },
                      { label: 'Admin Verifier', email: 'admin@matrijotno.app' },
                    ].map((d) => (
                      <button
                        key={d.email}
                        type="button"
                        disabled={busyRole !== null}
                        onClick={() => quickDemoLogin(d.email)}
                        className="px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-purple-100 transition truncate"
                      >
                        {busyRole === d.email ? '...' : d.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 text-center pb-6 px-4">
        <p className="text-[10px] tracking-[0.22em] text-purple-200/75 uppercase">
          SAFE · PRIVATE · MADE WITH CARE
        </p>
      </footer>
    </div>
  );
};

export const AccountCategoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();

  return (
    <MobileShell showBack onBack={() => navigate('/')} title="Matri-Jotno" maxWidth="medium">
      <div className="px-5 pt-8 pb-10 flex flex-col items-center text-center">
        <LotusLogo size={58} />
        <p className="text-xs tracking-[0.2em] text-[#5E2B97] font-semibold mt-1">· Matri-Jotno ·</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#240E47] mt-4">
          {t(lang, 'Create Your Account', 'আপনার অ্যাকাউন্ট তৈরি করুন')}
        </h1>
        <p className="text-sm text-gray-600 mt-1.5">
          {t(lang, 'Choose how you would like to join Matri-Jotno.', 'আপনি কীভাবে মাতৃ যত্নে যুক্ত হতে চান তা বেছে নিন।')}
        </p>
        <div className="w-16 h-0.5 rounded-full bg-purple-300/70 my-5" />

        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-5 mt-2 text-left">
          {/* Mother / Father card */}
          <div className="mj-card rounded-3xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1">
                <h2 className="font-sans text-lg font-bold text-[#240E47]">
                  {t(lang, 'Mother / Father', 'মা / বাবা')}
                </h2>
                <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
                  {t(
                    lang,
                    'Access maternal mental health support, self-care tools, and professional counselling.',
                    'মাতৃ মানসিক স্বাস্থ্য সহায়তা, আত্ম-যত্ন সরঞ্জাম এবং পেশাদার কাউন্সেলিং পান।'
                  )}
                </p>
              </div>
              <MotherBabyIllustration className="w-24 h-24 shrink-0" />
            </div>
            <button
              type="button"
              onClick={() => navigate('/select-role')}
              className="mt-5 w-full mj-btn-primary py-3 rounded-full text-sm font-semibold flex items-center justify-center gap-2"
            >
              {t(lang, 'Continue as User', 'ব্যবহারকারী হিসেবে এগিয়ে যান')}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Doctor / Healthcare Professional card */}
          <div className="mj-card rounded-3xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1">
                <h2 className="font-sans text-lg font-bold text-[#240E47]">
                  {t(lang, 'Doctor / Healthcare Professional', 'ডাক্তার / স্বাস্থ্য বিশেষজ্ঞ')}
                </h2>
                <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
                  {t(
                    lang,
                    'Join Matri-Jotno to provide professional counselling and support to mothers and families.',
                    'মা ও পরিবারকে পেশাদার মানসিক স্বাস্থ্য সেবা দিতে মাতৃ যত্নে যুক্ত হোন।'
                  )}
                </p>
              </div>
              <DoctorIllustration className="w-24 h-24 shrink-0" />
            </div>
            <button
              type="button"
              onClick={() => navigate('/doctor/welcome')}
              className="mt-5 w-full mj-btn-primary py-3 rounded-full text-sm font-semibold flex items-center justify-center gap-2"
            >
              {t(lang, 'Continue as Doctor', 'ডাক্তার হিসেবে এগিয়ে যান')}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </MobileShell>
  );
};

export const RoleSelectPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useApp();

  return (
    <MobileShell showBack title="Matri-Jotno" maxWidth="medium">
      <div className="px-5 pt-10 pb-10 flex flex-col items-center text-center">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#240E47]">
          {t(lang, 'Who are you?', 'আপনি কে?')}
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          {t(lang, 'Choose your role to continue', 'এগিয়ে যেতে আপনার ভূমিকা নির্বাচন করুন')}
        </p>

        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-5 mt-8">
          <button
            type="button"
            onClick={() => navigate('/welcome/mother')}
            className="w-full mj-card rounded-3xl p-6 flex items-center justify-between gap-4 hover:shadow-mj-lg hover:-translate-y-0.5 transition text-left"
          >
            <MotherBabyIllustration className="w-28 h-28 shrink-0" />
            <div className="flex-1">
              <p className="font-sans text-xl font-bold text-[#240E47]">
                {t(lang, "I'm a", 'আমি একজন')}
                <br />
                {t(lang, 'Mother', 'মা')}
              </p>
            </div>
            <ArrowRight className="w-6 h-6 text-[#5E2B97] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/welcome/father')}
            className="w-full mj-card rounded-3xl p-6 flex items-center justify-between gap-4 hover:shadow-mj-lg hover:-translate-y-0.5 transition text-left"
          >
            <FatherBabyIllustration className="w-28 h-28 shrink-0" />
            <div className="flex-1">
              <p className="font-sans text-xl font-bold text-[#240E47]">
                {t(lang, "I'm a", 'আমি একজন')}
                <br />
                {t(lang, 'Father', 'বাবা')}
              </p>
            </div>
            <ArrowRight className="w-6 h-6 text-[#5E2B97] shrink-0" />
          </button>
        </div>
      </div>
    </MobileShell>
  );
};

export const RoleWelcomePage: React.FC = () => {
  const { role } = useParams<{ role: string }>();
  const navigate = useNavigate();
  const { lang } = useApp();
  const isMother = role !== 'father';

  return (
    <MobileShell showBack title="Matri-Jotno" maxWidth="medium">
      <div className="px-6 pt-10 pb-10 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12 min-h-[70vh]">
        <div className="text-center md:text-left max-w-md space-y-5">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#240E47] leading-tight">
            {isMother
              ? t(lang, 'Congratulations on motherhood!', 'মাতৃত্বের অভিনন্দন!')
              : t(lang, 'Congratulations on fatherhood!', 'পিতৃত্বের অভিনন্দন!')}
          </h1>
          <p className="font-display text-base sm:text-lg text-[#4A2574] leading-relaxed">
            {t(
              lang,
              "Your journey is special, and your well-being matters just as much as your baby's.",
              'আপনার এই যাত্রা অমূল্য, এবং আপনার সুস্থতাও আপনার শিশুর মতোই গুরুত্বপূর্ণ।'
            )}
          </p>
          <div className="pt-2 flex justify-center md:justify-start">
            <button
              type="button"
              onClick={() => navigate(`/register/${isMother ? 'mother' : 'father'}`)}
              className="px-10 py-3.5 rounded-full bg-[#D7C4EC] hover:bg-[#C6ACE4] text-[#2D1154] font-display text-lg font-medium flex items-center gap-2 shadow-sm transition"
            >
              {t(lang, 'Continue', 'এগিয়ে যান')}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="shrink-0">
          {isMother ? (
            <MotherBabyIllustration className="w-56 h-56 sm:w-64 sm:h-64" />
          ) : (
            <FatherBabyIllustration className="w-56 h-56 sm:w-64 sm:h-64" />
          )}
        </div>
      </div>
    </MobileShell>
  );
};

export const RegisterPage: React.FC = () => {
  const { role } = useParams<{ role: string }>();
  const navigate = useNavigate();
  const { lang, setSession } = useApp();
  const accountRole = role === 'father' ? 'father' : 'mother';

  const [form, setForm] = useState({
    fullName: '',
    dob: '',
    phone: '',
    address: '',
    email: '',
    bloodType: '',
    password: '',
    confirmPassword: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        token: string;
        user: UserProfile;
        needsInitialScreening: boolean;
      }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          role: accountRole,
          ...form,
          phone: form.phone.startsWith('+880') ? form.phone : `+880${form.phone.replace(/^0+/, '')}`,
        }),
      });
      setSession({
        token: res.token,
        user: res.user,
        hasCompletedScreening: !res.needsInitialScreening,
      });
      syncSupabaseSignUp({
        email: form.email,
        password: form.password,
        fullName: form.fullName,
        role: accountRole,
        phone: form.phone,
        bloodType: form.bloodType,
        address: form.address,
        dob: form.dob,
      }).catch(() => {});
      if (accountRole === 'mother') {
        navigate('/mother/screening/intro');
      } else {
        navigate('/father/dashboard');
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MobileShell showBack title="Matri-Jotno" maxWidth="medium">
      <div className="px-5 pt-6 pb-10">
        <div className="text-center mb-5">
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            {t(lang, 'BEGIN YOUR CARE JOURNEY', 'আপনার যত্নের যাত্রা শুরু করুন')}
          </p>
          <h1 className="font-sans text-3xl font-extrabold text-[#240E47] mt-1">
            {t(lang, 'Create Account', 'অ্যাকাউন্ট তৈরি করুন')}
          </h1>
          <p className="text-xs text-gray-600 mt-1">
            {accountRole === 'mother'
              ? t(lang, 'Mother Account — Safe, personalized maternal support.', 'মা অ্যাকাউন্ট — নিরাপদ ও ব্যক্তিগত মানসিক সহায়তা।')
              : t(lang, 'Father Account — Learn and support your partner with care.', 'বাবা অ্যাকাউন্ট — শিখুন এবং যত্নের সাথে পাশে থাকুন।')}
          </p>
        </div>

        {/* Google button UI */}
        <button
          type="button"
          onClick={() =>
            setError(
              t(
                lang,
                'Google Sign-In is ready for OAuth configuration. Please complete the quick email form below for local registration.',
                'গুগল সাইন-ইন ওঅথ কনফিগারেশনের জন্য প্রস্তুত। এখন নিচের ফর্ম দিয়ে নিবন্ধন সম্পন্ন করুন।'
              )
            )
          }
          className="w-full py-3 px-4 rounded-2xl bg-white shadow-sm border border-purple-100 flex items-center justify-center gap-2.5 text-sm font-semibold text-gray-700 hover:bg-purple-50/50 transition"
        >
          <span className="font-extrabold text-base bg-gradient-to-r from-blue-500 via-red-500 to-amber-500 bg-clip-text text-transparent">
            G
          </span>
          {t(lang, 'Continue with Google', 'গুগল দিয়ে এগিয়ে যান')}
        </button>

        <div className="flex items-center gap-3 my-4">
          <div className="h-px flex-1 bg-purple-200/80" />
          <span className="text-[11px] text-purple-700/70 bg-purple-100/70 px-2.5 py-0.5 rounded-full">
            {t(lang, 'or register with email', 'অথবা ইমেইল দিয়ে নিবন্ধন করুন')}
          </span>
          <div className="h-px flex-1 bg-purple-200/80" />
        </div>

        <form onSubmit={handleSubmit} className="mj-card rounded-3xl p-5 sm:p-7 space-y-4">
          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#240E47] mb-1.5">
              {t(lang, 'Full Name', 'পূর্ণ নাম')} <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-purple-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                placeholder={t(lang, 'Enter your full name', 'আপনার পূর্ণ নাম লিখুন')}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-purple-200/80 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#240E47] mb-1.5">
              {t(lang, 'Date of Birth', 'জন্ম তারিখ')} <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-purple-400 absolute left-3.5 top-3.5" />
              <input
                type="date"
                required
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-purple-200/80 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#240E47] mb-1.5">
              {t(lang, 'Phone Number', 'ফোন নম্বর')} <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center rounded-2xl border border-purple-200/80 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-purple-400">
              <div className="flex items-center gap-1.5 pl-3.5 pr-2.5 py-3 text-xs font-semibold text-[#3E1C71] border-r border-purple-100">
                <Phone className="w-3.5 h-3.5 text-purple-400" />
                +880
              </div>
              <input
                type="tel"
                required
                placeholder="1XXXXXXXXX"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-3 text-sm focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#240E47] mb-1.5">
              {t(lang, 'Home Address', 'বাসার ঠিকানা')} <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-purple-400 absolute left-3.5 top-3.5" />
              <textarea
                required
                rows={2}
                placeholder={t(lang, 'Enter your complete residential address', 'আপনার সম্পূর্ণ ঠিকানা লিখুন')}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-purple-200/80 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#240E47] mb-1.5">
              {t(lang, 'Email Address', 'ইমেইল ঠিকানা')} <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-purple-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-purple-200/80 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#240E47] mb-1.5">
              {t(lang, 'Blood Type', 'রক্তের গ্রুপ')} <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Droplet className="w-4 h-4 text-purple-400 absolute left-3.5 top-3.5" />
              <select
                required
                value={form.bloodType}
                onChange={(e) => setForm({ ...form, bloodType: e.target.value })}
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-purple-200/80 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              >
                <option value="">{t(lang, 'Select blood type', 'রক্তের গ্রুপ নির্বাচন করুন')}</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bt) => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#240E47] mb-1.5">
              {t(lang, 'Password', 'পাসওয়ার্ড')} <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-purple-400 absolute left-3.5 top-3.5" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                minLength={8}
                placeholder={t(lang, 'Create a strong password', 'শক্তিশালী পাসওয়ার্ড তৈরি করুন')}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full pl-10 pr-10 py-3 rounded-2xl border border-purple-200/80 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3.5 top-3.5 text-purple-400"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-gray-500 mt-1">
              8+ characters · uppercase & lowercase · 1 number
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#240E47] mb-1.5">
              {t(lang, 'Confirm Password', 'পাসওয়ার্ড নিশ্চিত করুন')} <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-purple-400 absolute left-3.5 top-3.5" />
              <input
                type={showConfirm ? 'text' : 'password'}
                required
                placeholder={t(lang, 'Re-enter your password', 'পাসওয়ার্ডটি আবার লিখুন')}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                className="w-full pl-10 pr-10 py-3 rounded-2xl border border-purple-200/80 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3.5 top-3.5 text-purple-400"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full mj-btn-primary py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2"
          >
            {submitting
              ? t(lang, 'Creating account...', 'অ্যাকাউন্ট তৈরি হচ্ছে...')
              : t(lang, 'Create Account', 'অ্যাকাউন্ট তৈরি করুন')}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center mt-5 space-y-2">
          <p className="text-xs text-gray-600">
            {t(lang, 'Already have an account?', 'ইতিমধ্যে অ্যাকাউন্ট আছে?')}{' '}
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="font-bold text-[#3E1C71] underline"
            >
              {t(lang, 'Log In', 'লগ ইন')}
            </button>
          </p>
          <p className="inline-flex items-center gap-1.5 text-[11px] text-purple-800/70">
            <ShieldCheck className="w-3.5 h-3.5" />
            {t(lang, 'Your information stays private and protected', 'আপনার তথ্য সম্পূর্ণ গোপন ও সুরক্ষিত থাকে')}
          </p>
        </div>
      </div>
    </MobileShell>
  );
};

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { lang, setSession } = useApp();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Forgot / Reset Password modal state
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetMsg, setResetMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await apiFetch<{
        token: string;
        user: UserProfile;
        doctorProfile?: DoctorProfile | null;
        hasCompletedScreening?: boolean;
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      setSession(res);
      if (res.user.email) {
        syncSupabaseSignIn(res.user.email, password).catch(() => {});
      }
      if (res.user.role === 'mother') {
        navigate(res.hasCompletedScreening ? '/mother/home' : '/mother/screening/intro');
      } else if (res.user.role === 'father') {
        navigate('/father/dashboard');
      } else if (res.user.role === 'doctor') {
        navigate(
          res.doctorProfile?.verification_status === 'approved'
            ? '/doctor/dashboard'
            : '/doctor/under-review'
        );
      } else {
        navigate('/admin/verification');
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  const requestReset = async () => {
    setResetMsg('');
    try {
      const res = await apiFetch<{ message: string; demoResetCode?: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: resetEmail }),
      });
      setResetMsg(
        res.demoResetCode ? `${res.message} Demo code: ${res.demoResetCode}` : res.message
      );
      if (res.demoResetCode) setResetCode(res.demoResetCode);
    } catch (err) {
      setResetMsg(err instanceof ApiError ? err.message : 'Could not request reset.');
    }
  };

  const completeReset = async () => {
    setResetMsg('');
    try {
      const res = await apiFetch<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ resetCode, newPassword }),
      });
      setResetMsg(res.message);
      setTimeout(() => setShowReset(false), 1200);
    } catch (err) {
      setResetMsg(err instanceof ApiError ? err.message : 'Could not reset password.');
    }
  };

  return (
    <MobileShell showBack onBack={() => navigate('/')} title="Matri-Jotno" maxWidth="narrow">
      <div className="px-6 pt-10 pb-10">
        <div className="text-center mb-7">
          <h1 className="font-sans text-4xl font-extrabold text-[#240E47]">
            {t(lang, 'Log In', 'লগ ইন')}
          </h1>
          <p className="text-sm text-gray-600 mt-1.5">
            {t(lang, 'Welcome back to your care journey', 'আপনার যত্নের যাত্রায় স্বাগতম')}
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="relative">
            <Mail className="w-4 h-4 text-purple-400 absolute left-4 top-4" />
            <input
              type="text"
              required
              placeholder={t(lang, 'Email or phone number', 'ইমেইল অথবা ফোন নম্বর')}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 rounded-full bg-white shadow-sm border border-purple-100 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-purple-400 absolute left-4 top-4" />
            <input
              type={showPass ? 'text' : 'password'}
              required
              placeholder={t(lang, 'Password', 'পাসওয়ার্ড')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-11 pr-11 py-3.5 rounded-full bg-white shadow-sm border border-purple-100 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-4 top-4 text-purple-400"
            >
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <div className="text-right">
            <button
              type="button"
              onClick={() => setShowReset((v) => !v)}
              className="text-xs font-semibold text-[#5E2B97] hover:underline"
            >
              {t(lang, 'Forgot Password?', 'পাসওয়ার্ড ভুলে গেছেন?')}
            </button>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full mj-btn-primary py-3.5 rounded-full text-base font-bold"
          >
            {busy ? t(lang, 'Signing in...', 'সাইন ইন হচ্ছে...') : t(lang, 'Log In', 'লগ ইন')}
          </button>
        </form>

        {showReset && (
          <div className="mt-5 mj-card rounded-3xl p-4 space-y-3">
            <p className="text-xs font-bold text-[#3E1C71]">
              {t(lang, 'Reset Password', 'পাসওয়ার্ড রিসেট করুন')}
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Registered email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-purple-200 text-xs bg-white"
              />
              <button
                type="button"
                onClick={requestReset}
                className="px-3 py-2 rounded-xl bg-purple-100 text-[#3E1C71] text-xs font-semibold"
              >
                Send Code
              </button>
            </div>
            <input
              type="text"
              placeholder="Reset Code"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-purple-200 text-xs bg-white"
            />
            <input
              type="password"
              placeholder="New password (8+ chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-purple-200 text-xs bg-white"
            />
            <button
              type="button"
              onClick={completeReset}
              className="w-full py-2 rounded-xl bg-[#5E2B97] text-white text-xs font-semibold"
            >
              Update Password
            </button>
            {resetMsg && <p className="text-xs text-[#5E2B97]">{resetMsg}</p>}
          </div>
        )}

        {/* Helpful quick-fill credentials box */}
        <div className="mt-7 mj-card-soft rounded-3xl p-4">
          <p className="text-[11px] font-bold text-[#5E2B97] uppercase tracking-wider mb-2">
            {t(lang, 'Sample Accounts (Password: JotnoDemo24!)', 'নমুনা অ্যাকাউন্ট (পাসওয়ার্ড: JotnoDemo24!)')}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Mother', email: 'aysha@matrijotno.app' },
              { label: 'Father', email: 'arif@matrijotno.app' },
              { label: 'Verified Doctor', email: 'dr.ayesha@matrijotno.app' },
              { label: 'Pending Doctor', email: 'jotno.doctor.demo@gmail.com' },
              { label: 'Admin', email: 'admin@matrijotno.app' },
            ].map((item) => (
              <button
                key={item.email}
                type="button"
                onClick={() => {
                  setIdentifier(item.email);
                  setPassword('JotnoDemo24!');
                }}
                className="px-2.5 py-1 rounded-full bg-white border border-purple-200 text-[11px] font-semibold text-[#3E1C71] hover:bg-purple-50"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-gray-600 mt-6">
          {t(lang, "Don't have an account?", 'অ্যাকাউন্ট নেই?')}{' '}
          <button
            type="button"
            onClick={() => navigate('/choose-account')}
            className="font-bold text-[#3E1C71] underline"
          >
            {t(lang, 'Sign Up', 'সাইন আপ করুন')}
          </button>
        </p>
      </div>
    </MobileShell>
  );
};
