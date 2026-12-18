import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  Flag,
  LayoutDashboard,
  LogOut,
  Megaphone,
  ShieldCheck,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { apiFetch, getStoredToken } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { LotusLogo } from '../../components/Artwork';
import { ThemeToggle } from '../../components/MobileShell';

interface DoctorApp {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  specialization: string;
  registration_number: string;
  qualifications: string;
  workplace: string;
  application_ref: string;
  verification_status: 'pending' | 'approved' | 'rejected';
  documents: Array<{ label: string; fileName: string }>;
}

interface AuditLog {
  id: string;
  actor_role?: string;
  action: string;
  resource_type: string;
  created_at: string;
}

interface ModReport {
  id: string;
  post_id: string;
  circle: string;
  post_content: string;
  reporter_name: string;
  reason: string;
  status: string;
  created_at: string;
}

interface OverviewStats {
  mothers: number;
  fathers: number;
  verifiedDoctors: number;
  pendingDoctors: number;
  paidAppointments: number;
  openReports: number;
}

export const AdminVerificationPage: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useApp();
  const [tab, setTab] = useState<'overview' | 'doctors' | 'moderation' | 'broadcast'>('overview');
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [doctors, setDoctors] = useState<DoctorApp[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [reports, setReports] = useState<ModReport[]>([]);
  const [logFilter, setLogFilter] = useState('');
  const [broadcast, setBroadcast] = useState({ targetRole: 'all', title: '', body: '' });
  const [toast, setToast] = useState('');

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const load = () => {
    apiFetch<{ stats: OverviewStats }>('/api/admin/overview')
      .then((d) => setStats(d.stats))
      .catch(() => navigate('/login'));
    apiFetch<{ doctors: DoctorApp[]; recentLogs: AuditLog[] }>('/api/admin/doctors')
      .then((d) => {
        setDoctors(d.doctors || []);
        setLogs(d.recentLogs || []);
      })
      .catch(() => {});
    apiFetch<{ reports: ModReport[] }>('/api/admin/reports')
      .then((d) => setReports(d.reports || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const decideDoctor = async (userId: string, status: 'approved' | 'rejected' | 'pending') => {
    await apiFetch(`/api/admin/doctors/${userId}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({
        status,
        reviewNotes:
          status === 'approved'
            ? 'BMDC & degree credentials verified by Matri-Jotno clinical review.'
            : status === 'pending'
            ? 'Account temporarily suspended pending credential re-check.'
            : 'Additional credential documentation required.',
      }),
    });
    flash(`Doctor verification status updated to ${status}.`);
    load();
  };

  const resolveReport = async (reportId: string, action: 'remove_post' | 'dismiss') => {
    await apiFetch(`/api/admin/reports/${reportId}`, {
      method: 'PATCH',
      body: JSON.stringify({ action }),
    });
    flash(action === 'remove_post' ? 'Reported post removed safely.' : 'Report dismissed.');
    load();
  };

  const sendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<{ sentCount: number }>('/api/admin/broadcast', {
      method: 'POST',
      body: JSON.stringify(broadcast),
    });
    setBroadcast({ targetRole: 'all', title: '', body: '' });
    flash(`Privacy-safe announcement sent to ${res.sentCount} user(s).`);
    load();
  };

  const downloadAuditCsv = async () => {
    const token = getStoredToken();
    const res = await fetch('/api/admin/audit-logs/csv', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const text = await res.text();
    const blob = new Blob([text], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'matri-jotno-audit-logs.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredLogs = logFilter
    ? logs.filter((l) => `${l.action} ${l.resource_type} ${l.actor_role}`.toLowerCase().includes(logFilter.toLowerCase()))
    : logs;

  return (
    <div className="min-h-screen mj-screen-bg px-4 sm:px-8 py-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="mj-card rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <LotusLogo size={34} />
            <div>
              <h1 className="font-display text-xl font-bold text-[#240E47]">
                Matri-Jotno Admin Governance & Safety Desk
              </h1>
              <p className="text-xs text-gray-500">
                Credential verification, community safety moderation, announcements & compliance audit logs (zero access to private mother chats or screening answers)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="px-4 py-2 rounded-full bg-rose-50 text-rose-700 text-xs font-bold flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </header>

        {toast && (
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
            ✓ {toast}
          </div>
        )}

        {/* Admin Navigation Pills */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Governance Overview', icon: LayoutDashboard },
            { id: 'doctors', label: `Doctor Verification (${stats?.pendingDoctors || 0} pending)`, icon: UserCheck },
            { id: 'moderation', label: `Safety Moderation (${stats?.openReports || 0} open)`, icon: Flag },
            { id: 'broadcast', label: 'Broadcast & Audit Logs', icon: Megaphone },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition ${
                  tab === item.id ? 'bg-[#5E2B97] text-white shadow-mj' : 'mj-card text-[#3E1C71]'
                }`}
              >
                <Icon className="w-4 h-4" /> {item.label}
              </button>
            );
          })}
        </div>

        {tab === 'overview' && stats && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {[
                { label: 'Mothers', val: stats.mothers },
                { label: 'Fathers', val: stats.fathers },
                { label: 'Verified Doctors', val: stats.verifiedDoctors },
                { label: 'Pending Doctors', val: stats.pendingDoctors },
                { label: 'Paid Bookings', val: stats.paidAppointments },
                { label: 'Open Reports', val: stats.openReports },
              ].map((s) => (
                <div key={s.label} className="mj-card rounded-3xl p-4 text-center">
                  <p className="text-2xl font-extrabold text-[#240E47]">{s.val}</p>
                  <p className="text-[11px] text-gray-500 mt-1">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="mj-card-soft rounded-3xl p-5 text-xs text-gray-700 space-y-1.5">
              <p className="font-bold text-[#3E1C71] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Legal & Privacy Boundary Notice
              </p>
              <p>
                By design, Admin accounts can verify clinician licenses, moderate reported public community posts, and export security access logs—but can <strong>never</strong> read private mother mood diaries, screening answers, chatbot conversations, or doctor-patient prescriptions.
              </p>
            </div>
          </div>
        )}

        {tab === 'doctors' && (
          <section className="space-y-3">
            {doctors.map((doc) => (
              <div key={doc.id} className="mj-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-base text-[#240E47]">{doc.full_name}</p>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        doc.verification_status === 'approved'
                          ? 'bg-emerald-100 text-emerald-700'
                          : doc.verification_status === 'rejected'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {doc.verification_status}
                    </span>
                    <span className="text-[11px] font-mono text-gray-400">{doc.application_ref}</span>
                  </div>
                  <p className="text-xs text-gray-600">
                    {doc.specialization} · {doc.qualifications} · Reg: <strong>{doc.registration_number}</strong>
                  </p>
                  <p className="text-xs text-gray-500">{doc.workplace} · {doc.email}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(doc.documents || []).map((d, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-xl bg-purple-50 border border-purple-100 text-[11px] text-[#3E1C71]">
                        📄 {d.label}: {d.fileName}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  {doc.verification_status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => decideDoctor(doc.id, 'approved')}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Approve
                    </button>
                  )}
                  {doc.verification_status === 'approved' && (
                    <button
                      type="button"
                      onClick={() => decideDoctor(doc.id, 'pending')}
                      className="px-3.5 py-2 rounded-xl bg-amber-100 text-amber-900 text-xs font-bold"
                    >
                      Suspend
                    </button>
                  )}
                  {doc.verification_status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => decideDoctor(doc.id, 'rejected')}
                      className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" /> Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </section>
        )}

        {tab === 'moderation' && (
          <section className="space-y-3">
            {reports.length === 0 ? (
              <div className="mj-card rounded-3xl p-8 text-center text-sm text-gray-500">
                No reported community posts right now. Community circles are healthy and safe.
              </div>
            ) : (
              reports.map((r) => (
                <div key={r.id} className="mj-card rounded-3xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold uppercase">
                      {r.circle} circle · {r.status}
                    </span>
                    <span className="text-[11px] text-gray-400">Reported by {r.reporter_name} · {r.created_at}</span>
                  </div>
                  <p className="text-xs font-bold text-rose-800">Reason: {r.reason}</p>
                  <div className="p-3 rounded-2xl bg-purple-50 text-xs text-gray-700">“{r.post_content}”</div>
                  {r.status === 'open' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => resolveReport(r.id, 'remove_post')}
                        className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove Post
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveReport(r.id, 'dismiss')}
                        className="px-4 py-2 rounded-xl bg-white border border-purple-200 text-xs font-bold text-[#3E1C71]"
                      >
                        Dismiss Report
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </section>
        )}

        {tab === 'broadcast' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <form onSubmit={sendBroadcast} className="lg:col-span-5 mj-card rounded-3xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#240E47] flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#5E2B97]" /> Send Privacy-Safe Announcement
              </h2>
              <p className="text-[11px] text-gray-500">
                Keep titles & messages general—never include sensitive clinical language on lock screens (PDF §11).
              </p>
              <select
                value={broadcast.targetRole}
                onChange={(e) => setBroadcast({ ...broadcast, targetRole: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs font-semibold"
              >
                <option value="all">All Users (Mothers, Fathers & Doctors)</option>
                <option value="mother">Mothers Only</option>
                <option value="father">Fathers Only</option>
                <option value="doctor">Verified Doctors Only</option>
              </select>
              <input
                required
                placeholder="Announcement Title"
                value={broadcast.title}
                onChange={(e) => setBroadcast({ ...broadcast, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs"
              />
              <textarea
                rows={3}
                required
                placeholder="Educational update or wellness reminder..."
                value={broadcast.body}
                onChange={(e) => setBroadcast({ ...broadcast, body: e.target.value })}
                className="w-full p-3 rounded-xl border border-purple-200 bg-white text-xs"
              />
              <button type="submit" className="w-full mj-btn-primary py-2.5 rounded-xl text-xs font-bold">
                Send Announcement
              </button>
            </form>

            <section className="lg:col-span-7 mj-card rounded-3xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#240E47] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#5E2B97]" /> Security & Access Audit Logs
                </h2>
                <button
                  type="button"
                  onClick={downloadAuditCsv}
                  className="px-3 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-[#3E1C71] text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </button>
              </div>
              <input
                value={logFilter}
                onChange={(e) => setLogFilter(e.target.value)}
                placeholder="Filter logs by action, role, or resource..."
                className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs"
              />
              <div className="space-y-1.5 max-h-72 overflow-y-auto text-xs">
                {filteredLogs.map((l) => (
                  <div key={l.id} className="flex items-center justify-between py-1.5 border-b border-purple-50 gap-2">
                    <span>
                      <strong className="text-[#3E1C71]">{l.action}</strong> · {l.resource_type} ({l.actor_role || 'guest'})
                    </span>
                    <span className="text-gray-400 text-[11px] shrink-0">{l.created_at}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
