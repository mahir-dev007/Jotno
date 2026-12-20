import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  Flag,
  Heart,
  MessageCircle,
  PhoneCall,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api';
import {
  fetchSupabaseChatHistory,
  syncChatMessageToSupabase,
  writeLocalCache,
} from '../../lib/syncStore';
import { useApp } from '../../context/AppContext';
import { t } from '../../i18n/translations';
import { MobileShell } from '../../components/MobileShell';

interface Psychiatrist {
  id: string;
  full_name: string;
  specialization: string;
  qualifications: string;
  workplace: string;
  years_experience: number;
  consultation_mode: string;
  fee_bdt: number;
  bio: string;
  isSample?: boolean;
}

const SAMPLE_SPECIALISTS: Psychiatrist[] = [
  {
    id: 'sample_dr_a',
    full_name: 'Dr. A',
    specialization: 'Psychiatrist',
    qualifications: 'Mental Health Specialist',
    workplace: 'Sample Profile',
    years_experience: 0,
    consultation_mode: 'Consultation available',
    fee_bdt: 1200,
    bio: 'Demo only. This sample profile demonstrates the consultation booking experience and does not represent a real doctor.',
    isSample: true,
  },
  {
    id: 'sample_dr_b',
    full_name: 'Dr. B',
    specialization: 'Psychiatrist',
    qualifications: 'Mental Health Specialist',
    workplace: 'Sample Profile',
    years_experience: 0,
    consultation_mode: 'Consultation available',
    fee_bdt: 1200,
    bio: 'Demo only. This sample profile demonstrates the consultation booking experience and does not represent a real doctor.',
    isSample: true,
  },
  {
    id: 'sample_dr_c',
    full_name: 'Dr. C',
    specialization: 'Psychiatrist',
    qualifications: 'Mental Health Specialist',
    workplace: 'Sample Profile',
    years_experience: 0,
    consultation_mode: 'Consultation available',
    fee_bdt: 1200,
    bio: 'Demo only. This sample profile demonstrates the consultation booking experience and does not represent a real doctor.',
    isSample: true,
  },
];

interface AppointmentItem {
  id: string;
  doctor_name: string;
  specialization: string;
  scheduled_date: string;
  scheduled_time: string;
  mode: string;
  fee_bdt: number;
  payment_status: string;
  status: string;
}

const AVATAR_GRADIENTS = [
  'from-[#7E57C2] to-[#5E35B1]',
  'from-[#A66B8A] to-[#8C4D6D]',
  'from-[#6F9597] to-[#4E7375]',
];

