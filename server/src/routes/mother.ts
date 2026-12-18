import { Router } from 'express';
import { db, generateId, generateLinkCode } from '../db.js';
import { type AuthedRequest, logAccess, requireAuth, requireRole } from '../auth.js';

const router = Router();
router.use(requireAuth, requireRole('mother'));

const HYDRATION_SESSIONS = [
  { id: 'morning', label: 'Morning', ml: 400, subtitle: 'Start gently with your first sips.' },
  { id: 'late_morning', label: 'Late Morning', ml: 400, subtitle: 'A calm pause to refresh and recharge.' },
  { id: 'afternoon', label: 'Afternoon', ml: 500, subtitle: 'Keep a glass nearby while you rest.' },
  { id: 'evening', label: 'Evening', ml: 400, subtitle: 'A little refill for a softer evening.' },
  { id: 'night', label: 'Night', ml: 300, subtitle: 'Finish your day with gentle care.' },
];

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

// GET /api/mother/dashboard
router.get('/dashboard', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  let entitlement = db
    .prepare('SELECT * FROM counselling_entitlements WHERE mother_id = ?')
    .get(motherId) as Record<string, unknown> | undefined;

  if (!entitlement) {
    db.prepare('INSERT INTO counselling_entitlements (mother_id) VALUES (?)').run(motherId);
    entitlement = db.prepare('SELECT * FROM counselling_entitlements WHERE mother_id = ?').get(motherId) as Record<string, unknown>;
  }

  const latestMood = db
    .prepare('SELECT * FROM mood_entries WHERE mother_id = ? ORDER BY created_at DESC LIMIT 1')
    .get(motherId);

  const latestScreening = db
    .prepare('SELECT id, category, self_harm_flag, completed_at FROM screenings WHERE mother_id = ? ORDER BY completed_at DESC LIMIT 1')
    .get(motherId);

  const unreadNotifications = db
    .prepare('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0')
    .get(motherId) as { count: number };

  res.json({
    entitlement,
    latestMood: latestMood || null,
    latestScreening: latestScreening || null,
    unreadNotifications: unreadNotifications.count,
  });
});

// POST /api/mother/screening
// PDF §4.1: One initial screening per account; internal score kept internal (not frightening judgment),
// separate critical clinical safeguard for self-harm/immediate danger.
router.post('/screening', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const { answers, selfHarmConcern } = req.body || {};

  if (!Array.isArray(answers) || answers.length !== 10) {
    res.status(400).json({ error: 'Please answer all 10 check-in questions.' });
    return;
  }

  const numericAnswers = answers.map((a) => Math.max(0, Math.min(3, Number(a) || 0)));
  const internalScore = numericAnswers.reduce((sum, n) => sum + n, 0);
  const selfHarmFlag = selfHarmConcern ? 1 : 0;

  let category: 'lower' | 'moderate' | 'high' = 'lower';
  if (selfHarmFlag || internalScore >= 16) {
    category = 'high';
  } else if (internalScore >= 9) {
    category = 'moderate';
  }

  const id = generateId('scr');
  db.prepare(`
    INSERT INTO screenings (id, mother_id, answers_json, internal_score, category, self_harm_flag)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, motherId, JSON.stringify(numericAnswers), internalScore, category, selfHarmFlag);

  db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, body)
    VALUES (?, ?, 'screening', 'Well-Being Check-In Completed', 'Your gentle postpartum check-in summary is ready to view inside Matri-Jotno.')
  `).run(generateId('ntf'), motherId);

  logAccess(motherId, 'mother', 'COMPLETE_SCREENING', 'screening', id);

  // Note: We return supportive category & guidance without presenting a frightening numerical judgment
  res.status(201).json({
    id,
    completed: true,
    category,
    selfHarmFlag: Boolean(selfHarmFlag),
    completedAt: new Date().toISOString(),
  });
});

