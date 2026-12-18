import { Router } from 'express';
import { db, generateId } from '../db.js';
import {
  type AuthedRequest,
  logAccess,
  requireAuth,
  requireRole,
  requireVerifiedDoctor,
} from '../auth.js';

const router = Router();
router.use(requireAuth, requireRole('doctor'));

// GET /api/doctor/status (Available even while verification is pending!)
router.get('/status', (req: AuthedRequest, res) => {
  const doctorId = req.user!.userId;
  const profile = db
    .prepare(`
      SELECT u.full_name, u.email, u.phone, dp.*
      FROM users u JOIN doctor_profiles dp ON dp.user_id = u.id
      WHERE u.id = ?
    `)
    .get(doctorId) as Record<string, unknown> | undefined;

  if (!profile) {
    res.status(404).json({ error: 'Doctor profile not found.' });
    return;
  }

  res.json({
    profile: {
      ...profile,
      documents: JSON.parse(String(profile.docs_json || '[]')),
    },
  });
});

// All clinical routes below require APPROVED verification status (PDF §6.2)
router.use(requireVerifiedDoctor);

// GET /api/doctor/dashboard
router.get('/dashboard', (req: AuthedRequest, res) => {
  const doctorId = req.user!.userId;

  const assignedPatients = db
    .prepare(`
      SELECT COUNT(DISTINCT mother_id) as count
      FROM patient_authorizations
      WHERE doctor_id = ? AND status = 'active'
    `)
    .get(doctorId) as { count: number };

  // PDF §6.7: Doctor only sees appointments that have been accepted & paid (doctor_notified = 1)
  const confirmedAppointments = db
    .prepare(`
      SELECT COUNT(*) as count
      FROM appointments
      WHERE doctor_id = ? AND doctor_notified = 1 AND status = 'confirmed'
    `)
    .get(doctorId) as { count: number };

  const completedConsultations = db
    .prepare(`
      SELECT COUNT(*) as count
      FROM appointments
      WHERE doctor_id = ? AND status = 'completed'
    `)
    .get(doctorId) as { count: number };

  const totalRecords = db
    .prepare('SELECT COUNT(*) as count FROM clinical_records WHERE doctor_id = ?')
    .get(doctorId) as { count: number };

  const upcomingAppointments = db
    .prepare(`
      SELECT a.*, u.full_name as patient_name, u.phone as patient_phone, u.blood_type
      FROM appointments a
      JOIN users u ON u.id = a.mother_id
      WHERE a.doctor_id = ? AND a.doctor_notified = 1
      ORDER BY a.created_at DESC
      LIMIT 20
    `)
    .all(doctorId);

  const notifications = db
    .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20')
    .all(doctorId);

  res.json({
    stats: {
      assignedPatients: assignedPatients.count,
      confirmedAppointments: confirmedAppointments.count,
      completedConsultations: completedConsultations.count,
      totalRecords: totalRecords.count,
    },
    upcomingAppointments,
    notifications,
  });
});

// GET /api/doctor/patients (Isolated strictly to this doctor's authorized patients — PDF §6.4)
router.get('/patients', (req: AuthedRequest, res) => {
  const doctorId = req.user!.userId;
  const patients = db
    .prepare(`
      SELECT pa.mother_id, pa.allow_screening, pa.allow_mood_history, pa.granted_at,
             u.full_name, u.age, u.dob, u.phone, u.email, u.blood_type, u.address,
             (SELECT COUNT(*) FROM appointments a WHERE a.mother_id = pa.mother_id AND a.doctor_id = pa.doctor_id AND a.doctor_notified = 1) as appointment_count,
             (SELECT COUNT(*) FROM clinical_records cr WHERE cr.mother_id = pa.mother_id AND cr.doctor_id = pa.doctor_id) as record_count
      FROM patient_authorizations pa
      JOIN users u ON u.id = pa.mother_id
      WHERE pa.doctor_id = ? AND pa.status = 'active'
      ORDER BY pa.granted_at DESC
    `)
    .all(doctorId);

  res.json({ patients });
});

