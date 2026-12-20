import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  FilePlus2,
  FolderHeart,
  LayoutDashboard,
  LogOut,
  Printer,
  Send,
  Settings,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { LotusLogo } from '../../components/Artwork';
import { LanguageToggle, ThemeToggle } from '../../components/MobileShell';
import { ProfileAvatarUploader } from '../../components/ProfileAvatarUploader';
import { AppUpdateCard } from '../../components/AppUpdateChecker';
import { ALL_SCREENING_QUESTIONS, PHQ9_OPTIONS, PHQ9_QUESTIONS } from '../../data/screeningQuiz';

interface DashboardData {
  stats: {
    assignedPatients: number;
    confirmedAppointments: number;
    completedConsultations: number;
    totalRecords: number;
  };
  upcomingAppointments: Array<{
    id: string;
    mother_id: string;
    patient_name: string;
    patient_phone: string;
    scheduled_date: string;
    scheduled_time: string;
    mode: string;
    notes?: string;
    fee_bdt: number;
    payment_status: string;
    status: string;
  }>;
  notifications: Array<{ id: string; title: string; body: string; created_at: string }>;
}

interface PatientSummary {
  mother_id: string;
  full_name: string;
  age?: number;
  blood_type?: string;
  phone?: string;
  appointment_count: number;
  record_count: number;
}

interface PatientFolder {
  patient: {
    id: string;
    full_name: string;
    age?: number;
    dob?: string;
    phone?: string;
    email?: string;
    blood_type?: string;
    address?: string;
  };
  permissions: { allowScreening: boolean; allowMoodHistory: boolean };
  screening?: {
    internal_score: number;
    phq9Score?: number;
    severity?: string;
    category: string;
    self_harm_flag: number;
    selfHarmFlag?: boolean;
    bipolarFlag?: boolean;
    unsafeFlag?: boolean;
    functionalDifficulty?: string | null;
    phq9Answers?: number[];
    sections?: Record<string, unknown>;
    completed_at: string;
  } | null;
  moodHistory: Array<{ id: string; mood: string; log_date: string }>;
  appointments: Array<{
    id: string;
    scheduled_date: string;
    scheduled_time: string;
    mode: string;
    status: string;
    notes?: string;
  }>;
  records: Array<{
    id: string;
    record_type: string;
    title: string;
    details: Record<string, string>;
    created_at: string;
  }>;
}

interface DoctorSettings {
  feeBdt: number;
  consultationMode: string;
  workplace: string;
  bio: string;
  availableDays: string[];
  timeSlots: string[];
  acceptingNewPatients: boolean;
}

const WEEK_DAYS = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const DEFAULT_SLOTS = ['09:00 AM', '10:00 AM', '11:00 AM', '03:00 PM', '05:30 PM', '08:00 PM'];