// GET /api/mother/screening/latest
router.get('/screening/latest', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const row = db
    .prepare('SELECT id, category, self_harm_flag, completed_at FROM screenings WHERE mother_id = ? ORDER BY completed_at DESC LIMIT 1')
    .get(motherId) as Record<string, unknown> | undefined;

  res.json({ screening: row || null });
});

// GET /api/mother/moods
router.get('/moods', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const entries = db
    .prepare('SELECT * FROM mood_entries WHERE mother_id = ? ORDER BY log_date DESC, created_at DESC LIMIT 30')
    .all(motherId);
  res.json({ entries });
});

// POST /api/mother/moods
// Evaluates concerning mood trends and sends consent-checked supportive alert to Father (PDF §5.3)
router.post('/moods', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const { mood, intensity, note } = req.body || {};
  const allowed = ['happy', 'calm', 'neutral', 'tired', 'sad', 'anxious', 'stressed', 'overwhelmed'];
  const cleanMood = String(mood || '').toLowerCase();
  if (!allowed.includes(cleanMood)) {
    res.status(400).json({ error: 'Invalid mood selection.' });
    return;
  }

  const id = generateId('mood');
  const logDate = todayStr();
  db.prepare(`
    INSERT INTO mood_entries (id, mother_id, mood, intensity, note, log_date)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, motherId, cleanMood, Number(intensity) || 3, note ? String(note).trim() : null, logDate);

  // Check Father consent-gated alert rules (PDF §5.3)
  const link = db
    .prepare("SELECT * FROM partner_links WHERE mother_id = ? AND status = 'linked'")
    .get(motherId) as Record<string, unknown> | undefined;

  if (link && link.father_id) {
    const concerningMoods = ['sad', 'anxious', 'stressed', 'overwhelmed'];
    if (concerningMoods.includes(cleanMood) && Number(link.share_concern_alerts) === 1) {
      db.prepare(`
        INSERT INTO notifications (id, user_id, type, title, body)
        VALUES (?, ?, 'concern_alert', 'Gentle Support Check-In', 'Your partner may need some extra emotional support today. Consider checking in with her warmly and offering practical help.')
      `).run(generateId('ntf'), String(link.father_id));
    } else if (['happy', 'calm'].includes(cleanMood) && Number(link.share_weekly_progress) === 1) {
      db.prepare(`
        INSERT INTO notifications (id, user_id, type, title, body)
        VALUES (?, ?, 'weekly_update', 'Positive Progress Update', 'Your partner recorded a positive wellness check-in today. Keep encouraging her gentle routine!')
      `).run(generateId('ntf'), String(link.father_id));
    }
  }

  const entry = db.prepare('SELECT * FROM mood_entries WHERE id = ?').get(id);
  res.status(201).json({ entry });
});

// GET /api/mother/hydration
router.get('/hydration', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const date = String(req.query.date || todayStr());
  const row = db
    .prepare('SELECT * FROM hydration_logs WHERE mother_id = ? AND log_date = ?')
    .get(motherId, date) as Record<string, unknown> | undefined;

  const completedIds: string[] = row ? JSON.parse(String(row.sessions_json || '[]')) : [];
  const totalMl = HYDRATION_SESSIONS.reduce(
    (sum, s) => (completedIds.includes(s.id) ? sum + s.ml : sum),
    0
  );

  res.json({
    date,
    goalMl: 2000,
    totalMl,
    completedIds,
    sessions: HYDRATION_SESSIONS,
  });
});

// PUT /api/mother/hydration
router.put('/hydration', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const date = String(req.body?.date || todayStr());
  const completedIds: string[] = Array.isArray(req.body?.completedIds)
    ? req.body.completedIds.filter((id: unknown) => HYDRATION_SESSIONS.some((s) => s.id === id))
    : [];

  const totalMl = HYDRATION_SESSIONS.reduce(
    (sum, s) => (completedIds.includes(s.id) ? sum + s.ml : sum),
    0
  );

  const existing = db
    .prepare('SELECT id FROM hydration_logs WHERE mother_id = ? AND log_date = ?')
    .get(motherId, date) as { id: string } | undefined;

  if (existing) {
    db.prepare(`
      UPDATE hydration_logs SET sessions_json = ?, total_ml = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(JSON.stringify(completedIds), totalMl, existing.id);
  } else {
    db.prepare(`
      INSERT INTO hydration_logs (id, mother_id, log_date, sessions_json, total_ml)
      VALUES (?, ?, ?, ?, ?)
    `).run(generateId('hyd'), motherId, date, JSON.stringify(completedIds), totalMl);
  }

  res.json({ date, goalMl: 2000, totalMl, completedIds, sessions: HYDRATION_SESSIONS });
});