// GET /api/doctor/patients/:motherId/folder
// Strict isolation check + authorization check + audit log (PDF §6.4 & §8.1)
// NEVER exposes chatbot conversations (PDF §8.4)!
router.get('/patients/:motherId/folder', (req: AuthedRequest, res) => {
  const doctorId = req.user!.userId;
  const motherId = String(req.params.motherId);

  const auth = db
    .prepare("SELECT * FROM patient_authorizations WHERE mother_id = ? AND doctor_id = ? AND status = 'active'")
    .get(motherId, doctorId) as Record<string, unknown> | undefined;

  if (!auth) {
    logAccess(doctorId, 'doctor', 'UNAUTHORIZED_PATIENT_FOLDER_ACCESS', 'patient', motherId);
    res.status(403).json({ error: 'You are not authorized to access this patient folder.' });
    return;
  }

  logAccess(doctorId, 'doctor', 'VIEW_PATIENT_FOLDER', 'patient', motherId);

  const patient = db
    .prepare('SELECT id, full_name, age, dob, phone, email, blood_type, address, created_at FROM users WHERE id = ?')
    .get(motherId);

  const screening =
    Number(auth.allow_screening) === 1
      ? db
          .prepare('SELECT id, internal_score, category, self_harm_flag, completed_at FROM screenings WHERE mother_id = ? ORDER BY completed_at DESC LIMIT 1')
          .get(motherId)
      : null;

  const moodHistory =
    Number(auth.allow_mood_history) === 1
      ? db
          .prepare('SELECT id, mood, intensity, log_date, created_at FROM mood_entries WHERE mother_id = ? ORDER BY log_date DESC LIMIT 14')
          .all(motherId)
      : [];

  const appointments = db
    .prepare(`
      SELECT * FROM appointments
      WHERE mother_id = ? AND doctor_id = ? AND doctor_notified = 1
      ORDER BY created_at DESC
    `)
    .all(motherId, doctorId);

  const records = db
    .prepare(`
      SELECT * FROM clinical_records
      WHERE mother_id = ? AND doctor_id = ?
      ORDER BY created_at DESC
    `)
    .all(motherId, doctorId)
    .map((r: Record<string, unknown>) => ({
      ...r,
      details: JSON.parse(String(r.details_json || '{}')),
    }));

  res.json({
    patient,
    permissions: {
      allowScreening: Number(auth.allow_screening) === 1,
      allowMoodHistory: Number(auth.allow_mood_history) === 1,
    },
    screening,
    moodHistory,
    appointments,
    records,
  });
});

// POST /api/doctor/patients/:motherId/records
// PDF §6.5: Only treating verified professional creates/modifies diagnoses, prescriptions, notes, feedback, follow-up.
router.post('/patients/:motherId/records', (req: AuthedRequest, res) => {
  const doctorId = req.user!.userId;
  const motherId = String(req.params.motherId);
  const { recordType, title, details } = req.body || {};

  const auth = db
    .prepare("SELECT id FROM patient_authorizations WHERE mother_id = ? AND doctor_id = ? AND status = 'active'")
    .get(motherId, doctorId);

  if (!auth) {
    res.status(403).json({ error: 'Not authorized for this patient.' });
    return;
  }

  const validTypes = ['diagnosis', 'prescription', 'consultation_note', 'feedback', 'follow_up'];
  if (!validTypes.includes(String(recordType)) || !title) {
    res.status(400).json({ error: 'Valid recordType and title are required.' });
    return;
  }

  const id = generateId('rec');
  db.prepare(`
    INSERT INTO clinical_records (id, mother_id, doctor_id, record_type, title, details_json)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, motherId, doctorId, String(recordType), String(title).trim(), JSON.stringify(details || {}));

  db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, body)
    VALUES (?, ?, 'medical_record', 'New Clinical Document Available', 'Your doctor has added a new care document to your private Matri-Jotno records.')
  `).run(generateId('ntf'), motherId);

  logAccess(doctorId, 'doctor', 'CREATE_CLINICAL_RECORD', String(recordType), id);

  const created = db.prepare('SELECT * FROM clinical_records WHERE id = ?').get(id) as Record<string, unknown>;
  res.status(201).json({
    record: { ...created, details: JSON.parse(String(created.details_json || '{}')) },
  });
});

// PATCH /api/doctor/appointments/:id
router.patch('/appointments/:id', (req: AuthedRequest, res) => {
  const doctorId = req.user!.userId;
  const aptId = String(req.params.id);
  const { status } = req.body || {};

  if (!['confirmed', 'completed', 'cancelled'].includes(String(status))) {
    res.status(400).json({ error: 'Invalid appointment status.' });
    return;
  }

  const apt = db
    .prepare('SELECT * FROM appointments WHERE id = ? AND doctor_id = ? AND doctor_notified = 1')
    .get(aptId, doctorId) as Record<string, unknown> | undefined;

  if (!apt) {
    res.status(404).json({ error: 'Appointment not found.' });
    return;
  }

  db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(String(status), aptId);
  db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, body)
    VALUES (?, ?, 'appointment', 'Consultation Status Updated', ?)
  `).run(
    generateId('ntf'),
    String(apt.mother_id),
    `Your consultation status has been updated to ${String(status)}.`
  );

  const updated = db.prepare('SELECT * FROM appointments WHERE id = ?').get(aptId);
  res.json({ appointment: updated });
});

// PATCH /api/doctor/records/:recordId (Update clinical record — treating doctor only, logged in audit trail)
router.patch('/records/:recordId', (req: AuthedRequest, res) => {
  const doctorId = req.user!.userId;
  const recordId = String(req.params.recordId);
  const { title, details } = req.body || {};

  const existing = db
    .prepare('SELECT * FROM clinical_records WHERE id = ? AND doctor_id = ?')
    .get(recordId, doctorId) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Clinical record not found.' });
    return;
  }

  db.prepare(`
    UPDATE clinical_records SET title = ?, details_json = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    title ? String(title).trim() : String(existing.title),
    details ? JSON.stringify(details) : String(existing.details_json),
    recordId
  );

  logAccess(doctorId, 'doctor', 'UPDATE_CLINICAL_RECORD', String(existing.record_type), recordId);
  const updated = db.prepare('SELECT * FROM clinical_records WHERE id = ?').get(recordId) as Record<string, unknown>;
  res.json({
    record: { ...updated, details: JSON.parse(String(updated.details_json || '{}')) },
  });
});