export const DoctorDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, doctorProfile, logout } = useApp();
  const [tab, setTab] = useState<'overview' | 'patients' | 'appointments' | 'followups' | 'settings' | 'notifications'>('overview');
  const [dash, setDash] = useState<DashboardData | null>(null);
  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<PatientFolder | null>(null);
  const [followUps, setFollowUps] = useState<
    Array<{ id: string; mother_id: string; patient_name: string; record_type: string; title: string; details: Record<string, string>; created_at: string }>
  >([]);
  const [settings, setSettings] = useState<DoctorSettings>({
    feeBdt: 1200,
    consultationMode: 'Online / In-person',
    workplace: '',
    bio: '',
    availableDays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
    timeSlots: ['10:00 AM', '11:00 AM', '03:00 PM', '05:30 PM'],
    acceptingNewPatients: true,
  });
  const [recordForm, setRecordForm] = useState({
    recordType: 'prescription',
    title: '',
    medicationOrSummary: '',
    dosageOrPlan: '',
    followUpDate: '',
  });
  const [toast, setToast] = useState('');

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadAll = () => {
    apiFetch<DashboardData>('/api/doctor/dashboard')
      .then(setDash)
      .catch(() => navigate('/doctor/under-review'));
    apiFetch<{ patients: PatientSummary[] }>('/api/doctor/patients')
      .then((d) => setPatients(d.patients || []))
      .catch(() => {});
    apiFetch<{ items: typeof followUps }>('/api/doctor/follow-ups')
      .then((d) => setFollowUps(d.items || []))
      .catch(() => {});
    apiFetch<{ settings: DoctorSettings }>('/api/doctor/settings')
      .then((d) => d.settings && setSettings(d.settings))
      .catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openFolder = async (motherId: string) => {
    const folder = await apiFetch<PatientFolder>(`/api/doctor/patients/${motherId}/folder`);
    setSelectedFolder(folder);
    setTab('patients');
  };

  const applyTemplate = (kind: 'followup' | 'sleep' | 'referral') => {
    if (kind === 'followup') {
      setRecordForm({
        recordType: 'follow_up',
        title: 'Postpartum 2-Week Review Plan',
        medicationOrSummary: 'Assess mood stability, sleep continuity, appetite, and family support progress.',
        dosageOrPlan: 'Encourage gentle hydration, protected 4-hour rest window, and open partner dialogue.',
        followUpDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      });
    } else if (kind === 'sleep') {
      setRecordForm({
        recordType: 'consultation_note',
        title: 'Postpartum Sleep & Stress Guidance',
        medicationOrSummary: 'Discussed sleep fragmentation and emotional fatigue after childbirth.',
        dosageOrPlan: 'Partner-assisted night shift schedule; reassess symptoms at next review.',
        followUpDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      });
    } else {
      setRecordForm({
        recordType: 'feedback',
        title: 'Clinical Observation & Specialist Referral Note',
        medicationOrSummary: 'Recommended coordinated follow-up with OB/GYN and clinical psychology.',
        dosageOrPlan: 'Urgent safety contacts reviewed with patient.',
        followUpDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      });
    }
  };

  const addRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFolder || !recordForm.title.trim()) return;
    await apiFetch(`/api/doctor/patients/${selectedFolder.patient.id}/records`, {
      method: 'POST',
      body: JSON.stringify({
        recordType: recordForm.recordType,
        title: recordForm.title,
        details: {
          clinicalDetails: recordForm.medicationOrSummary,
          instructions: recordForm.dosageOrPlan,
          followUpDate: recordForm.followUpDate || 'As advised',
        },
      }),
    });
    setRecordForm({
      recordType: 'prescription',
      title: '',
      medicationOrSummary: '',
      dosageOrPlan: '',
      followUpDate: '',
    });
    flash('Clinical document saved & made visible to the mother.');
    openFolder(selectedFolder.patient.id);
    loadAll();
  };

  const sendFollowUpReminder = async (motherId: string, suggestedDate?: string) => {
    await apiFetch(`/api/doctor/patients/${motherId}/follow-up-reminder`, {
      method: 'POST',
      body: JSON.stringify({ suggestedDate }),
    });
    flash('Privacy-safe follow-up reminder sent to patient.');
  };

  const printRecord = (record: PatientFolder['records'][number]) => {
    if (!selectedFolder) return;
    const win = window.open('', '_blank', 'width=760,height=680');
    if (!win) return;
    const detailsHtml = Object.entries(record.details || {})
      .map(([k, v]) => `<p><strong>${k}:</strong> ${String(v)}</p>`)
      .join('');
    win.document.write(`
      <html><head><title>Matri-Jotno Clinical Document</title>
      <style>body{font-family:Georgia,serif;padding:36px;color:#240E47;line-height:1.6}
      .hdr{border-bottom:2px solid #5E2B97;padding-bottom:12px;margin-bottom:20px}
      .box{background:#F7F1FE;padding:18px;border-radius:12px;margin:16px 0}
      .ftr{margin-top:32px;font-size:11px;color:#666;border-top:1px solid #ddd;padding-top:10px}</style></head>
      <body>
        <div class="hdr">
          <h2 style="margin:0;color:#3E1C71">Matri-Jotno (মাতৃ যত্ন) — Verified Clinical Document</h2>
          <p style="margin:4px 0 0">${user?.full_name} · ${doctorProfile?.qualifications || ''} · Reg: ${doctorProfile?.registration_number || ''}</p>
        </div>
        <p><strong>Patient:</strong> ${selectedFolder.patient.full_name} &nbsp;|&nbsp; <strong>Blood Type:</strong> ${selectedFolder.patient.blood_type || '—'} &nbsp;|&nbsp; <strong>Date:</strong> ${record.created_at}</p>
        <div class="box">
          <h3 style="margin-top:0">${record.title} (${record.record_type.replace('_', ' ').toUpperCase()})</h3>
          ${detailsHtml}
        </div>
        <div class="ftr">Issued exclusively by a verified healthcare professional via Matri-Jotno. Confidential medical document. In an emergency, contact 999 or the nearest hospital.</div>
        <script>window.print()</script>
      </body></html>
    `);
    win.document.close();
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/doctor/settings', {
      method: 'PATCH',
      body: JSON.stringify(settings),
    });
    flash('Consultation schedule & availability updated.');
  };

  const updateAppointmentStatus = async (aptId: string, status: 'completed' | 'cancelled') => {
    await apiFetch(`/api/doctor/appointments/${aptId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    loadAll();
  };

  return (
    <div className="min-h-screen mj-screen-bg">
      {/* Top Clinical Bar */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-purple-100 px-4 sm:px-8 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <LotusLogo size={32} />
            <div>
              <p className="font-bold text-sm text-[#240E47] leading-none">Matri-Jotno Doctor Portal</p>
              <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified · {user?.full_name} ({doctorProfile?.qualifications || doctorProfile?.specialization})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <LanguageToggle />
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 text-xs font-bold flex items-center gap-1.5 hover:bg-rose-100"
            >
              <LogOut className="w-3.5 h-3.5" /> Log Out
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-4">
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
            ✓ {toast}
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation (PDF §6.3 sections) */}
        <aside className="lg:col-span-1 space-y-2">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'patients', label: 'My Patients & Folders', icon: FolderHeart },
            { id: 'appointments', label: 'Paid Appointments', icon: CalendarCheck },
            { id: 'followups', label: 'Follow-Ups & Feedback', icon: Clock },
            { id: 'settings', label: 'Schedule & Fee Settings', icon: Settings },
            { id: 'notifications', label: 'Notifications', icon: Bell },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`w-full px-4 py-3 rounded-2xl flex items-center gap-3 text-sm font-bold transition ${
                  tab === item.id
                    ? 'bg-[#5E2B97] text-white shadow-mj'
                    : 'mj-card text-[#3E1C71] hover:bg-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}

          <div className="mj-card-soft rounded-2xl p-4 text-[11px] text-gray-600 space-y-1.5 mt-4">
            <p className="font-bold text-[#3E1C71] flex items-center gap-1.5">
              <Stethoscope className="w-3.5 h-3.5" /> Clinical Governance & Audit
            </p>
            <p>
              All patient folder views and record updates are logged for accountability. Chatbot conversations remain strictly private to the mother.
            </p>
          </div>
        </aside>

        {/* Main Panel */}
        <main className="lg:col-span-3 space-y-5">
          {tab === 'overview' && dash && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {[
                  { label: 'Assigned Patients', value: dash.stats.assignedPatients, icon: Users },
                  { label: 'Confirmed Paid', value: dash.stats.confirmedAppointments, icon: CalendarCheck },
                  { label: 'Completed', value: dash.stats.completedConsultations, icon: CheckCircle2 },
                  { label: 'Clinical Records', value: dash.stats.totalRecords, icon: ClipboardList },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.label} className="mj-card rounded-3xl p-4">
                      <Icon className="w-5 h-5 text-[#5E2B97]" />
                      <p className="text-2xl font-extrabold text-[#240E47] mt-2">{stat.value}</p>
                      <p className="text-xs text-gray-500">{stat.label}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mj-card rounded-3xl p-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#240E47]">
                  Confirmed Paid Consultations
                </h2>
                {dash.upcomingAppointments.length === 0 ? (
                  <p className="text-xs text-gray-500">No confirmed paid appointments yet.</p>
                ) : (
                  dash.upcomingAppointments.map((apt) => (
                    <div
                      key={apt.id}
                      className="p-4 rounded-2xl bg-purple-50/70 border border-purple-100 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-sm text-[#240E47]">{apt.patient_name}</p>
                        <p className="text-xs text-gray-600">
                          {apt.scheduled_date} at {apt.scheduled_time} · {apt.mode} · ৳{apt.fee_bdt} ({apt.payment_status})
                        </p>
                        {apt.notes && <p className="text-xs text-gray-500 mt-1">Note: {apt.notes}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => openFolder(apt.mother_id)}
                        className="px-3.5 py-2 rounded-xl bg-[#5E2B97] text-white text-xs font-bold"
                      >
                        Open Folder
                      </button>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {tab === 'patients' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-1 mj-card rounded-3xl p-4 space-y-2.5">
                <h2 className="font-sans text-sm font-bold text-[#240E47]">
                  My Authorized Patients ({patients.length})
                </h2>
                {patients.length === 0 ? (
                  <p className="text-xs text-gray-500">No patients assigned yet.</p>
                ) : (
                  patients.map((p) => (
                    <button
                      key={p.mother_id}
                      type="button"
                      onClick={() => openFolder(p.mother_id)}
                      className={`w-full p-3 rounded-2xl border text-left transition ${
                        selectedFolder?.patient.id === p.mother_id
                          ? 'bg-[#EDE2FA] border-[#5E2B97]'
                          : 'bg-white border-purple-100 hover:bg-purple-50'
                      }`}
                    >
                      <p className="text-sm font-bold text-[#240E47]">{p.full_name}</p>
                      <p className="text-[11px] text-gray-500">
                        Age: {p.age || '—'} · Blood: {p.blood_type || '—'}
                      </p>
                      <p className="text-[10px] text-[#5E2B97] font-semibold mt-1">
                        {p.appointment_count} visits · {p.record_count} records
                      </p>
                    </button>
                  ))
                )}
              </div>

              <div className="md:col-span-2 space-y-4">
                {!selectedFolder ? (
                  <div className="mj-card rounded-3xl p-10 text-center text-sm text-gray-500">
                    Select an authorized patient to open her isolated clinical folder.
                  </div>
                ) : (
                  <>
                    <div className="mj-card rounded-3xl p-5 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#784BA8]">
                            ISOLATED PATIENT FOLDER
                          </span>
                          <h3 className="font-display text-2xl font-bold text-[#240E47]">
                            {selectedFolder.patient.full_name}
                          </h3>
                          <p className="text-xs text-gray-600">
                            Phone: {selectedFolder.patient.phone} · Blood Type: {selectedFolder.patient.blood_type} · Address: {selectedFolder.patient.address}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => sendFollowUpReminder(selectedFolder.patient.id)}
                          className="px-3.5 py-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-[#3E1C71] text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" /> Send Follow-Up Reminder
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        <div className="p-4 rounded-2xl bg-purple-50/80 border border-purple-100 text-xs sm:col-span-2 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-bold text-[#3E1C71]">
                              Authorized Maternal Mental Health Screening Record (PHQ-9 + Sections B–G)
                            </p>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                selectedFolder.screening
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              Status: {selectedFolder.screening ? 'Completed' : 'Not Completed / Not Shared'}
                            </span>
                          </div>

                          {selectedFolder.screening ? (
                            <div className="space-y-2.5 text-gray-700">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2.5 py-1 rounded-full bg-white border border-purple-200 font-bold text-[#240E47]">
                                  PHQ-9 Total Score: {selectedFolder.screening.phq9Score ?? selectedFolder.screening.internal_score} / 27
                                </span>
                                {selectedFolder.screening.severity && (
                                  <span className="px-2.5 py-1 rounded-full bg-purple-100 text-[#4A2574] font-bold capitalize">
                                    Severity: {selectedFolder.screening.severity.replace('_', ' ')}
                                  </span>
                                )}
                                {selectedFolder.screening.functionalDifficulty && (
                                  <span className="px-2.5 py-1 rounded-full bg-white border border-purple-200 text-gray-700 font-semibold">
                                    Q10 Functional Difficulty: {selectedFolder.screening.functionalDifficulty}
                                  </span>
                                )}
                                {selectedFolder.screening.completed_at && (
                                  <span className="px-2.5 py-1 rounded-full bg-white border border-purple-100 text-gray-600">
                                    Completed: {new Date(selectedFolder.screening.completed_at).toLocaleDateString()}
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap gap-1.5">
                                {(selectedFolder.screening.self_harm_flag === 1 || selectedFolder.screening.selfHarmFlag) && (
                                  <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-200 font-bold">
                                    ⚠ Q9 Safety Flag: Thoughts of self-harm / being better off dead reported
                                  </span>
                                )}
                                {selectedFolder.screening.bipolarFlag && (
                                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200 font-bold">
                                    ⚠ Q15 Further-Assessment Flag: Elevated/irritable mood or reduced sleep reported
                                  </span>
                                )}
                                {selectedFolder.screening.unsafeFlag && (
                                  <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-200 font-bold">
                                    ⚠ Q25 Safety Flag: Domestic violence or feeling unsafe reported
                                  </span>
                                )}
                              </div>

                              {/* Individual PHQ-9 (Q1–Q9) Answers */}
                              {Array.isArray(selectedFolder.screening.phq9Answers) &&
                                selectedFolder.screening.phq9Answers.length === 9 && (
                                  <details className="rounded-xl bg-white/90 border border-purple-100 p-3">
                                    <summary className="cursor-pointer font-bold text-[#5E2B97] text-[11px]">
                                      View Individual Section A (PHQ-9 · Q1–Q9) Responses
                                    </summary>
                                    <div className="mt-2 space-y-1.5 text-[11px]">
                                      {PHQ9_QUESTIONS.map((q, idx) => {
                                        const val = selectedFolder.screening!.phq9Answers![idx];
                                        const opt = PHQ9_OPTIONS.find((o) => o.value === val);
                                        return (
                                          <div
                                            key={q.id}
                                            className={`p-2 rounded-lg border flex items-start justify-between gap-2 ${
                                              q.isSafetyQuestion && val > 0
                                                ? 'bg-rose-50 border-rose-200 text-rose-900'
                                                : 'bg-purple-50/40 border-purple-100/80'
                                            }`}
                                          >
                                            <span>
                                              <strong>{q.num}.</strong> {q.en}
                                            </span>
                                            <span className="font-bold text-[#4A2574] shrink-0">
                                              {opt ? opt.labelEn : String(val)}
                                            </span>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </details>
                                )}

                              {/* Full Sections C–G (Q11–Q30) Answers organized by clinical domain */}
                              {selectedFolder.screening.sections &&
                                Object.keys(selectedFolder.screening.sections).length > 0 && (
                                  <details className="rounded-xl bg-white/90 border border-purple-100 p-3">
                                    <summary className="cursor-pointer font-bold text-[#5E2B97] text-[11px]">
                                      View Full Sections C–G Clinical Intake Responses (Q11–Q30)
                                    </summary>
                                    <div className="mt-2 space-y-2.5 text-[11px]">
                                      {(
                                        [
                                          ['C', 'Section C: Previous Mental Health History (Q11–Q15)'],
                                          ['D', 'Section D: Substance-Use History (Q16–Q20)'],
                                          ['E', 'Section E: Medication & Medical History (Q21–Q24)'],
                                          ['F', 'Section F: Environmental & Psychosocial Circumstances (Q25–Q27)'],
                                          ['G', 'Section G: Postpartum Information (Q28–Q30)'],
                                        ] as const
                                      ).map(([secId, secTitle]) => {
                                        const secObj = selectedFolder.screening!.sections!;
                                        const secQs = ALL_SCREENING_QUESTIONS.filter((q) => q.section === secId);
                                        return (
                                          <div key={secId} className="space-y-1">
                                            <p className="font-bold text-[#3E1C71]">{secTitle}</p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                              {secQs.map((q) => {
                                                const raw = secObj[q.id];
                                                if (
                                                  raw === null ||
                                                  raw === undefined ||
                                                  raw === '' ||
                                                  (Array.isArray(raw) && raw.length === 0)
                                                ) {
                                                  return null;
                                                }
                                                let display = Array.isArray(raw) ? raw.join(', ') : String(raw);
                                                if (q.id === 'q21' && secObj.q21Details && typeof secObj.q21Details === 'object') {
                                                  const d = secObj.q21Details as Record<string, string>;
                                                  const extra = [
                                                    d.name && `Name: ${d.name}`,
                                                    d.dosage && `Dosage: ${d.dosage}`,
                                                    d.reason && `Reason: ${d.reason}`,
                                                    d.startedWhen && `Started: ${d.startedWhen}`,
                                                  ].filter(Boolean);
                                                  if (extra.length) display += ` (${extra.join(' · ')})`;
                                                }
                                                if (q.id === 'q24' && secObj.q24Specify) {
                                                  display += ` — ${String(secObj.q24Specify)}`;
                                                }
                                                if (q.id === 'q27' && secObj.q27Details) {
                                                  display += ` — "${String(secObj.q27Details)}"`;
                                                }
                                                return (
                                                  <div
                                                    key={q.id}
                                                    className="p-2 rounded-lg bg-purple-50/50 border border-purple-100/80"
                                                  >
                                                    <p className="font-bold text-[#4A2574]">
                                                      {q.num}. {q.en}
                                                    </p>
                                                    <p className="text-gray-800 mt-0.5">{display}</p>
                                                  </div>
                                                );
                                              })}
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </details>
                                )}

                              <p className="text-[10px] italic text-gray-500">
                                Clinical Note: Screening results are preliminary symptom indicators only and must be interpreted by a qualified healthcare professional before assigning any diagnosis or treatment.
                              </p>
                            </div>
                          ) : (
                            <p className="text-gray-500">Not shared or not completed.</p>
                          )}
                        </div>

                        <div className="p-3.5 rounded-2xl bg-purple-50/80 border border-purple-100 text-xs sm:col-span-2">
                          <p className="font-bold text-[#3E1C71]">Authorized Recent Mood Trend</p>
                          {selectedFolder.moodHistory.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5 mt-1.5">
                              {selectedFolder.moodHistory.slice(0, 6).map((m) => (
                                <span
                                  key={m.id}
                                  className="px-2 py-0.5 rounded-full bg-white border border-purple-200 text-[10px] font-semibold capitalize"
                                >
                                  {m.log_date.slice(5)}: {m.mood}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-gray-500 mt-1">Mood history not authorized.</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Add Clinical Record + Quick Clinical Templates */}
                    <form onSubmit={addRecord} className="mj-card rounded-3xl p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-bold text-[#240E47] flex items-center gap-2">
                          <FilePlus2 className="w-4 h-4 text-[#5E2B97]" />
                          Add Clinical Record (Doctor-Only)
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          <button type="button" onClick={() => applyTemplate('followup')} className="px-2.5 py-1 rounded-full bg-purple-50 border border-purple-200 text-[10px] font-bold text-[#3E1C71]">
                            + Follow-Up Template
                          </button>
                          <button type="button" onClick={() => applyTemplate('sleep')} className="px-2.5 py-1 rounded-full bg-purple-50 border border-purple-200 text-[10px] font-bold text-[#3E1C71]">
                            + Sleep Note
                          </button>
                          <button type="button" onClick={() => applyTemplate('referral')} className="px-2.5 py-1 rounded-full bg-purple-50 border border-purple-200 text-[10px] font-bold text-[#3E1C71]">
                            + Referral Note
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <select
                          value={recordForm.recordType}
                          onChange={(e) => setRecordForm({ ...recordForm, recordType: e.target.value })}
                          className="px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs font-semibold"
                        >
                          <option value="prescription">Prescription</option>
                          <option value="diagnosis">Clinical Diagnosis</option>
                          <option value="consultation_note">Consultation Note</option>
                          <option value="feedback">Doctor Feedback</option>
                          <option value="follow_up">Follow-up Plan</option>
                        </select>
                        <input
                          required
                          placeholder="Record Title"
                          value={recordForm.title}
                          onChange={(e) => setRecordForm({ ...recordForm, title: e.target.value })}
                          className="px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs"
                        />
                      </div>
                      <textarea
                        rows={2}
                        required
                        placeholder="Clinical details, diagnosis summary, or prescribed medication..."
                        value={recordForm.medicationOrSummary}
                        onChange={(e) => setRecordForm({ ...recordForm, medicationOrSummary: e.target.value })}
                        className="w-full p-3 rounded-xl border border-purple-200 bg-white text-xs"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          placeholder="Dosage, instructions, or recommendations"
                          value={recordForm.dosageOrPlan}
                          onChange={(e) => setRecordForm({ ...recordForm, dosageOrPlan: e.target.value })}
                          className="px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs"
                        />
                        <input
                          type="date"
                          value={recordForm.followUpDate}
                          onChange={(e) => setRecordForm({ ...recordForm, followUpDate: e.target.value })}
                          className="px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs"
                        />
                      </div>
                      <button type="submit" className="mj-btn-primary px-6 py-2.5 rounded-xl text-xs font-bold">
                        Save to Patient Folder
                      </button>
                    </form>

                    {/* Stored Records with Print Prescription/Summary button */}
                    <div className="mj-card rounded-3xl p-5 space-y-2.5">
                      <h4 className="text-sm font-bold text-[#240E47]">Stored Clinical Records</h4>
                      {selectedFolder.records.map((r) => (
                        <div key={r.id} className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-100 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#240E47]">{r.title}</span>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded-full bg-purple-200 text-[#3E1C71] text-[10px] font-bold uppercase">
                                {r.record_type.replace('_', ' ')}
                              </span>
                              <button
                                type="button"
                                onClick={() => printRecord(r)}
                                className="px-2 py-0.5 rounded-lg bg-white border border-purple-200 text-[#3E1C71] hover:bg-purple-100 inline-flex items-center gap-1 text-[10px] font-bold"
                              >
                                <Printer className="w-3 h-3" /> Print
                              </button>
                            </div>
                          </div>
                          {Object.entries(r.details || {}).map(([k, v]) => (
                            <p key={k} className="text-gray-700">
                              <span className="font-semibold capitalize">{k}:</span> {String(v)}
                            </p>
                          ))}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {tab === 'appointments' && dash && (
            <div className="mj-card rounded-3xl p-5 space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#240E47]">Appointment Management</h2>
              <p className="text-xs text-gray-500">Only accepted and paid consultations appear here (PDF §6.7).</p>
              {dash.upcomingAppointments.map((apt) => (
                <div key={apt.id} className="p-4 rounded-2xl bg-purple-50/70 border border-purple-100 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#240E47]">{apt.patient_name}</p>
                    <p className="text-xs text-gray-600">
                      {apt.scheduled_date} · {apt.scheduled_time} · {apt.mode} · Status:{' '}
                      <strong className="uppercase text-[#5E2B97]">{apt.status}</strong>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => openFolder(apt.mother_id)} className="px-3 py-1.5 rounded-xl bg-white border border-purple-200 text-xs font-bold text-[#3E1C71]">
                      Folder
                    </button>
                    {apt.status === 'confirmed' && (
                      <>
                        <button type="button" onClick={() => updateAppointmentStatus(apt.id, 'completed')} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">
                          Mark Completed
                        </button>
                        <button type="button" onClick={() => updateAppointmentStatus(apt.id, 'cancelled')} className="px-3 py-1.5 rounded-xl bg-rose-100 text-rose-700 text-xs font-bold">
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'followups' && (
            <div className="mj-card rounded-3xl p-5 space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#240E47]">Follow-Up & Feedback Tracker</h2>
              {followUps.length === 0 ? (
                <p className="text-xs text-gray-500">No follow-up plans recorded yet. Add one inside any patient folder.</p>
              ) : (
                followUps.map((f) => (
                  <div key={f.id} className="p-4 rounded-2xl bg-purple-50/70 border border-purple-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-bold text-sm text-[#240E47]">{f.patient_name} — {f.title}</p>
                      <p className="text-gray-600 mt-0.5">{f.details.clinicalDetails || f.details.summary}</p>
                      {f.details.followUpDate && (
                        <p className="text-[#5E2B97] font-semibold mt-0.5">Target Follow-up: {f.details.followUpDate}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => sendFollowUpReminder(f.mother_id, f.details.followUpDate)}
                      className="px-3.5 py-2 rounded-xl bg-[#5E2B97] text-white font-bold inline-flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" /> Remind Patient
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'settings' && (
            <form onSubmit={saveSettings} className="mj-card rounded-3xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-4 pb-3 border-b border-purple-100">
                <ProfileAvatarUploader sizeClass="w-20 h-20" />
                <div className="text-center sm:text-left">
                  <h2 className="font-display text-2xl font-bold text-[#240E47]">Consultation Schedule & Profile</h2>
                  <p className="text-xs text-gray-500">Your profile photo and schedule are visible to mothers seeking care.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold text-[#240E47]">Consultation Fee (BDT ৳)</label>
                  <input
                    type="number"
                    min={0}
                    value={settings.feeBdt}
                    onChange={(e) => setSettings({ ...settings, feeBdt: Number(e.target.value) })}
                    className="w-full mt-1 px-3 py-2.5 rounded-xl border border-purple-200 bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#240E47]">Consultation Mode</label>
                  <select
                    value={settings.consultationMode}
                    onChange={(e) => setSettings({ ...settings, consultationMode: e.target.value })}
                    className="w-full mt-1 px-3 py-2.5 rounded-xl border border-purple-200 bg-white"
                  >
                    <option>Online / In-person</option>
                    <option>Online only</option>
                    <option>In-person only</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-[#240E47]">Workplace / Clinic</label>
                  <input
                    value={settings.workplace}
                    onChange={(e) => setSettings({ ...settings, workplace: e.target.value })}
                    className="w-full mt-1 px-3 py-2.5 rounded-xl border border-purple-200 bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-[#240E47]">Professional Bio (shown to mothers)</label>
                  <textarea
                    rows={2}
                    value={settings.bio}
                    onChange={(e) => setSettings({ ...settings, bio: e.target.value })}
                    className="w-full mt-1 p-3 rounded-xl border border-purple-200 bg-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-[#240E47]">Available Days</p>
                <div className="flex flex-wrap gap-2">
                  {WEEK_DAYS.map((day) => {
                    const active = settings.availableDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() =>
                          setSettings({
                            ...settings,
                            availableDays: active
                              ? settings.availableDays.filter((d) => d !== day)
                              : [...settings.availableDays, day],
                          })
                        }
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                          active ? 'bg-[#5E2B97] text-white border-[#5E2B97]' : 'bg-white border-purple-200 text-gray-600'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-[#240E47]">Consultation Time Slots</p>
                <div className="flex flex-wrap gap-2">
                  {DEFAULT_SLOTS.map((slot) => {
                    const active = settings.timeSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() =>
                          setSettings({
                            ...settings,
                            timeSlots: active
                              ? settings.timeSlots.filter((s) => s !== slot)
                              : [...settings.timeSlots, slot],
                          })
                        }
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                          active ? 'bg-[#EDE2FA] text-[#3E1C71] border-[#5E2B97]' : 'bg-white border-purple-200 text-gray-600'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs font-semibold text-[#240E47] cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.acceptingNewPatients}
                  onChange={(e) => setSettings({ ...settings, acceptingNewPatients: e.target.checked })}
                  className="w-4 h-4 accent-[#5E2B97]"
                />
                Currently accepting new consultation bookings in Matri-Jotno directory
              </label>

              <button type="submit" className="mj-btn-primary px-6 py-3 rounded-2xl text-xs font-bold">
                Save Availability & Settings
              </button>
            </form>
          )}
          {tab === 'settings' && (
            <div className="mt-4">
              <AppUpdateCard />
            </div>
          )}

          {tab === 'notifications' && dash && (
            <div className="mj-card rounded-3xl p-5 space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#240E47]">Doctor Notifications</h2>
              {dash.notifications.map((n) => (
                <div key={n.id} className="p-3.5 rounded-2xl bg-purple-50/70 text-xs">
                  <p className="font-bold text-[#240E47]">{n.title}</p>
                  <p className="text-gray-600 mt-0.5">{n.body}</p>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