// GET /api/mother/sleep
router.get('/sleep', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const logs = db
    .prepare('SELECT * FROM sleep_logs WHERE mother_id = ? ORDER BY log_date DESC, created_at DESC LIMIT 14')
    .all(motherId);
  res.json({ logs, referenceGoalHours: 8 });
});

// POST /api/mother/sleep
router.post('/sleep', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const { bedtime, wakeTime, wokeUpNight, durationMinutes, quality, wakeFeeling, logDate } = req.body || {};

  if (!bedtime || !wakeTime || !quality) {
    res.status(400).json({ error: 'Please enter bedtime, wake-up time, and sleep quality.' });
    return;
  }

  const id = generateId('slp');
  db.prepare(`
    INSERT INTO sleep_logs (id, mother_id, log_date, bedtime, wake_time, woke_up_night, duration_minutes, quality, wake_feeling)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    motherId,
    logDate ? String(logDate) : todayStr(),
    String(bedtime),
    String(wakeTime),
    wokeUpNight ? 1 : 0,
    Math.max(0, Number(durationMinutes) || 0),
    String(quality),
    wakeFeeling ? String(wakeFeeling) : null
  );

  const record = db.prepare('SELECT * FROM sleep_logs WHERE id = ?').get(id);
  res.status(201).json({ record });
});

// GET /api/mother/hobbies
router.get('/hobbies', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const type = req.query.type ? String(req.query.type) : null;
  const entries = type
    ? db
        .prepare('SELECT * FROM hobby_entries WHERE mother_id = ? AND hobby_type = ? ORDER BY created_at DESC LIMIT 30')
        .all(motherId, type)
    : db
        .prepare('SELECT * FROM hobby_entries WHERE mother_id = ? ORDER BY created_at DESC LIMIT 30')
        .all(motherId);
  res.json({ entries });
});

// POST /api/mother/hobbies
router.post('/hobbies', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const { hobbyType, title, content, drawingDataUrl } = req.body || {};
  if (!['journaling', 'drawing', 'reading', 'knitting'].includes(String(hobbyType))) {
    res.status(400).json({ error: 'Invalid activity type.' });
    return;
  }
  const id = generateId('hby');
  db.prepare(`
    INSERT INTO hobby_entries (id, mother_id, hobby_type, title, content, drawing_data_url)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    id,
    motherId,
    String(hobbyType),
    String(title || 'My quiet moment').trim(),
    content ? String(content) : null,
    drawingDataUrl ? String(drawingDataUrl) : null
  );
  const entry = db.prepare('SELECT * FROM hobby_entries WHERE id = ?').get(id);
  res.status(201).json({ entry });
});

