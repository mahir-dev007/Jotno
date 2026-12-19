import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileSearch,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api';
import { type DoctorProfile, useApp, type UserProfile } from '../../context/AppContext';
import { DoctorIllustration, LotusLogo } from '../../components/Artwork';
import { MobileShell } from '../../components/MobileShell';
import { USER_AGREEMENT_VERSION } from '../LegalAgreementPage';

export const DoctorWelcomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <MobileShell showBack onBack={() => navigate('/choose-account')} title="Matri-Jotno" maxWidth="medium">
      <div className="px-5 pt-8 pb-10 flex flex-col items-center text-center">
        <LotusLogo size={54} />
        <p className="text-xs font-bold tracking-[0.16em] text-[#5E2B97] mt-1">Matri-Jotno</p>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#240E47] mt-4 leading-tight">
          Welcome to Matri-Jotno, Doctor!
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 mt-2 max-w-md leading-relaxed">
          Join our professional healthcare community and help mothers receive the mental health support they deserve.
        </p>

        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-5 mt-7 text-left">
          <div className="mj-card rounded-3xl p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1">
                <h2 className="font-sans text-lg font-bold text-[#240E47]">Register as a Doctor</h2>
                <p className="text-xs text-gray-600 mt-1">
                  Create a new professional account with your credentials.
                </p>
              </div>
              <DoctorIllustration className="w-24 h-24 shrink-0" />
            </div>
            <button
              type="button"
              onClick={() => navigate('/doctor/register')}
              className="mt-4 w-full mj-btn-primary py-3 rounded-full text-sm font-bold flex items-center justify-center gap-2"
            >
              Register Now <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mj-card rounded-3xl p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1">
                <h2 className="font-sans text-lg font-bold text-[#240E47]">Already Registered?</h2>
                <p className="text-xs text-gray-600 mt-1">
                  Access your existing verified doctor account or check verification status.
                </p>
              </div>
              <div className="w-20 h-20 rounded-full bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-10 h-10" />
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/doctor/login')}
              className="mt-4 w-full mj-btn-primary py-3 rounded-full text-sm font-bold flex items-center justify-center gap-2"
            >
              Doctor Login <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </MobileShell>
  );
};

