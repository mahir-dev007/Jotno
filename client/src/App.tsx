import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp, type UserRole } from './context/AppContext';
import {
  AccountCategoryPage,
  LoginPage,
  RegisterPage,
  RoleSelectPage,
  RoleWelcomePage,
  SplashPage,
} from './pages/OnboardingPages';
import {
  ScreeningIntroPage,
  ScreeningQuestionsPage,
  ScreeningReportPage,
} from './pages/mother/ScreeningPages';
import { MotherHomePage, MotherProgressPage } from './pages/mother/MotherHomeAndMood';
import {
  CommunityCirclePage,
  EmotionalCompanionPage,
  MotherSupportPage,
} from './pages/mother/MotherSupportAndChat';
import {
  DrinkWaterPage,
  HobbiesPage,
  MeditationComingSoonPage,
  NutritionistPage,
  RelaxHubPage,
  SleepTrackerPage,
} from './pages/mother/RelaxAndSelfCare';
import { MotherProfilePage } from './pages/mother/MotherProfilePage';
import {
  BabyCareLogPage,
  BreathingTimerPage,
  SafetyPlanPage,
} from './pages/mother/MotherExtraTools';
import {
  FatherChecklistPage,
  FatherConsultationPage,
  FatherDashboardPage,
  FatherGuidelinesPage,
  FatherProfilePage,
  FatherSupportPage,
  PartnerMoodPage,
} from './pages/father/FatherMainPages';
import {
  FatherEncouragementPage,
  FatherRestPlannerPage,
  FatherScriptsPage,
} from './pages/father/FatherExtraTools';
import {
  FatherAnimationsPage,
  FatherArticlesPage,
  FatherLearnPage,
  FatherMicroCoursePage,
} from './pages/father/FatherAcademyPages';
import {
  DoctorLoginPage,
  DoctorRegisterPage,
  DoctorSubmittedPage,
  DoctorUnderReviewPage,
  DoctorWelcomePage,
} from './pages/doctor/DoctorOnboardingPages';
import { DoctorDashboardPage } from './pages/doctor/DoctorDashboardPage';
import { AdminVerificationPage } from './pages/admin/AdminVerificationPage';
import { VideosPage } from './pages/VideosPage';
import { GamesPage } from './pages/GamesPage';
import { LegalAgreementPage } from './pages/LegalAgreementPage';
import { ConsentAcknowledgementPage } from './pages/ConsentAcknowledgementPage';