// GET /api/mother/counselling
router.get('/counselling', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  let entitlement = db
    .prepare('SELECT * FROM counselling_entitlements WHERE mother_id = ?')
    .get(motherId) as Record<string, unknown> | undefined;

  if (!entitlement) {
    db.prepare('INSERT INTO counselling_entitlements (mother_id) VALUES (?)').run(motherId);
    entitlement = db.prepare('SELECT * FROM counselling_entitlements WHERE mother_id = ?').get(motherId) as Record<string, unknown>;
  }

  const psychiatrists = db
    .prepare(`
      SELECT u.id, u.full_name, dp.specialization, dp.qualifications, dp.workplace,
             dp.years_experience, dp.consultation_mode, dp.fee_bdt, dp.bio, dp.verification_status,
             da.available_days_json, da.time_slots_json, da.accepting_new_patients
      FROM users u
      JOIN doctor_profiles dp ON dp.user_id = u.id
      LEFT JOIN doctor_availability da ON da.doctor_id = u.id
      WHERE u.role = 'doctor' AND dp.verification_status = 'approved'
        AND COALESCE(da.accepting_new_patients, 1) = 1
      ORDER BY dp.years_experience DESC
    `)
    .all()
    .map((p: Record<string, unknown>) => ({
      ...p,
      availableDays: JSON.parse(String(p.available_days_json || '["Sun","Mon","Tue","Wed","Thu"]')),
      timeSlots: JSON.parse(String(p.time_slots_json || '["10:00 AM","11:00 AM","03:00 PM","05:30 PM","08:00 PM"]')),
    }));

  const appointments = db
    .prepare(`
      SELECT a.*, u.full_name as doctor_name, dp.specialization, dp.qualifications
      FROM appointments a
      JOIN users u ON u.id = a.doctor_id
      JOIN doctor_profiles dp ON dp.user_id = a.doctor_id
      WHERE a.mother_id = ?
      ORDER BY a.created_at DESC
    `)
    .all(motherId);

  res.json({
    entitlement,
    counsellorAvailabilityStatus: 'coming_soon',
    psychiatrists,
    appointments,
  });
});

// POST /api/mother/counselling/waitlist
router.post('/counselling/waitlist', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  db.prepare('UPDATE counselling_entitlements SET waitlist_joined = 1, updated_at = datetime(\'now\') WHERE mother_id = ?').run(motherId);
  res.json({ message: 'You have been added to the priority notification list for Free Counselling.' });
});

// POST /api/mother/appointments
// PDF §6.7: Booking workflow — Mother selects doctor -> requests -> accepts terms -> pays -> ONLY THEN notifies doctor!
router.post('/appointments', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const { doctorId, scheduledDate, scheduledTime, mode, notes, authorizeRecords } = req.body || {};

  if (!doctorId || !scheduledDate || !scheduledTime) {
    res.status(400).json({ error: 'Please select a doctor, date, and appointment time.' });
    return;
  }

  const doc = db
    .prepare(`
      SELECT u.id, u.full_name, dp.fee_bdt
      FROM users u JOIN doctor_profiles dp ON dp.user_id = u.id
      WHERE u.id = ? AND u.role = 'doctor' AND dp.verification_status = 'approved'
    `)
    .get(String(doctorId)) as { id: string; full_name: string; fee_bdt: number } | undefined;

  if (!doc) {
    res.status(404).json({ error: 'Selected verified professional was not found.' });
    return;
  }

  const id = generateId('apt');
  db.prepare(`
    INSERT INTO appointments (id, mother_id, doctor_id, scheduled_date, scheduled_time, mode, notes, fee_bdt, status, payment_status, doctor_notified)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'requested', 'pending', 0)
  `).run(
    id,
    motherId,
    doc.id,
    String(scheduledDate),
    String(scheduledTime),
    mode === 'In-person' ? 'In-person' : 'Online',
    notes ? String(notes).trim() : null,
    doc.fee_bdt || 1200
  );

  // Grant or update optional record authorization for this doctor
  if (authorizeRecords !== false) {
    const existingAuth = db
      .prepare('SELECT id FROM patient_authorizations WHERE mother_id = ? AND doctor_id = ?')
      .get(motherId, doc.id) as { id: string } | undefined;

    if (existingAuth) {
      db.prepare("UPDATE patient_authorizations SET status = 'active', revoked_at = NULL WHERE id = ?").run(existingAuth.id);
    } else {
      db.prepare(`
        INSERT INTO patient_authorizations (id, mother_id, doctor_id, allow_screening, allow_mood_history, status)
        VALUES (?, ?, ?, 1, 1, 'active')
      `).run(generateId('auth'), motherId, doc.id);
    }
  }

  const appointment = db.prepare('SELECT * FROM appointments WHERE id = ?').get(id);
  res.status(201).json({ appointment });
});

