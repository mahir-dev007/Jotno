import { Router } from 'express';
import { dbAll, dbGet, dbRun, generateId } from '../db.js';
import {
  asyncHandler,
  type AuthedRequest,
  logAccess,
  requireAuth,
  requireRole,
  requireVerifiedDoctor,
} from '../auth.js';

const router = Router();
router.use(requireAuth, requireRole('doctor'));

// GET /api/doctor/status
router.get(
  '/status',
  asyncHandler(async (req: AuthedRequest, res) => {
    const doctorId = req.user!.userId;
    const profile = await dbGet<Record<string, unknown>>(
      `SELECT u.full_name, u.email, u.phone, u.avatar_url, dp.*
       FROM users u JOIN doctor_profiles dp ON dp.user_id = u.id
       WHERE u.id = ?`,
      doctorId
    );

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
  })
);

// All clinical routes below require APPROVED verification status
router.use(requireVerifiedDoctor);

// GET /api/doctor/dashboard
router.get(
  '/dashboard',
  asyncHandler(async (req: AuthedRequest, res) => {
    const doctorId = req.user!.userId;

    const assignedPatients = Number(
      (
        await dbGet<{ count: number | string }>(
          `SELECT COUNT(DISTINCT mother_id) as count
           FROM patient_authorizations
           WHERE doctor_id = ? AND status = 'active'`,
          doctorId
        )
      )?.count || 0
    );

    const confirmedAppointments = Number(
      (
        await dbGet<{ count: number | string }>(
          `SELECT COUNT(*) as count
           FROM appointments
           WHERE doctor_id = ? AND doctor_notified = 1 AND status = 'confirmed'`,
          doctorId
        )
      )?.count || 0
    );

    const completedConsultations = Number(
      (
        await dbGet<{ count: number | string }>(
          `SELECT COUNT(*) as count
           FROM appointments
           WHERE doctor_id = ? AND status = 'completed'`,
          doctorId
        )
      )?.count || 0
    );

    const totalRecords = Number(
      (
        await dbGet<{ count: number | string }>(
          'SELECT COUNT(*) as count FROM clinical_records WHERE doctor_id = ?',
          doctorId
        )
      )?.count || 0
    );

    const upcomingAppointments = await dbAll(
      `SELECT a.*, u.full_name as patient_name, u.phone as patient_phone, u.blood_type
       FROM appointments a
       JOIN users u ON u.id = a.mother_id
       WHERE a.doctor_id = ? AND a.doctor_notified = 1
       ORDER BY a.created_at DESC
       LIMIT 20`,
      doctorId
    );

    const notifications = await dbAll(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
      doctorId
    );

    res.json({
      stats: {
        assignedPatients,
        confirmedAppointments,
        completedConsultations,
        totalRecords,
      },
      upcomingAppointments,
      notifications,
    });
  })
);

// GET /api/doctor/patients
router.get(
  '/patients',
  asyncHandler(async (req: AuthedRequest, res) => {
    const doctorId = req.user!.userId;
    const patients = await dbAll(
      `SELECT pa.mother_id, pa.allow_screening, pa.allow_mood_history, pa.granted_at,
              u.full_name, u.age, u.dob, u.phone, u.email, u.blood_type, u.address, u.avatar_url,
              (SELECT COUNT(*) FROM appointments a WHERE a.mother_id = pa.mother_id AND a.doctor_id = pa.doctor_id AND a.doctor_notified = 1) as appointment_count,
              (SELECT COUNT(*) FROM clinical_records cr WHERE cr.mother_id = pa.mother_id AND cr.doctor_id = pa.doctor_id) as record_count
       FROM patient_authorizations pa
       JOIN users u ON u.id = pa.mother_id
       WHERE pa.doctor_id = ? AND pa.status = 'active'
       ORDER BY pa.granted_at DESC`,
      doctorId
    );

    res.json({ patients });
  })
);

