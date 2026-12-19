import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Copy,
  Download,
  FileText,
  LogOut,
  Minus,
  Palette,
  Plus,
  Shield,
  Trash2,
  User,
} from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { t } from '../../i18n/translations';
import { MobileShell } from '../../components/MobileShell';
import { ProfileAvatarUploader } from '../../components/ProfileAvatarUploader';
import { AppUpdateCard } from '../../components/AppUpdateChecker';

interface PartnerLink {
  id: string;
  link_code: string;
  status: string;
  father_name?: string | null;
  share_current_mood: number;
  share_weekly_progress: number;
  share_concern_alerts: number;
  share_screening_report: number;
  share_appointments: number;
}

interface DocAuth {
  doctor_id: string;
  doctor_name: string;
  specialization: string;
  allow_screening: number;
  allow_mood_history: number;
  status: string;
}

interface MedicalDoc {
  id: string;
  record_type: string;
  title: string;
  doctor_name: string;
  details: Record<string, string>;
  created_at: string;
}

export const MotherProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, lang, theme, setTheme, logout, refreshMe } = useApp();

  const [openSection, setOpenSection] = useState<'personal' | 'privacy' | 'records' | 'theme' | 'notifs'>('personal');
  const [editing, setEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [form, setForm] = useState({
    fullName: user?.full_name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    bloodType: user?.blood_type || '',
  });

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.full_name || '',
        phone: user.phone || '',
        address: user.address || '',
        bloodType: user.blood_type || '',
      });
    }
  }, [user]);
  const [partnerLink, setPartnerLink] = useState<PartnerLink | null>(null);
  const [docAuths, setDocAuths] = useState<DocAuth[]>([]);
  const [records, setRecords] = useState<MedicalDoc[]>([]);
  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; body: string; created_at: string }>>([]);
  const [copied, setCopied] = useState(false);
  const [consentInfo, setConsentInfo] = useState<{ policy_version: string; accepted_at: string } | null>(null);
  const [showDeleteBox, setShowDeleteBox] = useState(false);
  const [deletePass, setDeletePass] = useState('');
  const [deleteErr, setDeleteErr] = useState('');

  useEffect(() => {
    apiFetch<{ consent: { policy_version: string; accepted_at: string } }>('/api/auth/consent-record')
      .then((d) => setConsentInfo(d.consent))
      .catch(() => {});
  }, []);

  const exportMyData = async () => {
    const payload = await apiFetch('/api/auth/export-data');
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `matri-jotno-data-${user?.username || 'export'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAccount = async () => {
    setDeleteErr('');
    try {
      await apiFetch('/api/auth/account', {
        method: 'DELETE',
        body: JSON.stringify({ password: deletePass }),
      });
      logout();
      navigate('/');
    } catch (e) {
      setDeleteErr(e instanceof Error ? e.message : 'Could not delete account.');
    }
  };

  const loadConsentAndRecords = () => {
    apiFetch<{ partnerLink: PartnerLink; doctorAuthorizations: DocAuth[] }>('/api/mother/consent')
      .then((d) => {
        setPartnerLink(d.partnerLink);
        setDocAuths(d.doctorAuthorizations || []);
      })
      .catch(() => {});

    apiFetch<{ records: MedicalDoc[] }>('/api/mother/medical-records')
      .then((d) => setRecords(d.records || []))
      .catch(() => {});

    apiFetch<{ notifications: typeof notifications }>('/api/mother/notifications')
      .then((d) => setNotifications(d.notifications || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadConsentAndRecords();
  }, []);

  const saveProfile = async () => {
    setSavingProfile(true);
    setProfileFeedback(null);
    try {
      await apiFetch('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify(form),
      });
      await refreshMe();
      setEditing(false);
      setProfileFeedback({
        type: 'ok',
        text: t(lang, 'Profile updated ♥', 'প্রোফাইল আপডেট হয়েছে ♥'),
      });
      setTimeout(() => setProfileFeedback(null), 2500);
    } catch (err) {
      setProfileFeedback({
        type: 'err',
        text: err instanceof ApiError ? err.message : t(lang, 'Could not update profile.', 'প্রোফাইল আপডেট করা যায়নি।'),
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const toggleConsent = async (field: string, value: boolean) => {
    const res = await apiFetch<{ partnerLink: PartnerLink }>('/api/mother/consent/partner', {
      method: 'PATCH',
      body: JSON.stringify({ [field]: value }),
    });
    setPartnerLink(res.partnerLink);
  };

  const revokePartner = async () => {
    const res = await apiFetch<{ partnerLink: PartnerLink }>('/api/mother/consent/partner', {
      method: 'PATCH',
      body: JSON.stringify({ revokePartner: true }),
    });
    setPartnerLink(res.partnerLink);
  };

  const toggleDoctorRevoke = async (doctorId: string, currentlyActive: boolean) => {
    await apiFetch(`/api/mother/consent/doctor/${doctorId}`, {
      method: 'PATCH',
      body: JSON.stringify(
        currentlyActive
          ? { revoke: true }
          : { allowScreening: true, allowMoodHistory: true }
      ),
    });
    loadConsentAndRecords();
  };

  const copyCode = () => {
    if (!partnerLink?.link_code) return;
    navigator.clipboard?.writeText(partnerLink.link_code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <MobileShell showBack bottomNav="mother" activeTab="profile" title="Matri-Jotno">
      <div className="px-4 sm:px-6 pt-6 pb-8 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-4">
        {/* Avatar Header with Photo Upload */}
        <div className="flex flex-col items-center text-center">
          <ProfileAvatarUploader />
          <h1 className="font-display text-2xl font-bold text-[#240E47] mt-3">
            {user?.full_name}
          </h1>
          <p className="text-xs text-gray-500">@{user?.username}</p>
          <button
            type="button"
            onClick={() => {
              setOpenSection('personal');
              setEditing((v) => !v);
            }}
            className="mt-3 px-5 py-2 rounded-full bg-white border border-purple-200 text-xs font-bold text-[#3E1C71] shadow-sm hover:bg-purple-50"
          >
            {editing ? t(lang, 'Cancel Edit', 'বাতিল করুন') : t(lang, 'Edit Profile', 'প্রোফাইল সম্পাদনা')}
          </button>
          {profileFeedback && (
            <p
              className={`mt-2 text-xs font-semibold ${
                profileFeedback.type === 'ok' ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {profileFeedback.text}
            </p>
          )}
        </div>

        {/* 1. Personal Information Accordion */}
        <div className="mj-card rounded-3xl overflow-hidden">
          <button
            type="button"
            onClick={() => setOpenSection(openSection === 'personal' ? 'privacy' : 'personal')}
            className="w-full p-4 flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#240E47]">
                  {t(lang, 'Personal Information', 'ব্যক্তিগত তথ্য')}
                </p>
                <p className="text-[11px] text-gray-500">Your account details</p>
              </div>
            </div>
            {openSection === 'personal' ? <Minus className="w-4 h-4 text-[#5E2B97]" /> : <Plus className="w-4 h-4 text-[#5E2B97]" />}
          </button>

          {openSection === 'personal' && (
            <div className="px-4 pb-4 space-y-2.5 border-t border-purple-100 pt-3 text-xs">
              {editing ? (
                <div className="space-y-2.5">
                  <input
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Full Name"
                    className="w-full px-3 py-2 rounded-xl border border-purple-200"
                  />
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Phone"
                    className="w-full px-3 py-2 rounded-xl border border-purple-200"
                  />
                  <input
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Address"
                    className="w-full px-3 py-2 rounded-xl border border-purple-200"
                  />
                  <input
                    value={form.bloodType}
                    onChange={(e) => setForm({ ...form, bloodType: e.target.value })}
                    placeholder="Blood Type"
                    className="w-full px-3 py-2 rounded-xl border border-purple-200"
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
                <>
                  {[
                    ['Full name', user?.full_name],
                    ['Date of birth', user?.dob || 'Not provided'],
                    ['Age', user?.age ? String(user.age) : 'Not provided'],
                    ['Account type', 'Mother'],
                    ['Phone number', user?.phone || 'Not provided'],
                    ['Blood type', user?.blood_type || 'Not provided'],
                    ['Email', user?.email],
                    ['Address', user?.address || 'Not provided'],
                  ].map(([k, v]) => (
                    <div key={String(k)} className="flex justify-between py-1.5 border-b border-purple-50 last:border-0">
                      <span className="text-gray-500">{k}</span>
                      <span className="font-semibold text-[#240E47] text-right">{v}</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

          </div>

          <div className="lg:col-span-7 space-y-4">
        {/* 2. Account Preferences: Mother-Controlled Consent & Partner Sharing (PDF §5.4 & §8.3) */}
        <div className="mj-card rounded-3xl overflow-hidden">
          <button
            type="button"
            onClick={() => setOpenSection(openSection === 'privacy' ? 'personal' : 'privacy')}
            className="w-full p-4 flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#240E47]">
                  {t(lang, 'Account Preferences & Consent', 'গোপনীয়তা ও শেয়ারিং নিয়ন্ত্রণ')}
                </p>
                <p className="text-[11px] text-gray-500">Mother-controlled partner & doctor access</p>
              </div>
            </div>
            {openSection === 'privacy' ? <Minus className="w-4 h-4 text-[#5E2B97]" /> : <Plus className="w-4 h-4 text-[#5E2B97]" />}
          </button>

          {openSection === 'privacy' && partnerLink && (
            <div className="px-4 pb-4 space-y-4 border-t border-purple-100 pt-3">
              <div className="p-3 rounded-2xl bg-purple-50 border border-purple-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#3E1C71]">Partner Link Code</span>
                  <button
                    type="button"
                    onClick={copyCode}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-purple-200 text-xs font-bold text-[#5E2B97]"
                  >
                    <Copy className="w-3 h-3" />
                    {copied ? 'Copied!' : partnerLink.link_code}
                  </button>
                </div>
                <p className="text-[11px] text-gray-600">
                  {partnerLink.status === 'linked'
                    ? `Linked with ${partnerLink.father_name}. He sees ONLY what you toggle on below—never your chatbot, journals, or screening answers.`
                    : 'Share this code only if you want your partner to connect in Father Mode.'}
                </p>
              </div>

              <div className="space-y-2.5 text-xs">
                {[
                  ['shareCurrentMood', 'Share current mood summary', Boolean(partnerLink.share_current_mood)],
                  ['shareWeeklyProgress', 'Share weekly positive progress updates', Boolean(partnerLink.share_weekly_progress)],
                  ['shareConcernAlerts', 'Send gentle concern alerts if mood declines', Boolean(partnerLink.share_concern_alerts)],
                  ['shareScreeningReport', 'Share general screening category', Boolean(partnerLink.share_screening_report)],
                  ['shareAppointments', 'Share appointment reminders', Boolean(partnerLink.share_appointments)],
                ].map(([key, label, val]) => (
                  <label key={String(key)} className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                    <span className="text-gray-700">{String(label)}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(val)}
                      onChange={(e) => toggleConsent(String(key), e.target.checked)}
                      className="w-4 h-4 accent-[#5E2B97]"
                    />
                  </label>
                ))}
              </div>

              {partnerLink.status === 'linked' && (
                <button
                  type="button"
                  onClick={revokePartner}
                  className="w-full py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold"
                >
                  Revoke Partner Sharing Access
                </button>
              )}

              {/* Doctor record access revocation */}
              {docAuths.length > 0 && (
                <div className="pt-2 border-t border-purple-100 space-y-2">
                  <p className="text-xs font-bold text-[#3E1C71]">Authorized Doctors</p>
                  {docAuths.map((da) => (
                    <div key={da.doctor_id} className="flex items-center justify-between p-2.5 rounded-xl bg-purple-50/70 text-xs">
                      <div>
                        <p className="font-bold text-[#240E47]">{da.doctor_name}</p>
                        <p className="text-[10px] text-gray-500">Status: {da.status}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleDoctorRevoke(da.doctor_id, da.status === 'active')}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                          da.status === 'active'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-purple-200 text-[#3E1C71]'
                        }`}
                      >
                        {da.status === 'active' ? 'Revoke' : 'Re-authorize'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. My Medical Records (Doctor Prescriptions & Diagnoses — PDF §6.5) */}
        <div className="mj-card rounded-3xl overflow-hidden">
          <button
            type="button"
            onClick={() => setOpenSection(openSection === 'records' ? 'personal' : 'records')}
            className="w-full p-4 flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#240E47]">
                  {t(lang, 'My Medical Documents', 'আমার চিকিৎসা নথিপত্র')}
                </p>
                <p className="text-[11px] text-gray-500">Prescriptions, diagnoses & consultation notes</p>
              </div>
            </div>
            {openSection === 'records' ? <Minus className="w-4 h-4 text-[#5E2B97]" /> : <Plus className="w-4 h-4 text-[#5E2B97]" />}
          </button>

          {openSection === 'records' && (
            <div className="px-4 pb-4 space-y-2.5 border-t border-purple-100 pt-3">
              {records.length === 0 ? (
                <p className="text-xs text-gray-500">No medical documents recorded yet.</p>
              ) : (
                records.map((r) => (
                  <div key={r.id} className="p-3 rounded-2xl bg-purple-50/70 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#240E47]">{r.title}</span>
                      <span className="px-2 py-0.5 rounded-full bg-purple-200/70 text-[10px] font-bold uppercase text-[#3E1C71]">
                        {r.record_type.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5E2B97] font-medium">{r.doctor_name}</p>
                    {Object.entries(r.details || {}).map(([dk, dv]) => (
                      <p key={dk} className="text-gray-600">
                        <span className="font-semibold capitalize">{dk}:</span> {String(dv)}
                      </p>
                    ))}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* 4. Notifications */}
        <div className="mj-card rounded-3xl overflow-hidden">
          <button
            type="button"
            onClick={() => setOpenSection(openSection === 'notifs' ? 'personal' : 'notifs')}
            className="w-full p-4 flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#240E47]">Notifications ({notifications.length})</p>
                <p className="text-[11px] text-gray-500">Privacy-safe care alerts</p>
              </div>
            </div>
            {openSection === 'notifs' ? <Minus className="w-4 h-4 text-[#5E2B97]" /> : <Plus className="w-4 h-4 text-[#5E2B97]" />}
          </button>
          {openSection === 'notifs' && (
            <div className="px-4 pb-4 space-y-2 border-t border-purple-100 pt-3">
              {notifications.map((n) => (
                <div key={n.id} className="p-3 rounded-2xl bg-purple-50/70 text-xs">
                  <p className="font-bold text-[#240E47]">{n.title}</p>
                  <p className="text-gray-600 mt-0.5">{n.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 4.5 Appearance (Light / Dark Mode) */}
        <div className="mj-card rounded-3xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#240E47]">
                {t(lang, 'Appearance Theme', 'থিম মোড (লাইট / ডার্ক)')}
              </p>
              <p className="text-[11px] text-gray-500">
                {t(lang, 'Soft pastel day or cozy midnight lavender night', 'দিনের হালকা ল্যাভেন্ডার বা রাতের আরামদায়ক ডার্ক মোড')}
              </p>
            </div>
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

        {/* 5. Legal Privacy, Data Portability & Account Deletion (PDF §8.2) */}
        <div className="mj-card rounded-3xl p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#240E47]">Data Rights & Legal Transparency</p>
              <p className="text-[11px] text-gray-500">
                Policy {consentInfo?.policy_version || '2026.1-MJ'} accepted · Non-diagnostic support platform
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/legal')}
            className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-purple-50 border border-purple-200 text-xs font-bold text-[#5E2B97] flex items-center justify-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5" />
            {t(lang, 'Read User Agreement & Strict Privacy Policy', 'ব্যবহারকারী চুক্তি ও কঠোর গোপনীয়তা নীতিমালা পড়ুন')}
          </button>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={exportMyData}
              className="py-2.5 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-xs font-bold text-[#3E1C71] flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Download My Data (JSON)
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteBox((v) => !v)}
              className="py-2.5 px-3 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 flex items-center justify-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete My Account
            </button>
          </div>
          {showDeleteBox && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 space-y-2 text-xs">
              <p className="font-bold text-rose-800">
                Permanently delete your account & all private wellness records?
              </p>
              <input
                type="password"
                value={deletePass}
                onChange={(e) => setDeletePass(e.target.value)}
                placeholder="Confirm with your password"
                className="w-full px-3 py-2 rounded-xl border border-rose-200 bg-white text-xs"
              />
              {deleteErr && <p className="text-rose-700 font-semibold">{deleteErr}</p>}
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="w-full py-2 rounded-xl bg-rose-600 text-white font-bold"
              >
                Confirm Permanent Deletion
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="w-full py-3.5 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-sm flex items-center justify-center gap-2 transition"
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