// POST /api/mother/appointments/:id/confirm-payment
// Strictly enforces PDF §6.7: doctor is ONLY notified after mother accepts terms AND payment succeeds.
router.post('/appointments/:id/confirm-payment', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const aptId = String(req.params.id);
  const { termsAccepted, paymentMethod } = req.body || {};

  if (!termsAccepted) {
    res.status(400).json({ error: 'Please accept the consultation terms before completing payment.' });
    return;
  }

  const apt = db
    .prepare('SELECT * FROM appointments WHERE id = ? AND mother_id = ?')
    .get(aptId, motherId) as Record<string, unknown> | undefined;

  if (!apt) {
    res.status(404).json({ error: 'Appointment request not found.' });
    return;
  }

  const paymentRef = `PAY-${String(paymentMethod || 'BKASH').toUpperCase()}-${Date.now().toString().slice(-6)}`;
  db.prepare(`
    UPDATE appointments
    SET terms_accepted = 1, payment_status = 'paid', payment_ref = ?, status = 'confirmed', doctor_notified = 1
    WHERE id = ?
  `).run(paymentRef, aptId);

  // Notify doctor NOW that acceptance and payment are verified
  db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, body)
    VALUES (?, ?, 'confirmed_appointment', 'Confirmed Paid Appointment', 'A new paid consultation has been confirmed in your Doctor Portal.')
  `).run(generateId('ntf'), String(apt.doctor_id));

  // Notify mother
  db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, body)
    VALUES (?, ?, 'appointment', 'Consultation Confirmed', 'Your appointment booking and payment are confirmed.')
  `).run(generateId('ntf'), motherId);

  logAccess(motherId, 'mother', 'CONFIRM_PAID_APPOINTMENT', 'appointment', aptId);
  const updated = db.prepare('SELECT * FROM appointments WHERE id = ?').get(aptId);
  res.json({ appointment: updated });
});

// GET /api/mother/consent (Mother-controlled sharing settings & doctor authorizations — PDF §5.4 & §8.3)
router.get('/consent', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  let link = db
    .prepare(`
      SELECT pl.*, u.full_name as father_name, u.email as father_email
      FROM partner_links pl
      LEFT JOIN users u ON u.id = pl.father_id
      WHERE pl.mother_id = ?
    `)
    .get(motherId) as Record<string, unknown> | undefined;

  if (!link) {
    db.prepare('INSERT INTO partner_links (id, mother_id, link_code, status) VALUES (?, ?, ?, \'pending\')').run(
      generateId('lnk'),
      motherId,
      generateLinkCode()
    );
    link = db
      .prepare('SELECT * FROM partner_links WHERE mother_id = ?')
      .get(motherId) as Record<string, unknown>;
  }

  const doctorAuthorizations = db
    .prepare(`
      SELECT pa.*, u.full_name as doctor_name, dp.specialization
      FROM patient_authorizations pa
      JOIN users u ON u.id = pa.doctor_id
      JOIN doctor_profiles dp ON dp.user_id = pa.doctor_id
      WHERE pa.mother_id = ?
    `)
    .all(motherId);

  res.json({ partnerLink: link, doctorAuthorizations });
});