export const DoctorRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { setSession } = useApp();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    specialization: '',
    isBmdcRegistered: true,
    registrationNumber: '',
    yearsExperience: '',
    workplace: '',
    qualifications: '',
    password: '',
    confirmPassword: '',
  });
  const [docs, setDocs] = useState<Record<string, string>>({
    bmdc: '',
    degree: '',
    additional: '',
    workplaceId: '',
  });
  const [confirmed, setConfirmed] = useState(false);
  const [acceptedAgreement, setAcceptedAgreement] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fillSample = () => {
    const uniq = Math.floor(100 + Math.random() * 900);
    setForm({
      fullName: `Dr. Tahmina Akter`,
      email: `dr.tahmina.${uniq}@matrijotno.app`,
      phone: '+8801715000888',
      specialization: 'Psychiatrist',
      isBmdcRegistered: true,
      registrationNumber: `BMDC-A-6${uniq}2`,
      yearsExperience: '6',
      workplace: 'Dhaka Medical College Hospital',
      qualifications: 'MBBS, FCPS (Psychiatry)',
      password: 'JotnoDemo24!',
      confirmPassword: 'JotnoDemo24!',
    });
    setDocs({
      bmdc: 'sample-bmdc.pdf',
      degree: 'sample-degree.pdf',
      additional: '',
      workplaceId: 'sample-workplace-id.pdf',
    });
    setConfirmed(true);
    setAcceptedAgreement(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!confirmed) {
      setError('Please confirm that the information and documents provided are authentic.');
      return;
    }
    if (!acceptedAgreement) {
      setError('Please read and accept the Jotno User Agreement, Strict Privacy Commitment & Independent Clinician Terms.');
      return;
    }
    setSubmitting(true);
    try {
      const documents = [
        docs.bmdc && { label: 'BMDC Registration Certificate', fileName: docs.bmdc },
        docs.degree && { label: 'Professional Degree Certificate', fileName: docs.degree },
        docs.additional && { label: 'Additional Professional Certifications', fileName: docs.additional },
        docs.workplaceId && { label: 'Workplace / Hospital Identification', fileName: docs.workplaceId },
      ].filter(Boolean);

      const res = await apiFetch<{
        token: string;
        user: UserProfile;
        doctorProfile: DoctorProfile;
      }>('/api/auth/register-doctor', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          documents,
          acceptedUserAgreement: true,
          policyVersion: USER_AGREEMENT_VERSION,
        }),
      });

      setSession({ token: res.token, user: res.user, doctorProfile: res.doctorProfile });
      navigate('/doctor/submitted');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Doctor registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MobileShell showBack title="Matri-Jotno" maxWidth="medium">
      <form onSubmit={handleSubmit} className="px-5 pt-6 pb-10 space-y-5">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-[#240E47]">Doctor Registration</h1>
          <p className="text-xs text-gray-600 mt-1">
            Please provide your professional information to join Matri-Jotno.
          </p>
        </div>

        <button
          type="button"
          onClick={fillSample}
          className="w-full py-2.5 rounded-full bg-white border border-purple-300 text-xs font-bold text-[#4A2574] hover:bg-purple-50"
        >
          Fill with Sample Details
        </button>

        {error && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        <div className="mj-card rounded-3xl p-4 space-y-3">
          <h2 className="font-sans text-sm font-bold text-[#240E47]">Personal Information</h2>
          <div>
            <label className="text-xs font-semibold text-gray-700">Full Name</label>
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-700">Professional Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-700">Phone Number</label>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm"
            />
          </div>
        </div>

        <div className="mj-card rounded-3xl p-4 space-y-3">
          <h2 className="font-sans text-sm font-bold text-[#240E47]">Professional Information</h2>
          <div>
            <label className="text-xs font-semibold text-gray-700">Specialization</label>
            <select
              required
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm"
            >
              <option value="">Choose a specialization</option>
              <option value="Psychiatrist">Psychiatrist</option>
              <option value="Consultant Psychiatrist">Consultant Psychiatrist</option>
              <option value="Clinical Psychologist">Clinical Psychologist</option>
              <option value="Perinatal Mental Health Specialist">Perinatal Mental Health Specialist</option>
              <option value="Counsellor">Counsellor</option>
            </select>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isBmdcRegistered}
              onChange={(e) => setForm({ ...form, isBmdcRegistered: e.target.checked })}
              className="w-4 h-4 accent-[#5E2B97]"
            />
            I am a BMDC-registered medical doctor
          </label>

          <div>
            <label className="text-xs font-semibold text-gray-700">
              BMDC or Alternative Professional Registration Number
            </label>
            <input
              required
              value={form.registrationNumber}
              onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
              placeholder="e.g. BMDC-A-54321"
              className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700">Years of Experience</label>
            <input
              type="number"
              min={0}
              value={form.yearsExperience}
              onChange={(e) => setForm({ ...form, yearsExperience: e.target.value })}
              className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700">Workplace / Hospital / Clinic</label>
            <input
              value={form.workplace}
              onChange={(e) => setForm({ ...form, workplace: e.target.value })}
              className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700">Professional Qualifications</label>
            <input
              value={form.qualifications}
              onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
              placeholder="e.g. MBBS, FCPS (Psychiatry)"
              className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm"
            />
          </div>
        </div>

        <div className="mj-card rounded-3xl p-4 space-y-3">
          <h2 className="font-sans text-sm font-bold text-[#240E47]">Account Security</h2>
          <div className="flex gap-2">
            <input
              type={showPass ? 'text' : 'password'}
              required
              minLength={8}
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="px-4 rounded-xl border border-purple-200 text-xs font-bold text-[#3E1C71]"
            >
              {showPass ? 'Hide' : 'Show'}
            </button>
          </div>
          <input
            type={showPass ? 'text' : 'password'}
            required
            placeholder="Confirm Password"
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm"
          />
        </div>

        <div className="mj-card rounded-3xl p-4 space-y-3">
          <h2 className="font-sans text-sm font-bold text-[#240E47]">Upload Verification Documents</h2>
          <p className="text-[11px] text-gray-500">
            Select PDF, JPG, or PNG files. File names are attached for administrator credential review.
          </p>
          {[
            ['bmdc', 'BMDC Registration Certificate (required)'],
            ['degree', 'Professional Degree Certificate (required)'],
            ['additional', 'Additional Professional Certifications (optional)'],
            ['workplaceId', 'Workplace / Hospital Identification (optional)'],
          ].map(([key, label]) => (
            <div key={key} className="p-3 rounded-2xl border border-dashed border-purple-300 bg-purple-50/40 space-y-2">
              <p className="text-xs font-bold text-[#240E47]">{label}</p>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <span className="px-3 py-1.5 rounded-xl bg-[#EDE2FA] text-xs font-bold text-[#3E1C71]">
                  Choose File
                </span>
                <span className="text-xs text-gray-600 truncate">
                  {docs[key] || 'No file chosen'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setDocs({ ...docs, [key]: f.name });
                  }}
                />
              </label>
            </div>
          ))}
        </div>

        <label className="flex items-start gap-3 text-xs text-gray-700 cursor-pointer px-1">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-[#5E2B97]"
          />
          I confirm that the information and professional documents provided are accurate and authentic.
        </label>

        <label className="flex items-start gap-3 text-xs text-gray-700 cursor-pointer px-1">
          <input
            type="checkbox"
            required
            checked={acceptedAgreement}
            onChange={(e) => setAcceptedAgreement(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-[#5E2B97]"
          />
          <span>
            I agree to the{' '}
            <button
              type="button"
              onClick={() => navigate('/legal')}
              className="font-bold text-[#5E2B97] underline hover:text-[#3E1C71]"
            >
              Jotno User Agreement, Strict Privacy Commitment &amp; Independent Clinician Terms
            </button>
            , including strict patient confidentiality and BMDC compliance.
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full mj-btn-primary py-3.5 rounded-full text-sm font-bold flex items-center justify-center gap-2"
        >
          {submitting ? 'Submitting...' : 'Submit Registration for Verification'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </MobileShell>
  );
};

export const DoctorSubmittedPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <MobileShell showBack title="Matri-Jotno" maxWidth="narrow">
      <div className="px-5 pt-8 pb-10 text-center space-y-5">
        <h1 className="font-display text-3xl font-bold text-[#240E47] leading-tight">
          Registration Submitted Successfully!
        </h1>
        <p className="text-xs text-gray-600 max-w-xs mx-auto">
          Your professional application is queued for administrator credential verification.
        </p>

        <div className="mj-card rounded-3xl p-6 text-left space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center mx-auto">
            <FileCheck2 className="w-8 h-8" />
          </div>

          <div className="flex items-center gap-2 text-sm font-bold text-[#240E47]">
            Verification Status:
            <span className="px-3 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs">
              Pending
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-gray-700">
            <p className="font-semibold text-emerald-700">1. Registration Submitted ✓</p>
            <p>2. Admin Verification – Pending</p>
            <p>3. Doctor Account Approved – Pending</p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/doctor/under-review')}
            className="w-full mj-btn-primary py-3 rounded-full text-sm font-bold"
          >
            View Verification Status
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full py-3 rounded-full bg-white border border-purple-200 text-sm font-bold text-[#3E1C71]"
          >
            Back to Welcome Page
          </button>
        </div>
      </div>
    </MobileShell>
  );
};

export const DoctorUnderReviewPage: React.FC = () => {
  const navigate = useNavigate();
  const { doctorProfile, refreshMe, logout } = useApp();
  const [profile, setProfile] = useState<DoctorProfile | null>(doctorProfile);
  const [statusMsg, setStatusMsg] = useState('');

  const checkStatus = async () => {
    try {
      const res = await apiFetch<{ profile: DoctorProfile }>('/api/doctor/status');
      setProfile(res.profile);
      await refreshMe();
      if (res.profile.verification_status === 'approved') {
        navigate('/doctor/dashboard');
      } else {
        setStatusMsg(`Current status: ${res.profile.verification_status}. Still under admin review.`);
      }
    } catch {
      setStatusMsg('Unable to check status right now.');
    }
  };

  useEffect(() => {
    apiFetch<{ profile: DoctorProfile }>('/api/doctor/status')
      .then((res) => {
        setProfile(res.profile);
        if (res.profile.verification_status === 'approved') {
          navigate('/doctor/dashboard');
        }
      })
      .catch(() => {});
  }, [navigate]);

  return (
    <MobileShell showBack onBack={() => navigate('/')} title="Matri-Jotno" maxWidth="narrow">
      <div className="px-5 pt-6 pb-10 space-y-5">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-[#240E47]">
            Your Account Is Under Review
          </h1>
          <p className="text-xs text-gray-600 mt-1.5 max-w-xs mx-auto">
            The Doctor Dashboard and professional services remain locked until approval.
          </p>
        </div>

        <div className="mj-card rounded-3xl p-5 space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center mx-auto">
            <FileSearch className="w-8 h-8" />
          </div>

          <div className="flex items-center gap-2 text-sm font-bold text-[#240E47]">
            Verification Status:
            <span
              className={`px-3 py-0.5 rounded-full text-xs capitalize ${
                profile?.verification_status === 'rejected'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {profile?.verification_status || 'Pending'}
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div>
              <p className="font-bold text-[#240E47]">Application Reference Number</p>
              <p className="text-gray-600 font-mono">{profile?.application_ref || 'JOT-PENDING'}</p>
            </div>
            <div>
              <p className="font-bold text-[#240E47]">Current Review Stage</p>
              <p className="text-gray-600">Admin credential & BMDC verification</p>
            </div>
            {profile?.review_notes && (
              <div className="p-2.5 rounded-xl bg-amber-50 text-amber-900">
                Admin note: {profile.review_notes}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm font-bold text-[#240E47]">Documents Submitted</p>
            {(profile?.documents || []).map((doc, idx) => (
              <div key={idx} className="p-3 rounded-2xl bg-purple-50/80 text-xs">
                <p className="font-bold text-[#240E47]">{doc.label}</p>
                <p className="text-gray-500 mt-0.5">{doc.fileName} · Attached</p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={checkStatus}
            className="w-full mj-btn-primary py-3 rounded-full text-sm font-bold flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" /> Check Verification Status
          </button>
          {statusMsg && <p className="text-xs text-center text-[#5E2B97] font-semibold">{statusMsg}</p>}

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="w-full py-2.5 rounded-full bg-white border border-purple-200 text-xs font-bold text-gray-600"
          >
            Sign Out
          </button>
        </div>
      </div>
    </MobileShell>
  );
};

export const DoctorLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setSession } = useApp();
  const [email, setEmail] = useState('jotno.doctor.demo@gmail.com');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await apiFetch<{
        token: string;
        user: UserProfile;
        doctorProfile?: DoctorProfile | null;
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier: email, password, expectedRole: 'doctor' }),
      });
      setSession(res);
      if (res.doctorProfile?.verification_status === 'approved') {
        navigate('/doctor/dashboard');
      } else {
        navigate('/doctor/under-review');
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Doctor login failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <MobileShell showBack title="Matri-Jotno" maxWidth="narrow">
      <div className="px-5 pt-7 pb-10 space-y-5">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-[#240E47]">Doctor Login</h1>
          <p className="text-xs text-gray-600 mt-1">
            Sign in with your professional email to access the Doctor Portal or check verification status.
          </p>
        </div>

        <form onSubmit={handleLogin} className="mj-card rounded-3xl p-5 space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>

          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-[#240E47]">Professional Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-[#240E47]">Password</label>
            <div className="flex gap-2 mt-1">
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="px-4 rounded-xl border border-purple-200 text-xs font-bold text-[#3E1C71]"
              >
                {showPass ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-purple-50 text-[11px] text-gray-600 space-y-1">
            <p>
              Demo password: <strong className="text-[#240E47]">JotnoDemo24!</strong>
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setEmail('dr.ayesha@matrijotno.app');
                  setPassword('JotnoDemo24!');
                }}
                className="px-2.5 py-1 rounded-full bg-white border border-purple-200 font-bold text-[#5E2B97]"
              >
                Verified Doctor
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('jotno.doctor.demo@gmail.com');
                  setPassword('JotnoDemo24!');
                }}
                className="px-2.5 py-1 rounded-full bg-white border border-purple-200 font-bold text-amber-700"
              >
                Pending Doctor
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full mj-btn-primary py-3 rounded-full text-sm font-bold flex items-center justify-center gap-2"
          >
            {busy ? 'Checking credentials...' : 'Login'} <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="w-full py-2.5 rounded-full bg-white border border-purple-200 text-xs font-bold text-[#3E1C71]"
          >
            Forgot Password?
          </button>
        </form>
      </div>
    </MobileShell>
  );
};