function initials(name: string): string {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export const MotherSupportPage: React.FC = () => {
  const { lang } = useApp();
  const [entitlement, setEntitlement] = useState({
    free_sessions_remaining: 2,
    replacements_remaining: 2,
    waitlist_joined: 0,
  });
  const [psychiatrists, setPsychiatrists] = useState<Psychiatrist[]>([]);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [waitlistMsg, setWaitlistMsg] = useState('');

  // Booking + Payment workflow state (PDF §4.10 & §6.7)
  const [bookingDoc, setBookingDoc] = useState<Psychiatrist | null>(null);
  const [bookingStep, setBookingStep] = useState<'details' | 'payment' | 'confirmed'>('details');
  const [bookingForm, setBookingForm] = useState({
    scheduledDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    scheduledTime: '11:00 AM',
    mode: 'Online',
    notes: '',
    authorizeRecords: true,
  });
  const [pendingAptId, setPendingAptId] = useState<string | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad' | 'Card'>('bKash');
  const [bookingError, setBookingError] = useState('');
  const [busy, setBusy] = useState(false);

  const loadData = () => {
    apiFetch<{
      entitlement: typeof entitlement;
      psychiatrists: Psychiatrist[];
      appointments: AppointmentItem[];
    }>('/api/mother/counselling')
      .then((d) => {
        if (d.entitlement) setEntitlement(d.entitlement);
        setPsychiatrists(d.psychiatrists || []);
        setAppointments(d.appointments || []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const joinWaitlist = async () => {
    const res = await apiFetch<{ message: string }>('/api/mother/counselling/waitlist', {
      method: 'POST',
    });
    setWaitlistMsg(res.message);
    loadData();
  };

  const createBookingRequest = async () => {
    if (!bookingDoc) return;
    if (bookingDoc.isSample) {
      setBookingError('');
      setPendingAptId('sample_preview');
      setBookingStep('payment');
      return;
    }
    setBusy(true);
    setBookingError('');
    try {
      const res = await apiFetch<{ appointment: { id: string } }>('/api/mother/appointments', {
        method: 'POST',
        body: JSON.stringify({
          doctorId: bookingDoc.id,
          ...bookingForm,
        }),
      });
      setPendingAptId(res.appointment.id);
      setBookingStep('payment');
    } catch (err) {
      setBookingError(err instanceof ApiError ? err.message : 'Could not create booking request.');
    } finally {
      setBusy(false);
    }
  };

  const confirmAndPay = async () => {
    if (!pendingAptId) return;
    if (bookingDoc?.isSample) {
      if (!termsAccepted) {
        setBookingError('Please accept the consultation terms to preview booking confirmation.');
        return;
      }
      setBookingStep('confirmed');
      return;
    }
    setBusy(true);
    setBookingError('');
    try {
      await apiFetch(`/api/mother/appointments/${pendingAptId}/confirm-payment`, {
        method: 'POST',
        body: JSON.stringify({ termsAccepted, paymentMethod }),
      });
      setBookingStep('confirmed');
      loadData();
    } catch (err) {
      setBookingError(err instanceof ApiError ? err.message : 'Payment confirmation failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <MobileShell showBack bottomNav="mother" activeTab="support" title="Matri-Jotno">
      <div className="px-4 sm:px-6 pt-5 pb-8 space-y-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            {t(lang, 'PROFESSIONAL CARE FOR YOU', 'আপনার জন্য পেশাদার যত্ন')}
          </p>
          <h1 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#2E0F66] mt-1">
            {t(lang, 'Free Counselling Dashboard', 'ফ্রি কাউন্সেলিং ড্যাশবোর্ড')}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-4">
        {/* Two entitlement cards matching Figma */}
        <div className="grid grid-cols-2 gap-3">
          <div className="mj-card rounded-2xl p-4">
            <p className="text-[11px] text-gray-500 leading-snug">
              {t(lang, 'Free Counselling Sessions Remaining', 'বাকি ফ্রি কাউন্সেলিং সেশন')}
            </p>
            <p className="text-3xl font-extrabold text-[#3E1C71] mt-2">
              {entitlement.free_sessions_remaining}
            </p>
          </div>
          <div className="mj-card rounded-2xl p-4">
            <p className="text-[11px] text-gray-500 leading-snug">
              {t(lang, 'Counsellor replacement opportunities remaining', 'কাউন্সেলর পরিবর্তনের সুযোগ বাকি')}
            </p>
            <p className="text-3xl font-extrabold text-[#3E1C71] mt-2">
              {entitlement.replacements_remaining}/2
            </p>
          </div>
        </div>

        {/* Free counselling support card matching Figma + honest Coming Soon per PDF §4.9 */}
        <div className="mj-card rounded-3xl p-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#784BA8] to-[#5E2B97] text-white flex items-center justify-center mx-auto shadow-mj">
            <Heart className="w-7 h-7" />
          </div>
          <h2 className="font-sans text-lg font-bold text-[#240E47] mt-3.5">
            {t(lang, 'Your free counselling support', 'আপনার ফ্রি কাউন্সেলিং সহায়তা')}
          </h2>
          <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
            {t(
              lang,
              "Access the latest update on Matri-Jotno's professional counselling service.",
              'মাতৃ যত্নের পেশাদার ফ্রি কাউন্সেলিং সেবার সর্বশেষ আপডেট জানুন।'
            )}
          </p>
          <button
            type="button"
            onClick={() => setShowComingSoon(true)}
            className="mt-4 w-full mj-btn-primary py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2"
          >
            {t(lang, 'Take Free Counselling (Coming Soon)', 'ফ্রি কাউন্সেলিং নিন (শীঘ্রই আসছে)')}
            <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-[11px] text-purple-700/75 mt-2.5">
            {t(
              lang,
              'Your 2 free sessions & up to 2 counsellor replacements are reserved for your account.',
              'আপনার অ্যাকাউন্টের জন্য ২টি ফ্রি সেশন ও সর্বোচ্চ ২ বার কাউন্সেলর পরিবর্তনের সুবিধা সংরক্ষিত আছে।'
            )}
          </p>
        </div>

        {/* Coming Soon honest disclosure drawer */}
        {showComingSoon && (
          <div className="mj-card-soft rounded-3xl p-5 border-2 border-[#784BA8]/40 space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-200/70 text-[10px] font-bold uppercase tracking-wider text-[#3E1C71]">
                {t(lang, 'Coming Soon', 'শীঘ্রই আসছে')}
              </span>
              <button type="button" onClick={() => setShowComingSoon(false)}>
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <p className="text-xs text-gray-700 leading-relaxed">
              {t(
                lang,
                'A dedicated free counsellor has not been assigned yet while we onboard and verify qualified specialists. We never want to falsely suggest a counsellor is live before clinical staffing is ready.',
                'যোগ্য কাউন্সেলর যাচাই ও নিয়োগ প্রক্রিয়া সম্পন্ন হওয়ার সাথে সাথেই আপনার ফ্রি সেশন চালু হবে। এখনই জরুরি পরামর্শের জন্য নিচের যাচাইকৃত মনোরোগ বিশেষজ্ঞদের সাথে বুকিং করতে পারেন।'
              )}
            </p>
            <button
              type="button"
              onClick={joinWaitlist}
              className="w-full py-2.5 rounded-xl bg-[#5E2B97] text-white text-xs font-bold"
            >
              {entitlement.waitlist_joined
                ? t(lang, '✓ On Priority Notification List', '✓ অগ্রাধিকার তালিকায় যুক্ত আছেন')
                : t(lang, 'Notify Me When Counsellors Open', 'চালু হলে আমাকে জানান')}
            </button>
            {waitlistMsg && <p className="text-xs text-[#5E2B97] font-medium">{waitlistMsg}</p>}
          </div>
        )}

          </div>

          <div className="lg:col-span-7 space-y-4">
        {/* Find a Psychiatrist section matching Figma */}
        <div className="mj-card rounded-3xl p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-pink-50 text-[#8C4D6D] flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#3E1C71]">
                {t(lang, 'Need urgent support?', 'জরুরি সহায়তা প্রয়োজন?')}
              </p>
              <h2 className="font-sans text-xl font-bold text-[#240E47]">
                {t(lang, 'Find a Psychiatrist', 'মনোরোগ বিশেষজ্ঞ খুঁজুন')}
              </h2>
            </div>
          </div>
          <p className="text-xs text-gray-500">
            {t(
              lang,
              'Connect with verified mental health professionals and book a consultation whenever you need support.',
              'যাচাইকৃত মানসিক স্বাস্থ্য বিশেষজ্ঞদের সাথে যুক্ত হোন এবং প্রয়োজনমতো পরামর্শ বুক করুন।'
            )}
          </p>

          {/* Available Specialists section matching Figma */}
          <div className="rounded-3xl bg-[#F3E9FC]/85 border border-purple-200/80 p-4 sm:p-5 space-y-3.5">
            <div className="space-y-1">
              <h3 className="font-sans text-lg font-extrabold text-[#3E1C71]">
                {t(lang, 'Available Specialists', 'উপলব্ধ বিশেষজ্ঞগণ')}
              </h3>
              <p className="text-xs text-gray-700 leading-relaxed">
                {t(
                  lang,
                  'Connect with qualified professionals who can support your mental health and well-being.',
                  'আপনার মানসিক স্বাস্থ্য ও সুস্থতায় সহায়তা করতে সক্ষম যোগ্য বিশেষজ্ঞদের সাথে যুক্ত হোন।'
                )}
              </p>
              {psychiatrists.length === 0 && (
                <p className="text-xs font-medium text-[#5E2B97]">
                  {t(
                    lang,
                    'Demo only. These profiles do not represent real doctors.',
                    'শুধুমাত্র ডেমোর জন্য। এই প্রোফাইলগুলো বাস্তব চিকিৎসক নন।'
                  )}
                </p>
              )}
            </div>

            <div className="space-y-3">
              {(psychiatrists.length > 0 ? psychiatrists : SAMPLE_SPECIALISTS).map((doc, idx) => (
                <div
                  key={doc.id}
                  className="rounded-2xl bg-white border border-purple-100 p-4 shadow-sm flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {doc.isSample ? (
                      <div className="w-11 h-11 rounded-full bg-[#EDE2FA] text-[#5E2B97] flex items-center justify-center shrink-0">
                        <User className="w-5 h-5" />
                      </div>
                    ) : (
                      <div
                        className={`w-12 h-12 rounded-full bg-gradient-to-br ${AVATAR_GRADIENTS[idx % 3]} text-white font-bold text-sm flex items-center justify-center shrink-0`}
                      >
                        {initials(doc.full_name)}
                      </div>
                    )}
                    <div className="min-w-0 space-y-0.5">
                      {!doc.isSample && (
                        <p className="text-[10px] font-bold uppercase tracking-wider text-purple-500">
                          {t(lang, 'VERIFIED PROFESSIONAL', 'যাচাইকৃত বিশেষজ্ঞ')} · ৳{doc.fee_bdt}
                        </p>
                      )}
                      <p className="font-extrabold text-base text-[#3E1C71] truncate">{doc.full_name}</p>
                      <p className="text-xs font-bold text-[#240E47]">{doc.specialization}</p>
                      <p className="text-xs text-gray-600">{doc.qualifications}</p>
                      {doc.isSample && <p className="text-xs text-gray-500">Sample Profile</p>}
                      <p className="text-xs font-bold text-[#4A2574] pt-0.5">{doc.consultation_mode}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBookingDoc(doc);
                      setBookingStep('details');
                      setTermsAccepted(false);
                      setBookingError('');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#4B1D84] hover:bg-[#3E1C71] text-white text-xs font-bold shrink-0 transition shadow-sm"
                  >
                    {t(lang, 'Book', 'বুক করুন')}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-purple-50/80 border border-purple-100 text-[11px] text-gray-600 leading-relaxed">
            {t(
              lang,
              'Note: Normal appointment bookings are not an emergency medical service. In immediate danger, call 999 or Kaan Pete Roi (+880 1779-554391).',
              'দ্রষ্টব্য: সাধারণ অ্যাপয়েন্টমেন্ট জরুরি চিকিৎসা সেবা নয়। তাৎক্ষণিক বিপদে ৯৯৯ বা কান পেতে রই (+৮৮০ ১৭৭৯-৫৫৪৩৯১)-এ কল করুন।'
            )}
          </div>
        </div>

        {/* My Appointments */}
        {appointments.length > 0 && (
          <div className="mj-card rounded-3xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#240E47]">
              {t(lang, 'My Consultations', 'আমার পরামর্শসমূহ')}
            </h3>
            {appointments.map((apt) => (
              <div key={apt.id} className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-100">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#240E47]">{apt.doctor_name}</p>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      apt.status === 'confirmed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : apt.status === 'completed'
                        ? 'bg-purple-200 text-[#3E1C71]'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {apt.status} · {apt.payment_status}
                  </span>
                </div>
                <p className="text-[11px] text-gray-600 mt-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-purple-500" />
                  {apt.scheduled_date} at {apt.scheduled_time} ({apt.mode})
                </p>
              </div>
            ))}
          </div>
        )}
          </div>
        </div>
      </div>

      {/* Interactive Booking & Payment Modal (PDF §6.7) */}
      {bookingDoc && (
        <div className="fixed inset-0 z-50 bg-[#1A0838]/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-purple-600">
                  {bookingStep === 'details'
                    ? 'Step 1 of 2 · Appointment Request'
                    : bookingStep === 'payment'
                    ? 'Step 2 of 2 · Terms & Payment'
                    : 'Confirmed'}
                </p>
                <h3 className="font-bold text-base text-[#240E47]">{bookingDoc.full_name}</h3>
                <p className="text-xs text-gray-500">{bookingDoc.qualifications}</p>
              </div>
              <button type="button" onClick={() => setBookingDoc(null)}>
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            {bookingError && (
              <div className="p-3 rounded-xl bg-rose-50 text-xs text-rose-700">{bookingError}</div>
            )}

            {bookingStep === 'details' && (
              <div className="space-y-3">
                <p className="text-xs text-gray-600">{bookingDoc.bio}</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-gray-700">Date</label>
                    <input
                      type="date"
                      value={bookingForm.scheduledDate}
                      onChange={(e) => setBookingForm({ ...bookingForm, scheduledDate: e.target.value })}
                      className="w-full mt-1 px-3 py-2 rounded-xl border border-purple-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-gray-700">Time</label>
                    <select
                      value={bookingForm.scheduledTime}
                      onChange={(e) => setBookingForm({ ...bookingForm, scheduledTime: e.target.value })}
                      className="w-full mt-1 px-3 py-2 rounded-xl border border-purple-200 text-xs"
                    >
                      {['10:00 AM', '11:00 AM', '03:00 PM', '05:30 PM', '08:00 PM'].map((slot) => (
                        <option key={slot}>{slot}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-gray-700">Consultation Mode</label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {['Online', 'In-person'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setBookingForm({ ...bookingForm, mode: m })}
                        className={`py-2 rounded-xl text-xs font-semibold border ${
                          bookingForm.mode === m
                            ? 'bg-purple-100 border-[#5E2B97] text-[#3E1C71]'
                            : 'border-purple-100 text-gray-600'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-gray-700">Notes (optional)</label>
                  <textarea
                    rows={2}
                    value={bookingForm.notes}
                    onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                    placeholder="What would you like to focus on?"
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-purple-200 text-xs"
                  />
                </div>
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-purple-50 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bookingForm.authorizeRecords}
                    onChange={(e) => setBookingForm({ ...bookingForm, authorizeRecords: e.target.checked })}
                    className="mt-0.5 accent-[#5E2B97]"
                  />
                  <span>
                    Authorize this doctor to view my screening report & mood summary (revocable anytime in Profile).
                  </span>
                </label>
                <button
                  type="button"
                  disabled={busy}
                  onClick={createBookingRequest}
                  className="w-full mj-btn-primary py-3 rounded-2xl text-sm font-bold"
                >
                  {busy ? 'Creating request...' : `Continue to Payment (৳${bookingDoc.fee_bdt})`}
                </button>
              </div>
            )}

            {bookingStep === 'payment' && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-100 text-xs space-y-1">
                  <p className="font-bold text-[#3E1C71]">Consultation Fee: ৳{bookingDoc.fee_bdt} BDT</p>
                  <p className="text-gray-600">
                    {bookingForm.scheduledDate} · {bookingForm.scheduledTime} · {bookingForm.mode}
                  </p>
                  <p className="text-[11px] text-purple-700">
                    The doctor will be notified only after you accept the terms and payment is verified.
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-gray-700 mb-1.5">Select Payment Method</p>
                  <div className="grid grid-cols-3 gap-2">
                    {(['bKash', 'Nagad', 'Card'] as const).map((pm) => (
                      <button
                        key={pm}
                        type="button"
                        onClick={() => setPaymentMethod(pm)}
                        className={`py-2.5 rounded-xl text-xs font-bold border ${
                          paymentMethod === pm
                            ? 'bg-[#EDE2FA] border-[#5E2B97] text-[#3E1C71]'
                            : 'border-purple-100 text-gray-600'
                        }`}
                      >
                        {pm}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-gray-50 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 accent-[#5E2B97]"
                  />
                  <span>
                    I accept the Matri-Jotno appointment terms and confirm this consultation booking.
                  </span>
                </label>

                <button
                  type="button"
                  disabled={!termsAccepted || busy}
                  onClick={confirmAndPay}
                  className="w-full mj-btn-primary py-3 rounded-2xl text-sm font-bold"
                >
                  {bookingDoc.isSample
                    ? 'Confirm Demo Booking Preview (No Charge)'
                    : busy
                    ? 'Verifying payment...'
                    : `Pay ৳${bookingDoc.fee_bdt} & Notify Doctor`}
                </button>
              </div>
            )}

            {bookingStep === 'confirmed' && (
              <div className="text-center py-4 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h4 className="font-bold text-lg text-[#240E47]">
                  {bookingDoc.isSample ? 'Demo Booking Preview Confirmed' : 'Consultation Confirmed!'}
                </h4>
                <p className="text-xs text-gray-600">
                  {bookingDoc.isSample
                    ? `Demo only. ${bookingDoc.full_name} is a sample profile and does not represent a real doctor — no payment was charged. Real verified doctors will appear here once approved.`
                    : `Your payment is verified and ${bookingDoc.full_name} has now been notified in the Doctor Portal.`}
                </p>
                <button
                  type="button"
                  onClick={() => setBookingDoc(null)}
                  className="w-full mj-btn-primary py-3 rounded-2xl text-sm font-bold"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </MobileShell>
  );
};

interface ChatMsg {
  id: string;
  sender: 'user' | 'ai';
  content: string;
  crisis_flagged?: number;
  provider?: string;
  model?: string;
  suggestedActions?: Array<{ label: string; path: string }>;
}

interface AIStatusInfo {
  activeProvider: string;
  model: string;
  isLiveAI: boolean;
  privacyNote: string;
}

export const EmotionalCompanionPage: React.FC<{ roleMode: 'mother' | 'father' }> = ({ roleMode }) => {
  const navigate = useNavigate();
  const { user, lang } = useApp();
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [aiStatus, setAiStatus] = useState<AIStatusInfo | null>(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const firstName = (user?.full_name || (roleMode === 'mother' ? 'Aysha' : 'Arif')).split(' ')[0];

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const d = await apiFetch<{ messages: ChatMsg[] }>('/api/chat/history');
        if (mounted && d.messages && d.messages.length > 0) {
          setMessages(d.messages);
          writeLocalCache(`chat_${roleMode}`, d.messages);
          return;
        }
      } catch {
        // fallback to Supabase / localStorage persisted messages
      }
      const restored = await fetchSupabaseChatHistory(roleMode);
      if (mounted && restored.length > 0) setMessages(restored);
    })();
    apiFetch<AIStatusInfo>('/api/chat/status')
      .then(setAiStatus)
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [roleMode]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendText = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setInput('');
    const tempId = `tmp_${Date.now()}`;
    setMessages((prev) => [...prev, { id: tempId, sender: 'user', content: trimmed }]);
    try {
      const res = await apiFetch<{ userMessage: ChatMsg; aiMessage: ChatMsg }>('/api/chat/message', {
        method: 'POST',
        body: JSON.stringify({ content: trimmed, lang }),
      });
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempId),
        res.userMessage,
        res.aiMessage,
      ]);
      syncChatMessageToSupabase({ role: roleMode, sender: 'user', content: trimmed }).catch(() => {});
      syncChatMessageToSupabase({
        role: roleMode,
        sender: 'ai',
        content: res.aiMessage.content,
        crisisFlagged: Boolean(res.aiMessage.crisis_flagged),
      }).catch(() => {});
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
    } finally {
      setSending(false);
    }
  };

  const clearChat = async () => {
    await apiFetch('/api/chat/history', { method: 'DELETE' });
    setMessages([]);
  };

  const quickReplies =
    roleMode === 'mother'
      ? [
          t(lang, 'I feel exhausted', 'আমি খুব ক্লান্ত অনুভব করছি'),
          t(lang, 'A little anxious', 'একটু উদ্বিগ্ন লাগছে'),
          t(lang, 'I just want to talk', 'আমি শুধু কথা বলতে চাই'),
        ]
      : [
          t(lang, 'What is postpartum depression?', 'প্রসবোত্তর বিষণ্ণতা কী?'),
          t(lang, 'How can I help her next?', 'আমি এখন তাকে কীভাবে সাহায্য করতে পারি?'),
          t(lang, 'When should we seek professional support?', 'কখন আমাদের বিশেষজ্ঞের সহায়তা নেওয়া উচিত?'),
        ];

  return (
    <MobileShell
      showBack
      bottomNav={roleMode}
      activeTab={roleMode === 'mother' ? 'home' : 'dashboard'}
      title={roleMode === 'mother' ? 'Matri-Jotno' : 'Matri-Jotno AI for Fathers'}
      maxWidth="medium"
    >
      <div className="px-4 sm:px-6 pt-4 pb-6 flex flex-col min-h-[75vh]">
        {/* Header block matching Figma */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#5E2B97] text-white flex items-center justify-center shadow-mj">
              <Sparkles className="w-6 h-6" />
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white" />
            </div>
            <div>
              <h1 className="font-sans text-lg font-bold text-[#3E1C71]">
                {roleMode === 'mother'
                  ? t(lang, 'Emotional Companion', 'মানসিক সঙ্গী')
                  : t(lang, 'Ask, learn, and support with care', 'জিজ্ঞাসা করুন ও যত্নের সাথে পাশে থাকুন')}
              </h1>
              <p className="text-xs text-emerald-600 font-medium flex items-center gap-1.5 flex-wrap">
                <span>● {t(lang, 'Here to listen · Strictly Private', 'শোনার জন্য পাশে আছি · সম্পূর্ণ গোপন')}</span>
                {aiStatus?.isLiveAI && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                    Live AI · {aiStatus.model} ({aiStatus.activeProvider})
                  </span>
                )}
              </p>
            </div>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={clearChat}
              title="Clear conversation"
              className="p-2 rounded-xl text-gray-400 hover:text-rose-500 hover:bg-white"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Non-diagnostic privacy disclaimer */}
        <div className="p-3 rounded-2xl bg-purple-100/70 border border-purple-200/70 flex items-center gap-2 text-[11px] text-gray-600 mb-4">
          <ShieldCheck className="w-4 h-4 text-[#5E2B97] shrink-0" />
          <span>
            {t(
              lang,
              'AI Companion does not diagnose, prescribe, or replace professional counselling. Your chats remain strictly private.',
              'AI সঙ্গী কোনো রোগ নির্ণয় বা পেশাদার কাউন্সেলিং-এর বিকল্প নয়। আপনার কথোপকথন সম্পূর্ণ গোপন থাকে।'
            )}
          </span>
        </div>

        {/* Message thread */}
        <div className="flex-1 space-y-3 overflow-y-auto mb-4">
          {/* Initial greeting bubble */}
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-purple-100 text-[#5E2B97] flex items-center justify-center shrink-0 mt-1">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div className="mj-card rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-[#240E47] max-w-[85%] leading-relaxed">
              {roleMode === 'mother'
                ? t(
                    lang,
                    `Hi ${firstName}, I'm here with you today. How has your day been feeling?`,
                    `হ্যালো ${firstName}, আজ আমি আপনার পাশে আছি। আপনার দিনটি কেমন যাচ্ছে?`
                  )
                : t(
                    lang,
                    `Hi ${firstName}. I can help you understand postpartum well-being and find gentle ways to support your partner.`,
                    `হ্যালো ${firstName}। প্রসবোত্তর সুস্থতা বুঝতে এবং আপনার সঙ্গীকে কোমলভাবে সহায়তা করার উপায় জানতে আমি সাহায্য করতে পারি।`
                  )}
            </div>
          </div>

          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.sender === 'user' ? 'justify-end' : 'items-start gap-2.5'}`}
            >
              {m.sender === 'ai' && (
                <div className="w-7 h-7 rounded-xl bg-purple-100 text-[#5E2B97] flex items-center justify-center shrink-0 mt-1">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
              )}
              <div
                className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line max-w-[85%] ${
                  m.sender === 'user'
                    ? 'bg-[#5E2B97] text-white rounded-tr-sm'
                    : m.crisis_flagged
                    ? 'bg-rose-50 border-2 border-rose-300 text-rose-950 rounded-tl-sm'
                    : 'mj-card text-[#240E47] rounded-tl-sm'
                }`}
              >
                {m.crisis_flagged === 1 && (
                  <div className="flex items-center gap-1.5 font-bold text-xs text-rose-700 mb-1.5">
                    <AlertTriangle className="w-4 h-4" /> Emergency Support Contacts
                  </div>
                )}
                {m.content}
                {m.suggestedActions && m.suggestedActions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t border-purple-100">
                    {m.suggestedActions.map((act) => (
                      <button
                        key={act.path + act.label}
                        type="button"
                        onClick={() => navigate(act.path)}
                        className="px-3 py-1 rounded-full bg-[#EDE2FA] hover:bg-purple-200 text-[#3E1C71] text-[11px] font-bold inline-flex items-center gap-1 transition"
                      >
                        {act.label} <ArrowRight className="w-3 h-3" />
                      </button>
                    ))}
                  </div>
                )}
                {m.crisis_flagged === 1 && (
                  <div className="flex gap-2 mt-2.5">
                    <a
                      href="tel:999"
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold"
                    >
                      <PhoneCall className="w-3 h-3" /> Call 999
                    </a>
                    <a
                      href="tel:+8801779554391"
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-rose-300 text-rose-700 text-xs font-bold"
                    >
                      Kaan Pete Roi
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex items-center gap-2 text-xs text-purple-500 pl-9">
              {t(lang, 'Listening thoughtfully...', 'মন দিয়ে শুনছি...')}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick replies */}
        <div className="mb-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
            {t(lang, 'QUICK REPLIES', 'দ্রুত উত্তর')}
          </p>
          <div className="flex flex-wrap gap-2">
            {quickReplies.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => sendText(qr)}
                className="px-3.5 py-2 rounded-full bg-white border border-purple-200 text-xs font-medium text-[#3E1C71] hover:bg-purple-50 transition"
              >
                {qr}
              </button>
            ))}
          </div>
        </div>

        {/* Input pill */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendText(input);
          }}
          className="flex items-center gap-2 bg-white rounded-full p-1.5 pl-4 border border-purple-200 shadow-mj"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t(lang, "Share what's on your mind...", 'আপনার মনের কথা লিখুন...')}
            className="flex-1 text-sm bg-transparent focus:outline-none text-[#240E47]"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="w-10 h-10 rounded-full bg-[#4B1D84] text-white flex items-center justify-center disabled:opacity-40"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </form>
      </div>
    </MobileShell>
  );
};

interface CommunityComment {
  id: string;
  displayName: string;
  isAnonymous?: boolean;
  isMine?: boolean;
  avatarUrl?: string | null;
  content: string;
  createdAt: string;
}

interface CommunityPost {
  id: string;
  displayName: string;
  isAnonymous: boolean;
  isMine?: boolean;
  avatarUrl?: string | null;
  category: string;
  badge?: string | null;
  content: string;
  likesCount: number;
  likedByMe: boolean;
  commentsCount: number;
  comments: CommunityComment[];
  createdAt: string;
}

export const CommunityCirclePage: React.FC<{ circle: 'mother' | 'father' }> = ({ circle }) => {
  const { lang } = useApp();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [tab, setTab] = useState<'all' | 'recovery' | 'questions'>('all');
  const [content, setContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(circle === 'mother');
  const [category, setCategory] = useState<'recovery' | 'questions'>('recovery');
  const [posting, setPosting] = useState(false);
  const [openComments, setOpenComments] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentingId, setCommentingId] = useState<string | null>(null);
  const [reportingPostId, setReportingPostId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3200);
  };

  const loadPosts = async () => {
    try {
      const d = await apiFetch<{ posts: CommunityPost[] }>(`/api/community/${circle}`);
      setPosts(d.posts || []);
    } catch (err) {
      showToast('err', err instanceof ApiError ? err.message : 'Could not load community posts.');
    } finally {
      setLoadingPosts(false);
    }
  };

  useEffect(() => {
    setLoadingPosts(true);
    loadPosts();
  }, [circle]);

  const submitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || posting) return;
    setPosting(true);
    try {
      await apiFetch(`/api/community/${circle}`, {
        method: 'POST',
        body: JSON.stringify({
          content: content.trim(),
          isAnonymous,
          category,
          badge:
            category === 'recovery'
              ? circle === 'mother'
                ? 'Recovery milestone'
                : 'Support win'
              : null,
        }),
      });
      setContent('');
      setTab('all');
      await loadPosts();
      showToast('ok', t(lang, 'Your post has been shared with the circle 💜', 'আপনার পোস্ট কমিউনিটিতে শেয়ার করা হয়েছে 💜'));
    } catch (err) {
      showToast('err', err instanceof ApiError ? err.message : 'Could not publish post.');
    } finally {
      setPosting(false);
    }
  };

  const deletePost = async (postId: string) => {
    try {
      await apiFetch(`/api/community/posts/${postId}`, { method: 'DELETE' });
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      showToast('ok', t(lang, 'Post deleted.', 'পোস্ট মুছে ফেলা হয়েছে।'));
    } catch (err) {
      showToast('err', err instanceof ApiError ? err.message : 'Could not delete post.');
    }
  };

  const toggleLike = async (postId: string) => {
    // Optimistic update
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likesCount: Math.max(0, p.likesCount + (p.likedByMe ? -1 : 1)),
            }
          : p
      )
    );
    try {
      await apiFetch(`/api/community/posts/${postId}/like`, { method: 'POST' });
    } catch (err) {
      await loadPosts();
      showToast('err', err instanceof ApiError ? err.message : 'Could not update like.');
    }
  };

  const submitComment = async (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const text = (commentDrafts[postId] || '').trim();
    if (!text || commentingId === postId) return;
    setCommentingId(postId);
    try {
      await apiFetch(`/api/community/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content: text, isAnonymous }),
      });
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
      await loadPosts();
    } catch (err) {
      showToast('err', err instanceof ApiError ? err.message : 'Could not post comment.');
    } finally {
      setCommentingId(null);
    }
  };

  const deleteComment = async (commentId: string) => {
    try {
      await apiFetch(`/api/community/comments/${commentId}`, { method: 'DELETE' });
      await loadPosts();
    } catch (err) {
      showToast('err', err instanceof ApiError ? err.message : 'Could not delete comment.');
    }
  };

  const submitReport = async (postId: string, reason: string) => {
    try {
      const res = await apiFetch<{ message: string }>(`/api/community/posts/${postId}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
      setReportingPostId(null);
      showToast('ok', res.message);
    } catch (err) {
      showToast('err', err instanceof ApiError ? err.message : 'Could not submit report.');
    }
  };

  const visible =
    tab === 'all' ? posts : posts.filter((p) => p.category === tab);

  return (
    <MobileShell
      showBack
      bottomNav={circle}
      activeTab={circle === 'mother' ? 'home' : 'dashboard'}
      title={circle === 'mother' ? 'Matri-Jotno' : 'Dad-to-Dad Community'}
    >
      <div className="px-4 sm:px-6 pt-5 pb-8 space-y-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#784BA8] uppercase">
            {circle === 'mother'
              ? t(lang, 'A SAFE, SUPPORTIVE SPACE', 'একটি নিরাপদ ও সহায়ক পরিসর')
              : t(lang, 'DAD-TO-DAD COMMUNITY', 'বাবাদের কমিউনিটি')}
          </p>
          <h1 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#2E0F66] mt-1">
            {circle === 'mother'
              ? t(lang, 'Motherhood Circle', 'মাদারহুড সার্কেল')
              : t(lang, 'Learn together. Show up together.', 'একসাথে শিখুন। একসাথে পাশে থাকুন।')}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {circle === 'mother'
              ? t(lang, 'Every small recovery milestone deserves to be celebrated.', 'সুস্থতার প্রতিটি ছোট পদক্ষেপ উদযাপনের যোগ্য।')
              : t(lang, 'Share experiences, ask questions, and support other dads.', 'অভিজ্ঞতা ভাগ করুন, প্রশ্ন করুন এবং অন্য বাবাদের সহায়তা করুন।')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
        {/* Composer */}
        <form onSubmit={submitPost} className="mj-card rounded-3xl p-4 space-y-3">
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              circle === 'mother'
                ? t(lang, "What's on your mind?", 'আপনার মনে কী চলছে?')
                : t(lang, 'Share an experience or ask a question...', 'অভিজ্ঞতা শেয়ার করুন বা প্রশ্ন করুন...')
            }
            className="w-full p-3 rounded-2xl bg-purple-50/70 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
          />
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-[#3E1C71] cursor-pointer">
              <ShieldCheck className="w-4 h-4 text-[#5E2B97]" />
              <span>{t(lang, 'Post Anonymously', 'পরিচয় গোপন রেখে পোস্ট করুন')}</span>
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="accent-[#5E2B97] w-4 h-4"
              />
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'recovery' | 'questions')}
              className="text-xs bg-purple-50 border border-purple-200 rounded-xl px-2 py-1 text-[#3E1C71]"
            >
              <option value="recovery">{circle === 'mother' ? 'Recovery' : 'Support Win'}</option>
              <option value="questions">Question</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={!content.trim() || posting}
            className="w-full mj-btn-primary py-2.5 rounded-2xl text-xs font-bold disabled:opacity-50"
          >
            {posting
              ? t(lang, 'Posting...', 'পোস্ট হচ্ছে...')
              : t(lang, 'Post to the community', 'কমিউনিটিতে পোস্ট করুন')}
          </button>
        </form>

        {/* Category Filter Tabs (both Mother & Father circles) */}
        <div className="grid grid-cols-3 bg-purple-100/70 p-1 rounded-2xl text-xs font-semibold">
          {(
            [
              ['all', t(lang, 'All Posts', 'সব পোস্ট')],
              ['recovery', circle === 'mother' ? t(lang, 'Recovery', 'সুস্থতা') : t(lang, 'Support Wins', 'অভিজ্ঞতা')],
              ['questions', t(lang, 'Questions', 'প্রশ্নাবলি')],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`py-2 rounded-xl transition ${
                tab === k ? 'bg-white text-[#3E1C71] shadow-sm' : 'text-gray-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

          </div>

        {/* Posts */}
        <div className="lg:col-span-7 space-y-3">
          {toast && (
            <div
              className={`p-3 rounded-2xl text-xs font-semibold ${
                toast.type === 'ok'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border border-rose-200 text-rose-700'
              }`}
            >
              {toast.text}
            </div>
          )}
          <div className="p-3 rounded-2xl bg-purple-100/70 text-[11px] text-gray-600 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#5E2B97] shrink-0" />
            <span>Peer support only — please never share medication dosages or diagnoses. Flag unsafe posts anytime.</span>
          </div>

          {loadingPosts ? (
            <div className="mj-card rounded-3xl p-8 text-center text-xs text-gray-500">
              {t(lang, 'Loading circle...', 'কমিউনিটি লোড হচ্ছে...')}
            </div>
          ) : visible.length === 0 ? (
            <div className="mj-card rounded-3xl p-8 text-center space-y-2">
              <p className="font-display text-lg font-bold text-[#240E47]">
                {circle === 'mother'
                  ? t(lang, 'A quiet, welcoming circle 💜', 'একটি শান্ত, নিরাপদ কমিউনিটি 💜')
                  : t(lang, 'Start the conversation 💜', 'আলোচনা শুরু করুন 💜')}
              </p>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                {circle === 'mother'
                  ? t(
                      lang,
                      'Be the first to share a gentle reflection, a small win, or a question—anonymously if you prefer.',
                      'প্রথম হিসেবে আপনার মনের কথা, ছোট কোনো সাফল্য বা প্রশ্ন শেয়ার করুন—চাইলে পরিচয় গোপন রেখেই।'
                    )
                  : t(
                      lang,
                      'Be the first dad to share a practical tip, experience, or question to support other fathers.',
                      'অন্য বাবাদের সাহায্য করতে প্রথম হিসেবে আপনার অভিজ্ঞতা বা প্রশ্ন শেয়ার করুন।'
                    )}
              </p>
            </div>
          ) : (
            visible.map((p) => (
              <div key={p.id} className="mj-card rounded-3xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl overflow-hidden bg-purple-100 text-[#5E2B97] font-bold text-sm flex items-center justify-center shrink-0">
                    {p.avatarUrl && !p.isAnonymous ? (
                      <img src={p.avatarUrl} alt={p.displayName} className="w-full h-full object-cover" />
                    ) : (
                      p.displayName[0]
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#240E47] truncate">{p.displayName}</p>
                    <p className="text-[11px] text-gray-400">
                      {p.isAnonymous ? t(lang, 'Anonymous', 'পরিচয় গোপন') : t(lang, 'Community Member', 'সদস্য')}
                      {p.createdAt ? ` · ${String(p.createdAt).slice(0, 10)}` : ''}
                    </p>
                  </div>
                  {p.isMine && (
                    <button
                      type="button"
                      onClick={() => deletePost(p.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      title={t(lang, 'Delete my post', 'আমার পোস্ট মুছুন')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{p.content}</p>
                {p.badge && (
                  <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-[11px] font-semibold">
                    ✦ {p.badge}
                  </span>
                )}
                <div className="pt-2 border-t border-purple-100 flex items-center gap-5 text-xs text-gray-500">
                  <button
                    type="button"
                    onClick={() => toggleLike(p.id)}
                    className={`flex items-center gap-1.5 font-semibold ${
                      p.likedByMe ? 'text-rose-500' : 'hover:text-[#5E2B97]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${p.likedByMe ? 'fill-rose-500' : ''}`} />
                    {p.likesCount}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenComments(openComments === p.id ? null : p.id)}
                    className={`flex items-center gap-1.5 font-semibold ${
                      openComments === p.id ? 'text-[#5E2B97]' : 'hover:text-[#5E2B97]'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4" />
                    {p.commentsCount} {t(lang, 'Comments', 'মন্তব্য')}
                  </button>
                  {!p.isMine && (
                    <button
                      type="button"
                      onClick={() => setReportingPostId(reportingPostId === p.id ? null : p.id)}
                      className="ml-auto flex items-center gap-1 text-[11px] text-gray-400 hover:text-rose-600"
                    >
                      <Flag className="w-3.5 h-3.5" /> Report
                    </button>
                  )}
                </div>

                {reportingPostId === p.id && (
                  <div className="p-3 rounded-2xl bg-rose-50/80 border border-rose-200 space-y-2 text-xs">
                    <p className="font-bold text-rose-800">Report this post for moderator review:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        'Unsolicited medical / medication advice',
                        'Harassment or judgmental language',
                        'Urgent safety / self-harm concern',
                        'Spam or off-topic',
                      ].map((reason) => (
                        <button
                          key={reason}
                          type="button"
                          onClick={() => submitReport(p.id, reason)}
                          className="px-2.5 py-1 rounded-full bg-white border border-rose-200 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          {reason}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {openComments === p.id && (
                  <div className="pt-2 space-y-2 border-t border-purple-100">
                    {p.comments.length === 0 ? (
                      <p className="text-[11px] text-gray-400 px-1">
                        {t(lang, 'No replies yet — write the first kind comment below.', 'এখনো কোনো মন্তব্য নেই — প্রথম সহানুভূতিশীল মন্তব্য লিখুন।')}
                      </p>
                    ) : (
                      p.comments.map((c) => (
                        <div key={c.id} className="p-2.5 rounded-2xl bg-purple-50/70 text-xs flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-bold text-[#3E1C71]">{c.displayName}</p>
                            <p className="text-gray-700 mt-0.5 whitespace-pre-wrap">{c.content}</p>
                          </div>
                          {c.isMine && (
                            <button
                              type="button"
                              onClick={() => deleteComment(c.id)}
                              className="text-gray-400 hover:text-rose-600 p-0.5 shrink-0"
                              title="Delete comment"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                    <form onSubmit={(e) => submitComment(e, p.id)} className="flex gap-2">
                      <input
                        type="text"
                        value={commentDrafts[p.id] || ''}
                        onChange={(e) =>
                          setCommentDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))
                        }
                        placeholder={t(lang, 'Write a kind reply...', 'সহানুভূতিশীল মন্তব্য লিখুন...')}
                        className="flex-1 px-3 py-2 rounded-xl border border-purple-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-purple-300"
                      />
                      <button
                        type="submit"
                        disabled={!(commentDrafts[p.id] || '').trim() || commentingId === p.id}
                        className="px-3 py-2 rounded-xl bg-[#5E2B97] text-white disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
        </div>
      </div>
    </MobileShell>
  );
};