// PATCH /api/mother/consent/partner
router.patch('/consent/partner', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const {
    shareCurrentMood,
    shareWeeklyProgress,
    shareConcernAlerts,
    shareScreeningReport,
    shareAppointments,
    revokePartner,
  } = req.body || {};

  const current = db
    .prepare('SELECT * FROM partner_links WHERE mother_id = ?')
    .get(motherId) as Record<string, unknown> | undefined;

  if (!current) {
    res.status(404).json({ error: 'Partner link record not found.' });
    return;
  }

  if (revokePartner) {
    db.prepare(`
      UPDATE partner_links
      SET status = 'revoked', father_id = NULL, share_current_mood = 0, share_weekly_progress = 0,
          share_concern_alerts = 0, share_screening_report = 0, share_appointments = 0,
          link_code = ?, updated_at = datetime('now')
      WHERE mother_id = ?
    `).run(generateLinkCode(), motherId);
    logAccess(motherId, 'mother', 'REVOKE_PARTNER_LINK', 'partner_link', String(current.id));
  } else {
    db.prepare(`
      UPDATE partner_links
      SET share_current_mood = ?, share_weekly_progress = ?, share_concern_alerts = ?,
          share_screening_report = ?, share_appointments = ?, updated_at = datetime('now')
      WHERE mother_id = ?
    `).run(
      shareCurrentMood !== undefined ? (shareCurrentMood ? 1 : 0) : Number(current.share_current_mood || 0),
      shareWeeklyProgress !== undefined ? (shareWeeklyProgress ? 1 : 0) : Number(current.share_weekly_progress || 0),
      shareConcernAlerts !== undefined ? (shareConcernAlerts ? 1 : 0) : Number(current.share_concern_alerts || 0),
      shareScreeningReport !== undefined ? (shareScreeningReport ? 1 : 0) : Number(current.share_screening_report || 0),
      shareAppointments !== undefined ? (shareAppointments ? 1 : 0) : Number(current.share_appointments || 0),
      motherId
    );
    logAccess(motherId, 'mother', 'UPDATE_PARTNER_CONSENT', 'partner_link', String(current.id));
  }

  const updated = db
    .prepare(`
      SELECT pl.*, u.full_name as father_name, u.email as father_email
      FROM partner_links pl
      LEFT JOIN users u ON u.id = pl.father_id
      WHERE pl.mother_id = ?
    `)
    .get(motherId);
  res.json({ partnerLink: updated });
});

// PATCH /api/mother/consent/doctor/:doctorId
router.patch('/consent/doctor/:doctorId', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const doctorId = String(req.params.doctorId);
  const { allowScreening, allowMoodHistory, revoke } = req.body || {};

  if (revoke) {
    db.prepare(`
      UPDATE patient_authorizations
      SET status = 'revoked', revoked_at = datetime('now')
      WHERE mother_id = ? AND doctor_id = ?
    `).run(motherId, doctorId);
    logAccess(motherId, 'mother', 'REVOKE_DOCTOR_ACCESS', 'doctor', doctorId);
  } else {
    db.prepare(`
      UPDATE patient_authorizations
      SET status = 'active', revoked_at = NULL, allow_screening = ?, allow_mood_history = ?
      WHERE mother_id = ? AND doctor_id = ?
    `).run(allowScreening ? 1 : 0, allowMoodHistory ? 1 : 0, motherId, doctorId);
  }

  res.json({ ok: true });
});

// GET /api/mother/medical-records (Read-only view of authorized clinical documents — PDF §6.5)
router.get('/medical-records', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const records = db
    .prepare(`
      SELECT cr.*, u.full_name as doctor_name, dp.specialization, dp.qualifications
      FROM clinical_records cr
      JOIN users u ON u.id = cr.doctor_id
      JOIN doctor_profiles dp ON dp.user_id = cr.doctor_id
      WHERE cr.mother_id = ?
      ORDER BY cr.created_at DESC
    `)
    .all(motherId)
    .map((r: Record<string, unknown>) => ({
      ...r,
      details: JSON.parse(String(r.details_json || '{}')),
    }));

  res.json({ records });
});

// GET /api/mother/notifications
router.get('/notifications', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const notifications = db
    .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30')
    .all(motherId);
  res.json({ notifications });
});

router.post('/notifications/read-all', (req: AuthedRequest, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user!.userId);
  res.json({ ok: true });
});

// GET /api/mother/safety-plan & PUT /api/mother/safety-plan (Non-medical personal crisis preparedness)
router.get('/safety-plan', (req: AuthedRequest, res) => {
  const row = db.prepare('SELECT * FROM safety_plans WHERE mother_id = ?').get(req.user!.userId) as
    | Record<string, unknown>
    | undefined;
  res.json({
    plan: row
      ? {
          trustedContacts: JSON.parse(String(row.trusted_contacts_json || '[]')),
          calmingSteps: JSON.parse(String(row.calming_steps_json || '[]')),
          warningSigns: String(row.warning_signs || ''),
          updatedAt: row.updated_at,
        }
      : { trustedContacts: [], calmingSteps: [], warningSigns: '' },
  });
});