// GET /api/doctor/patients/:motherId/folder
router.get(
  '/patients/:motherId/folder',
  asyncHandler(async (req: AuthedRequest, res) => {
    const doctorId = req.user!.userId;
    const motherId = String(req.params.motherId);

    const auth = await dbGet<Record<string, unknown>>(
      "SELECT * FROM patient_authorizations WHERE mother_id = ? AND doctor_id = ? AND status = 'active'",
      motherId,
      doctorId
    );

    if (!auth) {
      logAccess(doctorId, 'doctor', 'UNAUTHORIZED_PATIENT_FOLDER_ACCESS', 'patient', motherId);
      res.status(403).json({ error: 'You are not authorized to access this patient folder.' });
      return;
    }

    logAccess(doctorId, 'doctor', 'VIEW_PATIENT_FOLDER', 'patient', motherId);

    const patient = await dbGet(
      'SELECT id, full_name, age, dob, phone, email, blood_type, address, avatar_url, created_at FROM users WHERE id = ?',
      motherId
    );

    const screeningRow =
      Number(auth.allow_screening) === 1
        ? await dbGet<Record<string, unknown>>(
            'SELECT id, answers_json, internal_score, category, self_harm_flag, completed_at FROM screenings WHERE mother_id = ? ORDER BY completed_at DESC LIMIT 1',
            motherId
          )
        : null;

    let screening: Record<string, unknown> | null = null;
    if (screeningRow) {
      let parsed: Record<string, unknown> | number[] | null = null;
      try {
        parsed = JSON.parse(String(screeningRow.answers_json || '{}'));
      } catch {
        parsed = null;
      }
      const isObj = parsed && !Array.isArray(parsed) && typeof parsed === 'object';
      const obj = (isObj ? parsed : {}) as Record<string, unknown>;
      const phq9Score =
        typeof obj.phq9Score === 'number'
          ? obj.phq9Score
          : Number(screeningRow.internal_score || 0);
      const severity =
        typeof obj.severity === 'string'
          ? obj.severity
          : phq9Score >= 20
          ? 'severe'
          : phq9Score >= 15
          ? 'moderately_severe'
          : phq9Score >= 10
          ? 'moderate'
          : phq9Score >= 5
          ? 'mild'
          : 'minimal';
      const flags = (obj.flags && typeof obj.flags === 'object' ? obj.flags : {}) as Record<string, unknown>;
      screening = {
        id: screeningRow.id,
        internal_score: phq9Score,
        phq9Score,
        severity,
        category: screeningRow.category,
        self_harm_flag: Number(screeningRow.self_harm_flag || 0),
        selfHarmFlag: Boolean(Number(screeningRow.self_harm_flag) === 1 || flags.selfHarmFlag),
        bipolarFlag: Boolean(flags.bipolarFlag),
        unsafeFlag: Boolean(flags.unsafeFlag),
        functionalDifficulty: typeof obj.functionalDifficulty === 'string' ? obj.functionalDifficulty : null,
        phq9Answers: Array.isArray(obj.phq9Answers) ? obj.phq9Answers : [],
        sections: obj.sections && typeof obj.sections === 'object' ? obj.sections : {},
        completed_at: screeningRow.completed_at,
      };
    }

    const moodHistory =
      Number(auth.allow_mood_history) === 1
        ? await dbAll(
            'SELECT id, mood, intensity, log_date, created_at FROM mood_entries WHERE mother_id = ? ORDER BY log_date DESC LIMIT 14',
            motherId
          )
        : [];

    const appointments = await dbAll(
      `SELECT * FROM appointments
       WHERE mother_id = ? AND doctor_id = ? AND doctor_notified = 1
       ORDER BY created_at DESC`,
      motherId,
      doctorId
    );

    const rawRecords = await dbAll<Record<string, unknown>>(
      `SELECT * FROM clinical_records
       WHERE mother_id = ? AND doctor_id = ?
       ORDER BY created_at DESC`,
      motherId,
      doctorId
    );
    const records = rawRecords.map((r) => ({
      ...r,
      details: JSON.parse(String(r.details_json || '{}')),
    }));

    res.json({
      patient,
      permissions: {
        allowScreening: Number(auth.allow_screening) === 1,
        allowMoodHistory: Number(auth.allow_mood_history) === 1,
      },
      screening: screening || null,
      moodHistory,
      appointments,
      records,
    });
  })
);