const RequireRole: React.FC<{ roles: UserRole[]; children: React.ReactNode }> = ({
  roles,
  children,
}) => {
  const { user, loading } = useApp();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center mj-screen-bg text-sm font-semibold text-[#5E2B97]">
        Loading Matri-Jotno...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
};

export const App: React.FC = () => (
  <AppProvider>
    <BrowserRouter>
      <Routes>
        {/* Public Onboarding & Auth */}
        <Route path="/" element={<SplashPage />} />
        <Route path="/choose-account" element={<AccountCategoryPage />} />
        <Route path="/select-role" element={<RoleSelectPage />} />
        <Route path="/welcome/:role" element={<RoleWelcomePage />} />
        <Route path="/register/:role" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/legal" element={<LegalAgreementPage />} />
        <Route path="/privacy-policy" element={<LegalAgreementPage defaultTab="privacy" />} />
        <Route path="/user-policy" element={<LegalAgreementPage defaultTab="terms" />} />
        <Route
          path="/consent"
          element={
            <RequireRole roles={['mother', 'father', 'doctor', 'admin']}>
              <ConsentAcknowledgementPage />
            </RequireRole>
          }
        />

        {/* Mother Mode */}
        <Route path="/mother/screening/intro" element={<RequireRole roles={['mother']}><ScreeningIntroPage /></RequireRole>} />
        <Route path="/mother/screening/questions" element={<RequireRole roles={['mother']}><ScreeningQuestionsPage /></RequireRole>} />
        <Route path="/mother/screening/report" element={<RequireRole roles={['mother']}><ScreeningReportPage /></RequireRole>} />
        <Route path="/mother/home" element={<RequireRole roles={['mother']}><MotherHomePage /></RequireRole>} />
        <Route path="/mother/progress" element={<RequireRole roles={['mother']}><MotherProgressPage /></RequireRole>} />
        <Route path="/mother/videos" element={<RequireRole roles={['mother']}><VideosPage role="mother" /></RequireRole>} />
        <Route path="/mother/games" element={<RequireRole roles={['mother']}><GamesPage role="mother" /></RequireRole>} />
        <Route path="/mother/support" element={<RequireRole roles={['mother']}><MotherSupportPage /></RequireRole>} />
        <Route path="/mother/chat" element={<RequireRole roles={['mother']}><EmotionalCompanionPage roleMode="mother" /></RequireRole>} />
        <Route path="/mother/community" element={<RequireRole roles={['mother']}><CommunityCirclePage circle="mother" /></RequireRole>} />
        <Route path="/mother/relax" element={<RequireRole roles={['mother']}><RelaxHubPage /></RequireRole>} />
        <Route path="/mother/relax/water" element={<RequireRole roles={['mother']}><DrinkWaterPage /></RequireRole>} />
        <Route path="/mother/relax/breathing" element={<RequireRole roles={['mother']}><BreathingTimerPage /></RequireRole>} />
        <Route path="/mother/relax/meditation" element={<RequireRole roles={['mother']}><MeditationComingSoonPage /></RequireRole>} />
        <Route path="/mother/relax/sleep" element={<RequireRole roles={['mother']}><SleepTrackerPage /></RequireRole>} />
        <Route path="/mother/relax/hobbies" element={<RequireRole roles={['mother']}><HobbiesPage /></RequireRole>} />
        <Route path="/mother/relax/nutritionist" element={<RequireRole roles={['mother']}><NutritionistPage /></RequireRole>} />
        <Route path="/mother/baby-log" element={<RequireRole roles={['mother']}><BabyCareLogPage /></RequireRole>} />
        <Route path="/mother/safety-plan" element={<RequireRole roles={['mother']}><SafetyPlanPage /></RequireRole>} />
        <Route path="/mother/profile" element={<RequireRole roles={['mother']}><MotherProfilePage /></RequireRole>} />

        {/* Father Mode */}
        <Route path="/father/dashboard" element={<RequireRole roles={['father']}><FatherDashboardPage /></RequireRole>} />
        <Route path="/father/partner-mood" element={<RequireRole roles={['father']}><PartnerMoodPage /></RequireRole>} />
        <Route path="/father/guidelines" element={<RequireRole roles={['father']}><FatherGuidelinesPage /></RequireRole>} />
        <Route path="/father/checklist" element={<RequireRole roles={['father']}><FatherChecklistPage /></RequireRole>} />
        <Route path="/father/rest-planner" element={<RequireRole roles={['father']}><FatherRestPlannerPage /></RequireRole>} />
        <Route path="/father/scripts" element={<RequireRole roles={['father']}><FatherScriptsPage /></RequireRole>} />
        <Route path="/father/encouragement" element={<RequireRole roles={['father']}><FatherEncouragementPage /></RequireRole>} />
        <Route path="/father/chat" element={<RequireRole roles={['father']}><EmotionalCompanionPage roleMode="father" /></RequireRole>} />
        <Route path="/father/community" element={<RequireRole roles={['father']}><CommunityCirclePage circle="father" /></RequireRole>} />
        <Route path="/father/support" element={<RequireRole roles={['father']}><FatherSupportPage /></RequireRole>} />
        <Route path="/father/consultation" element={<RequireRole roles={['father']}><FatherConsultationPage /></RequireRole>} />
        <Route path="/father/learn" element={<RequireRole roles={['father']}><FatherLearnPage /></RequireRole>} />
        <Route path="/father/learn/articles" element={<RequireRole roles={['father']}><FatherArticlesPage /></RequireRole>} />
        <Route path="/father/learn/course" element={<RequireRole roles={['father']}><FatherMicroCoursePage /></RequireRole>} />
        <Route path="/father/learn/animations" element={<RequireRole roles={['father']}><FatherAnimationsPage /></RequireRole>} />
        <Route path="/father/videos" element={<RequireRole roles={['father']}><VideosPage role="father" /></RequireRole>} />
        <Route path="/father/games" element={<RequireRole roles={['father']}><GamesPage role="father" /></RequireRole>} />
        <Route path="/father/profile" element={<RequireRole roles={['father']}><FatherProfilePage /></RequireRole>} />

        {/* Doctor Portal */}
        <Route path="/doctor/welcome" element={<DoctorWelcomePage />} />
        <Route path="/doctor/register" element={<DoctorRegisterPage />} />
        <Route path="/doctor/login" element={<DoctorLoginPage />} />
        <Route path="/doctor/submitted" element={<RequireRole roles={['doctor']}><DoctorSubmittedPage /></RequireRole>} />
        <Route path="/doctor/under-review" element={<RequireRole roles={['doctor']}><DoctorUnderReviewPage /></RequireRole>} />
        <Route path="/doctor/dashboard" element={<RequireRole roles={['doctor']}><DoctorDashboardPage /></RequireRole>} />

        {/* Admin Verification Desk */}
        <Route path="/admin/verification" element={<RequireRole roles={['admin']}><AdminVerificationPage /></RequireRole>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </AppProvider>
);

export default App;
