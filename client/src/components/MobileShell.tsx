import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Bot,
  CheckSquare,
  ClipboardList,
  Compass,
  Gamepad2,
  Heart,
  Home,
  LogOut,
  Moon,
  PlayCircle,
  Sparkles,
  Sun,
  User,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n/translations';
import { LavenderCornerLeaves, LotusLogo } from './Artwork';
import { AppUpdateBanner } from './AppUpdateChecker';

export const ThemeToggle: React.FC<{ darkSurface?: boolean }> = ({ darkSurface = false }) => {
  const { theme, toggleTheme, lang } = useApp();
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? t(lang, 'Switch to Light Mode', 'লাইট মোডে যান') : t(lang, 'Switch to Dark Mode', 'ডার্ক মোডে যান')}
      title={isDark ? t(lang, 'Light Mode', 'লাইট মোড') : t(lang, 'Dark Mode', 'ডার্ক মোড')}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold transition shrink-0 ${
        darkSurface
          ? 'bg-white/15 border border-white/25 text-white hover:bg-white/25 backdrop-blur-md'
          : 'bg-white/90 border border-purple-200/80 text-[#3E1C71] hover:bg-purple-50 shadow-sm'
      }`}
    >
      {isDark ? (
        <>
          <Sun className="w-3.5 h-3.5 text-amber-300" />
          <span className="hidden sm:inline">{t(lang, 'Light', 'লাইট')}</span>
        </>
      ) : (
        <>
          <Moon className="w-3.5 h-3.5 text-[#5E2B97]" />
          <span className="hidden sm:inline">{t(lang, 'Dark', 'ডার্ক')}</span>
        </>
      )}
    </button>
  );
};

export const LanguageToggle: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const { lang, setLang } = useApp();
  return (
    <div
      className={`inline-flex items-center rounded-full p-1 text-xs font-semibold transition ${
        dark
          ? 'bg-white/15 border border-white/25 text-white backdrop-blur-md'
          : 'bg-white/90 border border-purple-200/80 text-[#3E1C71] shadow-sm'
      }`}
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`px-2.5 py-1 rounded-full transition ${
          lang === 'en'
            ? dark
              ? 'bg-white text-[#240E47] shadow-sm'
              : 'bg-[#EDE2FA] text-[#3E1C71]'
            : 'opacity-70 hover:opacity-100'
        }`}
      >
        EN
      </button>
      <span className="px-1 opacity-40">|</span>
      <button
        type="button"
        onClick={() => setLang('bn')}
        className={`px-2.5 py-1 rounded-full transition ${
          lang === 'bn'
            ? dark
              ? 'bg-white text-[#240E47] shadow-sm'
              : 'bg-[#EDE2FA] text-[#3E1C71]'
            : 'opacity-70 hover:opacity-100'
        }`}
      >
        বাংলা
      </button>
    </div>
  );
};

interface MobileShellProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  showHeader?: boolean;
  showLeaves?: boolean;
  bottomNav?: 'mother' | 'father' | null;
  activeTab?: string;
  maxWidth?: 'narrow' | 'medium' | 'wide';
}

export const MobileShell: React.FC<MobileShellProps> = ({
  children,
  title = 'Matri-Jotno',
  showBack = false,
  onBack,
  showHeader = true,
  showLeaves = true,
  bottomNav = null,
  activeTab,
  maxWidth = 'wide',
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { lang, user, logout } = useApp();

  const handleBack = () => {
    if (onBack) onBack();
    else navigate(-1);
  };

  const motherTabs = [
    { id: 'home', label: t(lang, 'Home', 'হোম'), icon: Home, path: '/mother/home' },
    { id: 'progress', label: t(lang, 'Progress', 'অগ্রগতি'), icon: BarChart3, path: '/mother/progress' },
    { id: 'videos', label: t(lang, 'Videos', 'ভিডিও'), icon: PlayCircle, path: '/mother/videos' },
    { id: 'support', label: t(lang, 'Support', 'সহায়তা'), icon: Heart, path: '/mother/support' },
    { id: 'profile', label: t(lang, 'Profile', 'প্রোফাইল'), icon: User, path: '/mother/profile' },
  ];

  const motherDesktopLinks = [
    { id: 'home', label: t(lang, 'Home', 'হোম'), icon: Home, path: '/mother/home' },
    { id: 'screening', label: t(lang, 'PHQ-9 Screening', 'PHQ-9 স্ক্রিনিং'), icon: ClipboardList, path: '/mother/screening/intro' },
    { id: 'progress', label: t(lang, 'Mood & Progress', 'মুড ও অগ্রগতি'), icon: BarChart3, path: '/mother/progress' },
    { id: 'videos', label: t(lang, 'PPD Videos', 'পিপিডি ভিডিও'), icon: PlayCircle, path: '/mother/videos' },
    { id: 'games', label: t(lang, 'Mini Games & Play', 'মিনি গেমস ও খেলা'), icon: Gamepad2, path: '/mother/games' },
    { id: 'relax', label: t(lang, 'Relax & Breathe', 'রিল্যাক্স ও শ্বাস-প্রশ্বাস'), icon: Sparkles, path: '/mother/relax' },
    { id: 'baby', label: t(lang, 'Newborn Care Log', 'শিশুর যত্ন লগ'), icon: Heart, path: '/mother/baby-log' },
    { id: 'chat', label: t(lang, 'AI Companion', 'মানসিক সঙ্গী AI'), icon: Bot, path: '/mother/chat' },
    { id: 'community', label: t(lang, 'Motherhood Circle', 'মাদারহুড সার্কেল'), icon: Users, path: '/mother/community' },
    { id: 'support', label: t(lang, 'Counselling & Care', 'কাউন্সেলিং ও যত্ন'), icon: Heart, path: '/mother/support' },
    { id: 'safety', label: t(lang, 'My Safety Plan', 'নিরাপত্তা পরিকল্পনা'), icon: CheckSquare, path: '/mother/safety-plan' },
    { id: 'profile', label: t(lang, 'Profile & Privacy', 'প্রোফাইল ও গোপনীয়তা'), icon: User, path: '/mother/profile' },
  ];

  const fatherTabs = [
    { id: 'dashboard', label: t(lang, 'Dashboard', 'ড্যাশবোর্ড'), icon: Home, path: '/father/dashboard' },
    { id: 'learn', label: t(lang, 'Learn', 'শিখুন'), icon: BookOpen, path: '/father/learn' },
    { id: 'videos', label: t(lang, 'Videos', 'ভিডিও'), icon: PlayCircle, path: '/father/videos' },
    { id: 'support', label: t(lang, 'Support', 'সহায়তা'), icon: Heart, path: '/father/support' },
    { id: 'profile', label: t(lang, 'Profile', 'প্রোফাইল'), icon: User, path: '/father/profile' },
  ];

  const fatherDesktopLinks = [
    { id: 'dashboard', label: t(lang, 'Dashboard', 'ড্যাশবোর্ড'), icon: Home, path: '/father/dashboard' },
    { id: 'learn', label: t(lang, 'Father Academy', 'ফাদার একাডেমি'), icon: BookOpen, path: '/father/learn' },
    { id: 'videos', label: t(lang, 'PPD Videos', 'পিপিডি ভিডিও'), icon: PlayCircle, path: '/father/videos' },
    { id: 'games', label: t(lang, 'Mini Games & Play', 'মিনি গেমস ও খেলা'), icon: Gamepad2, path: '/father/games' },
    { id: 'rest', label: t(lang, 'Rest Shift Planner', 'বিশ্রাম শিফট'), icon: Sparkles, path: '/father/rest-planner' },
    { id: 'encouragement', label: t(lang, 'Send Kindness Note', 'ভালোবাসার বার্তা'), icon: Heart, path: '/father/encouragement' },
    { id: 'scripts', label: t(lang, 'Supportive Scripts', 'সহানুভূতিশীল কথা'), icon: Compass, path: '/father/scripts' },
    { id: 'checklist', label: t(lang, 'How to Help Today', 'আজকের করণীয়'), icon: CheckSquare, path: '/father/checklist' },
    { id: 'chat', label: t(lang, 'Matri-Jotno AI', 'মাতৃ যত্ন AI'), icon: Bot, path: '/father/chat' },
    { id: 'community', label: t(lang, 'Dad Community', 'বাবাদের কমিউনিটি'), icon: Users, path: '/father/community' },
    { id: 'support', label: t(lang, 'Support & Care', 'সহায়তা'), icon: Heart, path: '/father/support' },
    { id: 'profile', label: t(lang, 'Profile & Link', 'প্রোফাইল ও লিংক'), icon: User, path: '/father/profile' },
  ];

  const mobileTabs = bottomNav === 'mother' ? motherTabs : bottomNav === 'father' ? fatherTabs : [];
  const desktopLinks =
    bottomNav === 'mother' ? motherDesktopLinks : bottomNav === 'father' ? fatherDesktopLinks : [];

  const containerClass =
    maxWidth === 'narrow'
      ? 'max-w-xl mx-auto w-full'
      : maxWidth === 'medium'
      ? 'max-w-3xl mx-auto w-full'
      : 'max-w-6xl mx-auto w-full';

  return (
    <div className="relative min-h-screen w-full mj-screen-bg flex flex-col lg:flex-row overflow-x-hidden">
      {showLeaves && <LavenderCornerLeaves />}

      {/* Desktop Left Sidebar (visible on lg+ for authenticated Mother & Father portals) */}
      {bottomNav && (
        <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 shrink-0 sticky top-0 h-screen z-30 bg-white/80 backdrop-blur-xl border-r border-purple-200/70 px-4 py-6 justify-between">
          <div>
            <button
              type="button"
              onClick={() => navigate(bottomNav === 'mother' ? '/mother/home' : '/father/dashboard')}
              className="flex items-center gap-3 px-2 mb-6 text-left"
            >
              <LotusLogo size={38} />
              <div>
                <p className="font-display text-lg font-bold text-[#240E47] leading-none">
                  Matri-Jotno
                </p>
                <p className="text-[11px] font-semibold text-[#784BA8] mt-1">
                  {bottomNav === 'mother'
                    ? t(lang, 'Mother Mode · মাতৃ যত্ন', 'মা মোড · মাতৃ যত্ন')
                    : t(lang, 'Father Mode · মাতৃ যত্ন', 'বাবা মোড · মাতৃ যত্ন')}
                </p>
              </div>
            </button>

            <nav className="space-y-1">
              {desktopLinks.map((item) => {
                const Icon = item.icon;
                const isActive =
                  location.pathname === item.path ||
                  (item.path !== '/mother/home' &&
                    item.path !== '/father/dashboard' &&
                    location.pathname.startsWith(item.path));
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.path)}
                    className={`w-full px-3.5 py-2.5 rounded-2xl flex items-center gap-3 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-[#5E2B97] text-white shadow-mj'
                        : 'text-[#3E1C71] hover:bg-purple-100/70'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-purple-100 space-y-3">
            {user && (
              <div className="flex items-center gap-3 px-2">
                <div className="w-9 h-9 rounded-full overflow-hidden bg-gradient-to-br from-[#784BA8] to-[#A78BFA] text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.full_name} className="w-full h-full object-cover" />
                  ) : (
                    user.full_name[0]
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#240E47] truncate">{user.full_name}</p>
                  <p className="text-[10px] text-gray-500 truncate">@{user.username}</p>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-2 transition"
            >
              <LogOut className="w-4 h-4" />
              {t(lang, 'Log Out', 'লগ আউট')}
            </button>
          </div>
        </aside>
      )}

      {/* Main Content Column (Full responsive Mobile -> Tablet -> PC) */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 min-h-screen">
        {showHeader && (
          <header className="sticky top-0 z-20 w-full bg-white/75 backdrop-blur-md border-b border-purple-100/80">
            <div className={`${containerClass} flex items-center justify-between px-4 sm:px-6 lg:px-8 py-3.5`}>
              <div className="flex items-center gap-2.5 min-w-0">
                {showBack && (
                  <button
                    type="button"
                    onClick={handleBack}
                    aria-label="Go back"
                    className="w-9 h-9 rounded-full bg-white shadow-sm border border-purple-100 flex items-center justify-center text-[#3E1C71] hover:bg-purple-50 transition shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <div className="flex items-center gap-2 truncate">
                  <span className={bottomNav ? 'lg:hidden' : ''}>
                    <LotusLogo size={26} />
                  </span>
                  <span className="font-semibold text-sm sm:text-base text-[#3E1C71] truncate">
                    {title}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <ThemeToggle />
                <LanguageToggle />
              </div>
            </div>
          </header>
        )}

        <main
          className={`flex-1 w-full ${containerClass} sm:px-3 lg:px-4 ${
            bottomNav ? 'pb-24 lg:pb-10' : 'pb-10'
          }`}
        >
          {bottomNav && <AppUpdateBanner />}
          {children}
        </main>

        {/* Bottom Navigation Bar (Mobile & Tablet only; replaced by Desktop Sidebar on lg+) */}
        {bottomNav && (
          <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-lg border-t border-purple-100 rounded-t-3xl px-2 py-2 shadow-[0_-8px_24px_rgba(74,34,128,0.08)]">
            <div className="max-w-lg mx-auto grid grid-cols-5 gap-0.5">
              {mobileTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => navigate(tab.path)}
                    className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition ${
                      isActive ? 'text-[#5E2B97]' : 'text-gray-400 hover:text-purple-500'
                    }`}
                  >
                    <div
                      className={`p-1.5 rounded-xl transition ${
                        isActive ? 'bg-[#EDE2FA] text-[#5E2B97]' : ''
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`text-[10px] sm:text-[11px] mt-0.5 truncate ${isActive ? 'font-bold' : 'font-medium'}`}>
                      {tab.label}
                    </span>
                    {isActive && <span className="w-6 h-0.5 rounded-full bg-[#5E2B97] mt-1" />}
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
};