// POST /api/doctor/patients/:motherId/records
router.post(
  '/patients/:motherId/records',
  asyncHandler(async (req: AuthedRequest, res) => {
    const doctorId = req.user!.userId;
    const motherId = String(req.params.motherId);
    const { recordType, title, details } = req.body || {};

    const auth = await dbGet(
      "SELECT id FROM patient_authorizations WHERE mother_id = ? AND doctor_id = ? AND status = 'active'",
      motherId,
      doctorId
    );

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
    await dbRun(
      `INSERT INTO clinical_records (id, mother_id, doctor_id, record_type, title, details_json)
       VALUES (?, ?, ?, ?, ?, ?)`,
      id,
      motherId,
      doctorId,
      String(recordType),
      String(title).trim(),
      JSON.stringify(details || {})
    );

    await dbRun(
      `INSERT INTO notifications (id, user_id, type, title, body)
       VALUES (?, ?, 'medical_record', 'New Clinical Document Available', 'Your doctor has added a new care document to your private Matri-Jotno records.')`,
      generateId('ntf'),
      motherId
    );

    logAccess(doctorId, 'doctor', 'CREATE_CLINICAL_RECORD', String(recordType), id);

    const created = (await dbGet<Record<string, unknown>>('SELECT * FROM clinical_records WHERE id = ?', id))!;
    res.status(201).json({
      record: { ...created, details: JSON.parse(String(created.details_json || '{}')) },
    });
  })
);

// PATCH /api/doctor/appointments/:id
router.patch(
  '/appointments/:id',
  asyncHandler(async (req: AuthedRequest, res) => {
    const doctorId = req.user!.userId;
    const aptId = String(req.params.id);
    const { status } = req.body || {};

    if (!['confirmed', 'completed', 'cancelled'].includes(String(status))) {
      res.status(400).json({ error: 'Invalid appointment status.' });
      return;
    }

    const apt = await dbGet<Record<string, unknown>>(
      'SELECT * FROM appointments WHERE id = ? AND doctor_id = ? AND doctor_notified = 1',
      aptId,
      doctorId
    );

    if (!apt) {
      res.status(404).json({ error: 'Appointment not found.' });
      return;
    }

    await dbRun('UPDATE appointments SET status = ? WHERE id = ?', String(status), aptId);
    await dbRun(
      `INSERT INTO notifications (id, user_id, type, title, body)
       VALUES (?, ?, 'appointment', 'Consultation Status Updated', ?)`,
      generateId('ntf'),
      String(apt.mother_id),
      `Your consultation status has been updated to ${String(status)}.`
    );

    const updated = await dbGet('SELECT * FROM appointments WHERE id = ?', aptId);
    res.json({ appointment: updated });
  })
);

// PATCH /api/doctor/records/:recordId
router.patch(
  '/records/:recordId',
  asyncHandler(async (req: AuthedRequest, res) => {
    const doctorId = req.user!.userId;
    const recordId = String(req.params.recordId);
    const { title, details } = req.body || {};

    const existing = await dbGet<Record<string, unknown>>(
      'SELECT * FROM clinical_records WHERE id = ? AND doctor_id = ?',
      recordId,
      doctorId
    );
    if (!existing) {
      res.status(404).json({ error: 'Clinical record not found.' });
      return;
    }

    await dbRun(
      `UPDATE clinical_records SET title = ?, details_json = ?, updated_at = datetime('now')
       WHERE id = ?`,
      title ? String(title).trim() : String(existing.title),
      details ? JSON.stringify(details) : String(existing.details_json),
      recordId
    );

    logAccess(doctorId, 'doctor', 'UPDATE_CLINICAL_RECORD', String(existing.record_type), recordId);
    const updated = (await dbGet<Record<string, unknown>>(
      'SELECT * FROM clinical_records WHERE id = ?',
      recordId
    ))!;
    res.json({
      record: { ...updated, details: JSON.parse(String(updated.details_json || '{}')) },
    });
  })
);