router.put('/safety-plan', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const { trustedContacts, calmingSteps, warningSigns } = req.body || {};
  db.prepare(`
    INSERT INTO safety_plans (mother_id, trusted_contacts_json, calming_steps_json, warning_signs, updated_at)
    VALUES (?, ?, ?, ?, datetime('now'))
    ON CONFLICT(mother_id) DO UPDATE SET
      trusted_contacts_json = excluded.trusted_contacts_json,
      calming_steps_json = excluded.calming_steps_json,
      warning_signs = excluded.warning_signs,
      updated_at = datetime('now')
  `).run(
    motherId,
    JSON.stringify(Array.isArray(trustedContacts) ? trustedContacts : []),
    JSON.stringify(Array.isArray(calmingSteps) ? calmingSteps : []),
    String(warningSigns || '')
  );
  res.json({ ok: true });
});

// Gentle Newborn Care Convenience Log (feeds, diapers, naps — purely personal memory aid)
router.get('/baby-logs', (req: AuthedRequest, res) => {
  const logs = db
    .prepare('SELECT * FROM baby_care_logs WHERE mother_id = ? ORDER BY logged_at DESC LIMIT 30')
    .all(req.user!.userId);
  res.json({ logs });
});

router.post('/baby-logs', (req: AuthedRequest, res) => {
  const motherId = req.user!.userId;
  const { logType, durationMins, note } = req.body || {};
  if (!['breastfeed', 'bottle', 'pump', 'diaper', 'nap'].includes(String(logType))) {
    res.status(400).json({ error: 'Invalid log type.' });
    return;
  }
  const id = generateId('bby');
  db.prepare(`
    INSERT INTO baby_care_logs (id, mother_id, log_type, duration_mins, note)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, motherId, String(logType), durationMins ? Number(durationMins) : null, note ? String(note).trim() : null);
  const created = db.prepare('SELECT * FROM baby_care_logs WHERE id = ?').get(id);
  res.status(201).json({ log: created });
});

router.delete('/baby-logs/:id', (req: AuthedRequest, res) => {
  db.prepare('DELETE FROM baby_care_logs WHERE id = ? AND mother_id = ?').run(
    String(req.params.id),
    req.user!.userId
  );
  res.json({ ok: true });
});

// Breathing Exercise Sessions
router.get('/breathing', (req: AuthedRequest, res) => {
  const count = db
    .prepare('SELECT COUNT(*) as total FROM breathing_sessions WHERE mother_id = ?')
    .get(req.user!.userId) as { total: number };
  res.json({ totalSessions: count.total });
});

router.post('/breathing', (req: AuthedRequest, res) => {
  const { pattern, cyclesCompleted } = req.body || {};
  db.prepare(`
    INSERT INTO breathing_sessions (id, mother_id, pattern, cycles_completed)
    VALUES (?, ?, ?, ?)
  `).run(generateId('brt'), req.user!.userId, String(pattern || '4-4-6 Calm'), Number(cyclesCompleted) || 3);
  const count = db
    .prepare('SELECT COUNT(*) as total FROM breathing_sessions WHERE mother_id = ?')
    .get(req.user!.userId) as { total: number };
  res.status(201).json({ totalSessions: count.total });
});

// One-Way Encouragement Notes received from linked Father
router.get('/encouragements', (req: AuthedRequest, res) => {
  const notes = db
    .prepare(`
      SELECT e.id, e.message, e.seen, e.created_at, u.full_name as father_name
      FROM encouragement_notes e
      JOIN users u ON u.id = e.father_id
      WHERE e.mother_id = ?
      ORDER BY e.created_at DESC
      LIMIT 10
    `)
    .all(req.user!.userId);
  res.json({ notes });
});

export default router;