// POST /api/doctor/patients/:motherId/follow-up-reminder (Privacy-safe reminder — PDF §11)
router.post('/patients/:motherId/follow-up-reminder', (req: AuthedRequest, res) => {
  const doctorId = req.user!.userId;
  const motherId = String(req.params.motherId);
  const auth = db
    .prepare("SELECT id FROM patient_authorizations WHERE mother_id = ? AND doctor_id = ? AND status = 'active'")
    .get(motherId, doctorId);
  if (!auth) {
    res.status(403).json({ error: 'Not authorized for this patient.' });
    return;
  }
  const suggestedDate = String(req.body?.suggestedDate || '').trim();
  db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, body)
    VALUES (?, ?, 'follow_up', 'Professional Follow-Up Reminder', ?)
  `).run(
    generateId('ntf'),
    motherId,
    suggestedDate
      ? `Your Matri-Jotno specialist recommends a gentle follow-up check-in around ${suggestedDate}.`
      : 'Your Matri-Jotno specialist has sent you a gentle follow-up reminder.'
  );
  logAccess(doctorId, 'doctor', 'SEND_FOLLOW_UP_REMINDER', 'patient', motherId);
  res.json({ ok: true });
});

// GET /api/doctor/follow-ups
router.get('/follow-ups', (req: AuthedRequest, res) => {
  const doctorId = req.user!.userId;
  const rows = db
    .prepare(`
      SELECT cr.id, cr.mother_id, cr.record_type, cr.title, cr.details_json, cr.created_at,
             u.full_name as patient_name
      FROM clinical_records cr
      JOIN users u ON u.id = cr.mother_id
      WHERE cr.doctor_id = ? AND cr.record_type IN ('follow_up', 'feedback')
      ORDER BY cr.created_at DESC
      LIMIT 30
    `)
    .all(doctorId)
    .map((r: Record<string, unknown>) => ({
      ...r,
      details: JSON.parse(String(r.details_json || '{}')),
    }));
  res.json({ items: rows });
});

// GET & PATCH /api/doctor/settings (Consultation availability, slots, fee, bio)
router.get('/settings', (req: AuthedRequest, res) => {
  const doctorId = req.user!.userId;
  const profile = db.prepare('SELECT * FROM doctor_profiles WHERE user_id = ?').get(doctorId) as Record<string, unknown>;
  let avail = db.prepare('SELECT * FROM doctor_availability WHERE doctor_id = ?').get(doctorId) as
    | Record<string, unknown>
    | undefined;
  if (!avail) {
    db.prepare('INSERT INTO doctor_availability (doctor_id) VALUES (?)').run(doctorId);
    avail = db.prepare('SELECT * FROM doctor_availability WHERE doctor_id = ?').get(doctorId) as Record<string, unknown>;
  }
  res.json({
    settings: {
      feeBdt: Number(profile.fee_bdt || 1200),
      consultationMode: String(profile.consultation_mode || 'Online / In-person'),
      workplace: String(profile.workplace || ''),
      bio: String(profile.bio || ''),
      availableDays: JSON.parse(String(avail.available_days_json || '[]')),
      timeSlots: JSON.parse(String(avail.time_slots_json || '[]')),
      acceptingNewPatients: Number(avail.accepting_new_patients) === 1,
    },
  });
});

router.patch('/settings', (req: AuthedRequest, res) => {
  const doctorId = req.user!.userId;
  const { feeBdt, consultationMode, workplace, bio, availableDays, timeSlots, acceptingNewPatients } = req.body || {};

  db.prepare(`
    UPDATE doctor_profiles
    SET fee_bdt = ?, consultation_mode = ?, workplace = ?, bio = ?
    WHERE user_id = ?
  `).run(
    Math.max(0, Number(feeBdt) || 1200),
    String(consultationMode || 'Online / In-person'),
    String(workplace || ''),
    String(bio || ''),
    doctorId
  );

  db.prepare(`
    INSERT INTO doctor_availability (doctor_id, available_days_json, time_slots_json, accepting_new_patients, updated_at)
    VALUES (?, ?, ?, ?, datetime('now'))
    ON CONFLICT(doctor_id) DO UPDATE SET
      available_days_json = excluded.available_days_json,
      time_slots_json = excluded.time_slots_json,
      accepting_new_patients = excluded.accepting_new_patients,
      updated_at = datetime('now')
  `).run(
    doctorId,
    JSON.stringify(Array.isArray(availableDays) ? availableDays : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu']),
    JSON.stringify(Array.isArray(timeSlots) ? timeSlots : ['10:00 AM', '11:00 AM', '03:00 PM']),
    acceptingNewPatients === false ? 0 : 1
  );

  logAccess(doctorId, 'doctor', 'UPDATE_AVAILABILITY', 'doctor_profile', doctorId);
  res.json({ ok: true });
});

export default router;