// POST /api/doctor/patients/:motherId/follow-up-reminder
router.post(
  '/patients/:motherId/follow-up-reminder',
  asyncHandler(async (req: AuthedRequest, res) => {
    const doctorId = req.user!.userId;
    const motherId = String(req.params.motherId);
    const auth = await dbGet(
      "SELECT id FROM patient_authorizations WHERE mother_id = ? AND doctor_id = ? AND status = 'active'",
      motherId,
      doctorId
    );
    if (!auth) {
      res.status(403).json({ error: 'Not authorized for this patient.' });
      return;
    }
    const suggestedDate = String(req.body?.suggestedDate || '').trim();
    await dbRun(
      `INSERT INTO notifications (id, user_id, type, title, body)
       VALUES (?, ?, 'follow_up', 'Professional Follow-Up Reminder', ?)`,
      generateId('ntf'),
      motherId,
      suggestedDate
        ? `Your Matri-Jotno specialist recommends a gentle follow-up check-in around ${suggestedDate}.`
        : 'Your Matri-Jotno specialist has sent you a gentle follow-up reminder.'
    );
    logAccess(doctorId, 'doctor', 'SEND_FOLLOW_UP_REMINDER', 'patient', motherId);
    res.json({ ok: true });
  })
);

// GET /api/doctor/follow-ups
router.get(
  '/follow-ups',
  asyncHandler(async (req: AuthedRequest, res) => {
    const doctorId = req.user!.userId;
    const rawRows = await dbAll<Record<string, unknown>>(
      `SELECT cr.id, cr.mother_id, cr.record_type, cr.title, cr.details_json, cr.created_at,
              u.full_name as patient_name
       FROM clinical_records cr
       JOIN users u ON u.id = cr.mother_id
       WHERE cr.doctor_id = ? AND cr.record_type IN ('follow_up', 'feedback')
       ORDER BY cr.created_at DESC
       LIMIT 30`,
      doctorId
    );
    const rows = rawRows.map((r) => ({
      ...r,
      details: JSON.parse(String(r.details_json || '{}')),
    }));
    res.json({ items: rows });
  })
);

// GET & PATCH /api/doctor/settings
router.get(
  '/settings',
  asyncHandler(async (req: AuthedRequest, res) => {
    const doctorId = req.user!.userId;
    const profile = (await dbGet<Record<string, unknown>>(
      'SELECT * FROM doctor_profiles WHERE user_id = ?',
      doctorId
    ))!;
    let avail = await dbGet<Record<string, unknown>>(
      'SELECT * FROM doctor_availability WHERE doctor_id = ?',
      doctorId
    );
    if (!avail) {
      await dbRun('INSERT INTO doctor_availability (doctor_id) VALUES (?) ON CONFLICT DO NOTHING', doctorId);
      avail = (await dbGet<Record<string, unknown>>(
        'SELECT * FROM doctor_availability WHERE doctor_id = ?',
        doctorId
      ))!;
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
  })
);

router.patch(
  '/settings',
  asyncHandler(async (req: AuthedRequest, res) => {
    const doctorId = req.user!.userId;
    const { feeBdt, consultationMode, workplace, bio, availableDays, timeSlots, acceptingNewPatients } =
      req.body || {};

    await dbRun(
      `UPDATE doctor_profiles
       SET fee_bdt = ?, consultation_mode = ?, workplace = ?, bio = ?
       WHERE user_id = ?`,
      Math.max(0, Number(feeBdt) || 1200),
      String(consultationMode || 'Online / In-person'),
      String(workplace || ''),
      String(bio || ''),
      doctorId
    );

    const daysJson = JSON.stringify(Array.isArray(availableDays) ? availableDays : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu']);
    const slotsJson = JSON.stringify(Array.isArray(timeSlots) ? timeSlots : ['10:00 AM', '11:00 AM', '03:00 PM']);
    const accepting = acceptingNewPatients === false ? 0 : 1;

    const existingAvail = await dbGet(
      'SELECT doctor_id FROM doctor_availability WHERE doctor_id = ?',
      doctorId
    );
    if (existingAvail) {
      await dbRun(
        `UPDATE doctor_availability
         SET available_days_json = ?, time_slots_json = ?, accepting_new_patients = ?, updated_at = datetime('now')
         WHERE doctor_id = ?`,
        daysJson,
        slotsJson,
        accepting,
        doctorId
      );
    } else {
      await dbRun(
        `INSERT INTO doctor_availability (doctor_id, available_days_json, time_slots_json, accepting_new_patients, updated_at)
         VALUES (?, ?, ?, ?, datetime('now'))`,
        doctorId,
        daysJson,
        slotsJson,
        accepting
      );
    }

    logAccess(doctorId, 'doctor', 'UPDATE_AVAILABILITY', 'doctor_profile', doctorId);
    res.json({ ok: true });
  })
);

export default router;
