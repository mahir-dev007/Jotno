import { Router } from 'express';
import { dbAll, dbGet, dbRun, generateId, generateLinkCode } from '../db.js';
import { asyncHandler, type AuthedRequest, logAccess, requireAuth, requireRole } from '../auth.js';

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
router.get(
  '/dashboard',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    let entitlement = await dbGet<Record<string, unknown>>(
      'SELECT * FROM counselling_entitlements WHERE mother_id = ?',
      motherId
    );

    if (!entitlement) {
      await dbRun('INSERT INTO counselling_entitlements (mother_id) VALUES (?) ON CONFLICT DO NOTHING', motherId);
      entitlement = (await dbGet<Record<string, unknown>>(
        'SELECT * FROM counselling_entitlements WHERE mother_id = ?',
        motherId
      ))!;
    }

    const latestMood = await dbGet(
      'SELECT * FROM mood_entries WHERE mother_id = ? ORDER BY created_at DESC LIMIT 1',
      motherId
    );

    const latestScreening = await dbGet(
      'SELECT id, category, self_harm_flag, completed_at FROM screenings WHERE mother_id = ? ORDER BY completed_at DESC LIMIT 1',
      motherId
    );

    const unreadNotifications = Number(
      (
        await dbGet<{ count: number | string }>(
          'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0',
          motherId
        )
      )?.count || 0
    );

    res.json({
      entitlement,
      latestMood: latestMood || null,
      latestScreening: latestScreening || null,
      unreadNotifications,
    });
  })
);

// POST /api/mother/screening
router.post(
  '/screening',
  asyncHandler(async (req: AuthedRequest, res) => {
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
    await dbRun(
      `INSERT INTO screenings (id, mother_id, answers_json, internal_score, category, self_harm_flag)
       VALUES (?, ?, ?, ?, ?, ?)`,
      id,
      motherId,
      JSON.stringify(numericAnswers),
      internalScore,
      category,
      selfHarmFlag
    );

    await dbRun(
      `INSERT INTO notifications (id, user_id, type, title, body)
       VALUES (?, ?, 'screening', 'Well-Being Check-In Completed', 'Your gentle postpartum check-in summary is ready to view inside Matri-Jotno.')`,
      generateId('ntf'),
      motherId
    );

    logAccess(motherId, 'mother', 'COMPLETE_SCREENING', 'screening', id);

    res.status(201).json({
      id,
      completed: true,
      category,
      selfHarmFlag: Boolean(selfHarmFlag),
      completedAt: new Date().toISOString(),
    });
  })
);

// GET /api/mother/screening/latest
router.get(
  '/screening/latest',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const row = await dbGet<Record<string, unknown>>(
      'SELECT id, category, self_harm_flag, completed_at FROM screenings WHERE mother_id = ? ORDER BY completed_at DESC LIMIT 1',
      motherId
    );
    res.json({ screening: row || null });
  })
);

// GET /api/mother/moods
router.get(
  '/moods',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const entries = await dbAll(
      'SELECT * FROM mood_entries WHERE mother_id = ? ORDER BY log_date DESC, created_at DESC LIMIT 30',
      motherId
    );
    res.json({ entries });
  })
);

// POST /api/mother/moods
router.post(
  '/moods',
  asyncHandler(async (req: AuthedRequest, res) => {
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
    await dbRun(
      `INSERT INTO mood_entries (id, mother_id, mood, intensity, note, log_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      id,
      motherId,
      cleanMood,
      Number(intensity) || 3,
      note ? String(note).trim() : null,
      logDate
    );

    const link = await dbGet<Record<string, unknown>>(
      "SELECT * FROM partner_links WHERE mother_id = ? AND status = 'linked'",
      motherId
    );

    if (link && link.father_id) {
      const concerningMoods = ['sad', 'anxious', 'stressed', 'overwhelmed'];
      if (concerningMoods.includes(cleanMood) && Number(link.share_concern_alerts) === 1) {
        await dbRun(
          `INSERT INTO notifications (id, user_id, type, title, body)
           VALUES (?, ?, 'concern_alert', 'Gentle Support Check-In', 'Your partner may need some extra emotional support today. Consider checking in with her warmly and offering practical help.')`,
          generateId('ntf'),
          String(link.father_id)
        );
      } else if (['happy', 'calm'].includes(cleanMood) && Number(link.share_weekly_progress) === 1) {
        await dbRun(
          `INSERT INTO notifications (id, user_id, type, title, body)
           VALUES (?, ?, 'weekly_update', 'Positive Progress Update', 'Your partner recorded a positive wellness check-in today. Keep encouraging her gentle routine!')`,
          generateId('ntf'),
          String(link.father_id)
        );
      }
    }

    const entry = await dbGet('SELECT * FROM mood_entries WHERE id = ?', id);
    res.status(201).json({ entry });
  })
);

// GET /api/mother/hydration
router.get(
  '/hydration',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const date = String(req.query.date || todayStr());
    const row = await dbGet<Record<string, unknown>>(
      'SELECT * FROM hydration_logs WHERE mother_id = ? AND log_date = ?',
      motherId,
      date
    );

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
  })
);

// PUT /api/mother/hydration
router.put(
  '/hydration',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const date = String(req.body?.date || todayStr());
    const completedIds: string[] = Array.isArray(req.body?.completedIds)
      ? req.body.completedIds.filter((id: unknown) => HYDRATION_SESSIONS.some((s) => s.id === id))
      : [];

    const totalMl = HYDRATION_SESSIONS.reduce(
      (sum, s) => (completedIds.includes(s.id) ? sum + s.ml : sum),
      0
    );

    const existing = await dbGet<{ id: string }>(
      'SELECT id FROM hydration_logs WHERE mother_id = ? AND log_date = ?',
      motherId,
      date
    );

    if (existing) {
      await dbRun(
        `UPDATE hydration_logs SET sessions_json = ?, total_ml = ?, updated_at = datetime('now')
         WHERE id = ?`,
        JSON.stringify(completedIds),
        totalMl,
        existing.id
      );
    } else {
      await dbRun(
        `INSERT INTO hydration_logs (id, mother_id, log_date, sessions_json, total_ml)
         VALUES (?, ?, ?, ?, ?)`,
        generateId('hyd'),
        motherId,
        date,
        JSON.stringify(completedIds),
        totalMl
      );
    }

    res.json({ date, goalMl: 2000, totalMl, completedIds, sessions: HYDRATION_SESSIONS });
  })
);

// GET /api/mother/sleep
router.get(
  '/sleep',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const logs = await dbAll(
      'SELECT * FROM sleep_logs WHERE mother_id = ? ORDER BY log_date DESC, created_at DESC LIMIT 14',
      motherId
    );
    res.json({ logs, referenceGoalHours: 8 });
  })
);

// POST /api/mother/sleep
router.post(
  '/sleep',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const { bedtime, wakeTime, wokeUpNight, durationMinutes, quality, wakeFeeling, logDate } = req.body || {};

    if (!bedtime || !wakeTime || !quality) {
      res.status(400).json({ error: 'Please enter bedtime, wake-up time, and sleep quality.' });
      return;
    }

    const id = generateId('slp');
    await dbRun(
      `INSERT INTO sleep_logs (id, mother_id, log_date, bedtime, wake_time, woke_up_night, duration_minutes, quality, wake_feeling)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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

    const record = await dbGet('SELECT * FROM sleep_logs WHERE id = ?', id);
    res.status(201).json({ record });
  })
);

// GET /api/mother/hobbies
router.get(
  '/hobbies',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const type = req.query.type ? String(req.query.type) : null;
    const entries = type
      ? await dbAll(
          'SELECT * FROM hobby_entries WHERE mother_id = ? AND hobby_type = ? ORDER BY created_at DESC LIMIT 30',
          motherId,
          type
        )
      : await dbAll(
          'SELECT * FROM hobby_entries WHERE mother_id = ? ORDER BY created_at DESC LIMIT 30',
          motherId
        );
    res.json({ entries });
  })
);

// POST /api/mother/hobbies
router.post(
  '/hobbies',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const { hobbyType, title, content, drawingDataUrl } = req.body || {};
    if (!['journaling', 'drawing', 'reading', 'knitting'].includes(String(hobbyType))) {
      res.status(400).json({ error: 'Invalid activity type.' });
      return;
    }
    const id = generateId('hby');
    await dbRun(
      `INSERT INTO hobby_entries (id, mother_id, hobby_type, title, content, drawing_data_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
      id,
      motherId,
      String(hobbyType),
      String(title || 'My quiet moment').trim(),
      content ? String(content) : null,
      drawingDataUrl ? String(drawingDataUrl) : null
    );
    const entry = await dbGet('SELECT * FROM hobby_entries WHERE id = ?', id);
    res.status(201).json({ entry });
  })
);

// DELETE /api/mother/hobbies/:id
router.delete(
  '/hobbies/:id',
  asyncHandler(async (req: AuthedRequest, res) => {
    await dbRun(
      'DELETE FROM hobby_entries WHERE id = ? AND mother_id = ?',
      String(req.params.id),
      req.user!.userId
    );
    res.json({ ok: true });
  })
);

// GET /api/mother/counselling
router.get(
  '/counselling',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    let entitlement = await dbGet<Record<string, unknown>>(
      'SELECT * FROM counselling_entitlements WHERE mother_id = ?',
      motherId
    );

    if (!entitlement) {
      await dbRun('INSERT INTO counselling_entitlements (mother_id) VALUES (?) ON CONFLICT DO NOTHING', motherId);
      entitlement = (await dbGet<Record<string, unknown>>(
        'SELECT * FROM counselling_entitlements WHERE mother_id = ?',
        motherId
      ))!;
    }

    const rawPsychs = await dbAll<Record<string, unknown>>(
      `SELECT u.id, u.full_name, u.avatar_url, dp.specialization, dp.qualifications, dp.workplace,
              dp.years_experience, dp.consultation_mode, dp.fee_bdt, dp.bio, dp.verification_status,
              da.available_days_json, da.time_slots_json, da.accepting_new_patients
       FROM users u
       JOIN doctor_profiles dp ON dp.user_id = u.id
       LEFT JOIN doctor_availability da ON da.doctor_id = u.id
       WHERE u.role = 'doctor' AND dp.verification_status = 'approved'
         AND COALESCE(da.accepting_new_patients, 1) = 1
       ORDER BY dp.years_experience DESC`
    );

    const psychiatrists = rawPsychs.map((p) => ({
      ...p,
      availableDays: JSON.parse(String(p.available_days_json || '["Sun","Mon","Tue","Wed","Thu"]')),
      timeSlots: JSON.parse(
        String(p.time_slots_json || '["10:00 AM","11:00 AM","03:00 PM","05:30 PM","08:00 PM"]')
      ),
    }));

    const appointments = await dbAll(
      `SELECT a.*, u.full_name as doctor_name, dp.specialization, dp.qualifications
       FROM appointments a
       JOIN users u ON u.id = a.doctor_id
       JOIN doctor_profiles dp ON dp.user_id = a.doctor_id
       WHERE a.mother_id = ?
       ORDER BY a.created_at DESC`,
      motherId
    );

    res.json({
      entitlement,
      counsellorAvailabilityStatus: 'coming_soon',
      psychiatrists,
      appointments,
    });
  })
);

// POST /api/mother/counselling/waitlist
router.post(
  '/counselling/waitlist',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    await dbRun(
      "UPDATE counselling_entitlements SET waitlist_joined = 1, updated_at = datetime('now') WHERE mother_id = ?",
      motherId
    );
    res.json({ message: 'You have been added to the priority notification list for Free Counselling.' });
  })
);

// POST /api/mother/appointments
router.post(
  '/appointments',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const { doctorId, scheduledDate, scheduledTime, mode, notes, authorizeRecords } = req.body || {};

    if (!doctorId || !scheduledDate || !scheduledTime) {
      res.status(400).json({ error: 'Please select a doctor, date, and appointment time.' });
      return;
    }

    const doc = await dbGet<{ id: string; full_name: string; fee_bdt: number }>(
      `SELECT u.id, u.full_name, dp.fee_bdt
       FROM users u JOIN doctor_profiles dp ON dp.user_id = u.id
       WHERE u.id = ? AND u.role = 'doctor' AND dp.verification_status = 'approved'`,
      String(doctorId)
    );

    if (!doc) {
      res.status(404).json({ error: 'Selected verified professional was not found.' });
      return;
    }

    const id = generateId('apt');
    await dbRun(
      `INSERT INTO appointments (id, mother_id, doctor_id, scheduled_date, scheduled_time, mode, notes, fee_bdt, status, payment_status, doctor_notified)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'requested', 'pending', 0)`,
      id,
      motherId,
      doc.id,
      String(scheduledDate),
      String(scheduledTime),
      mode === 'In-person' ? 'In-person' : 'Online',
      notes ? String(notes).trim() : null,
      doc.fee_bdt || 1200
    );

    if (authorizeRecords !== false) {
      const existingAuth = await dbGet<{ id: string }>(
        'SELECT id FROM patient_authorizations WHERE mother_id = ? AND doctor_id = ?',
        motherId,
        doc.id
      );

      if (existingAuth) {
        await dbRun(
          "UPDATE patient_authorizations SET status = 'active', revoked_at = NULL WHERE id = ?",
          existingAuth.id
        );
      } else {
        await dbRun(
          `INSERT INTO patient_authorizations (id, mother_id, doctor_id, allow_screening, allow_mood_history, status)
           VALUES (?, ?, ?, 1, 1, 'active')`,
          generateId('auth'),
          motherId,
          doc.id
        );
      }
    }

    const appointment = await dbGet('SELECT * FROM appointments WHERE id = ?', id);
    res.status(201).json({ appointment });
  })
);

// POST /api/mother/appointments/:id/confirm-payment
router.post(
  '/appointments/:id/confirm-payment',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const aptId = String(req.params.id);
    const { termsAccepted, paymentMethod } = req.body || {};

    if (!termsAccepted) {
      res.status(400).json({ error: 'Please accept the consultation terms before completing payment.' });
      return;
    }

    const apt = await dbGet<Record<string, unknown>>(
      'SELECT * FROM appointments WHERE id = ? AND mother_id = ?',
      aptId,
      motherId
    );

    if (!apt) {
      res.status(404).json({ error: 'Appointment request not found.' });
      return;
    }

    const paymentRef = `PAY-${String(paymentMethod || 'BKASH').toUpperCase()}-${Date.now().toString().slice(-6)}`;
    await dbRun(
      `UPDATE appointments
       SET terms_accepted = 1, payment_status = 'paid', payment_ref = ?, status = 'confirmed', doctor_notified = 1
       WHERE id = ?`,
      paymentRef,
      aptId
    );

    await dbRun(
      `INSERT INTO notifications (id, user_id, type, title, body)
       VALUES (?, ?, 'confirmed_appointment', 'Confirmed Paid Appointment', 'A new paid consultation has been confirmed in your Doctor Portal.')`,
      generateId('ntf'),
      String(apt.doctor_id)
    );

    await dbRun(
      `INSERT INTO notifications (id, user_id, type, title, body)
       VALUES (?, ?, 'appointment', 'Consultation Confirmed', 'Your appointment booking and payment are confirmed.')`,
      generateId('ntf'),
      motherId
    );

    logAccess(motherId, 'mother', 'CONFIRM_PAID_APPOINTMENT', 'appointment', aptId);
    const updated = await dbGet('SELECT * FROM appointments WHERE id = ?', aptId);
    res.json({ appointment: updated });
  })
);

// GET /api/mother/consent
router.get(
  '/consent',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    let link = await dbGet<Record<string, unknown>>(
      `SELECT pl.*, u.full_name as father_name, u.email as father_email
       FROM partner_links pl
       LEFT JOIN users u ON u.id = pl.father_id
       WHERE pl.mother_id = ?`,
      motherId
    );

    if (!link) {
      await dbRun(
        "INSERT INTO partner_links (id, mother_id, link_code, status) VALUES (?, ?, ?, 'pending')",
        generateId('lnk'),
        motherId,
        generateLinkCode()
      );
      link = (await dbGet<Record<string, unknown>>(
        'SELECT * FROM partner_links WHERE mother_id = ?',
        motherId
      ))!;
    }

    const doctorAuthorizations = await dbAll(
      `SELECT pa.*, u.full_name as doctor_name, dp.specialization
       FROM patient_authorizations pa
       JOIN users u ON u.id = pa.doctor_id
       JOIN doctor_profiles dp ON dp.user_id = pa.doctor_id
       WHERE pa.mother_id = ?`,
      motherId
    );

    res.json({ partnerLink: link, doctorAuthorizations });
  })
);

// PATCH /api/mother/consent/partner
router.patch(
  '/consent/partner',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const {
      shareCurrentMood,
      shareWeeklyProgress,
      shareConcernAlerts,
      shareScreeningReport,
      shareAppointments,
      revokePartner,
    } = req.body || {};

    const current = await dbGet<Record<string, unknown>>(
      'SELECT * FROM partner_links WHERE mother_id = ?',
      motherId
    );

    if (!current) {
      res.status(404).json({ error: 'Partner link record not found.' });
      return;
    }

    if (revokePartner) {
      await dbRun(
        `UPDATE partner_links
         SET status = 'revoked', father_id = NULL, share_current_mood = 0, share_weekly_progress = 0,
             share_concern_alerts = 0, share_screening_report = 0, share_appointments = 0,
             link_code = ?, updated_at = datetime('now')
         WHERE mother_id = ?`,
        generateLinkCode(),
        motherId
      );
      logAccess(motherId, 'mother', 'REVOKE_PARTNER_LINK', 'partner_link', String(current.id));
    } else {
      await dbRun(
        `UPDATE partner_links
         SET share_current_mood = ?, share_weekly_progress = ?, share_concern_alerts = ?,
             share_screening_report = ?, share_appointments = ?, updated_at = datetime('now')
         WHERE mother_id = ?`,
        shareCurrentMood !== undefined ? (shareCurrentMood ? 1 : 0) : Number(current.share_current_mood || 0),
        shareWeeklyProgress !== undefined ? (shareWeeklyProgress ? 1 : 0) : Number(current.share_weekly_progress || 0),
        shareConcernAlerts !== undefined ? (shareConcernAlerts ? 1 : 0) : Number(current.share_concern_alerts || 0),
        shareScreeningReport !== undefined ? (shareScreeningReport ? 1 : 0) : Number(current.share_screening_report || 0),
        shareAppointments !== undefined ? (shareAppointments ? 1 : 0) : Number(current.share_appointments || 0),
        motherId
      );
      logAccess(motherId, 'mother', 'UPDATE_PARTNER_CONSENT', 'partner_link', String(current.id));
    }

    const updated = await dbGet(
      `SELECT pl.*, u.full_name as father_name, u.email as father_email
       FROM partner_links pl
       LEFT JOIN users u ON u.id = pl.father_id
       WHERE pl.mother_id = ?`,
      motherId
    );
    res.json({ partnerLink: updated });
  })
);

// PATCH /api/mother/consent/doctor/:doctorId
router.patch(
  '/consent/doctor/:doctorId',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const doctorId = String(req.params.doctorId);
    const { allowScreening, allowMoodHistory, revoke } = req.body || {};

    if (revoke) {
      await dbRun(
        `UPDATE patient_authorizations
         SET status = 'revoked', revoked_at = datetime('now')
         WHERE mother_id = ? AND doctor_id = ?`,
        motherId,
        doctorId
      );
      logAccess(motherId, 'mother', 'REVOKE_DOCTOR_ACCESS', 'doctor', doctorId);
    } else {
      await dbRun(
        `UPDATE patient_authorizations
         SET status = 'active', revoked_at = NULL, allow_screening = ?, allow_mood_history = ?
         WHERE mother_id = ? AND doctor_id = ?`,
        allowScreening ? 1 : 0,
        allowMoodHistory ? 1 : 0,
        motherId,
        doctorId
      );
    }

    res.json({ ok: true });
  })
);

// GET /api/mother/medical-records
router.get(
  '/medical-records',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const rawRecords = await dbAll<Record<string, unknown>>(
      `SELECT cr.*, u.full_name as doctor_name, dp.specialization, dp.qualifications
       FROM clinical_records cr
       JOIN users u ON u.id = cr.doctor_id
       JOIN doctor_profiles dp ON dp.user_id = cr.doctor_id
       WHERE cr.mother_id = ?
       ORDER BY cr.created_at DESC`,
      motherId
    );
    const records = rawRecords.map((r) => ({
      ...r,
      details: JSON.parse(String(r.details_json || '{}')),
    }));

    res.json({ records });
  })
);

// GET /api/mother/notifications
router.get(
  '/notifications',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const notifications = await dbAll(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30',
      motherId
    );
    res.json({ notifications });
  })
);

router.post(
  '/notifications/read-all',
  asyncHandler(async (req: AuthedRequest, res) => {
    await dbRun('UPDATE notifications SET is_read = 1 WHERE user_id = ?', req.user!.userId);
    res.json({ ok: true });
  })
);

// GET /api/mother/safety-plan & PUT /api/mother/safety-plan
router.get(
  '/safety-plan',
  asyncHandler(async (req: AuthedRequest, res) => {
    const row = await dbGet<Record<string, unknown>>(
      'SELECT * FROM safety_plans WHERE mother_id = ?',
      req.user!.userId
    );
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
  })
);

router.put(
  '/safety-plan',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const { trustedContacts, calmingSteps, warningSigns } = req.body || {};
    const contactsJson = JSON.stringify(Array.isArray(trustedContacts) ? trustedContacts : []);
    const stepsJson = JSON.stringify(Array.isArray(calmingSteps) ? calmingSteps : []);
    const signs = String(warningSigns || '');

    const existing = await dbGet('SELECT mother_id FROM safety_plans WHERE mother_id = ?', motherId);
    if (existing) {
      await dbRun(
        `UPDATE safety_plans
         SET trusted_contacts_json = ?, calming_steps_json = ?, warning_signs = ?, updated_at = datetime('now')
         WHERE mother_id = ?`,
        contactsJson,
        stepsJson,
        signs,
        motherId
      );
    } else {
      await dbRun(
        `INSERT INTO safety_plans (mother_id, trusted_contacts_json, calming_steps_json, warning_signs, updated_at)
         VALUES (?, ?, ?, ?, datetime('now'))`,
        motherId,
        contactsJson,
        stepsJson,
        signs
      );
    }
    res.json({ ok: true });
  })
);

// Gentle Newborn Care Convenience Log
router.get(
  '/baby-logs',
  asyncHandler(async (req: AuthedRequest, res) => {
    const logs = await dbAll(
      'SELECT * FROM baby_care_logs WHERE mother_id = ? ORDER BY logged_at DESC LIMIT 30',
      req.user!.userId
    );
    res.json({ logs });
  })
);

router.post(
  '/baby-logs',
  asyncHandler(async (req: AuthedRequest, res) => {
    const motherId = req.user!.userId;
    const { logType, durationMins, note } = req.body || {};
    if (!['breastfeed', 'bottle', 'pump', 'diaper', 'nap'].includes(String(logType))) {
      res.status(400).json({ error: 'Invalid log type.' });
      return;
    }
    const id = generateId('bby');
    await dbRun(
      `INSERT INTO baby_care_logs (id, mother_id, log_type, duration_mins, note)
       VALUES (?, ?, ?, ?, ?)`,
      id,
      motherId,
      String(logType),
      durationMins ? Number(durationMins) : null,
      note ? String(note).trim() : null
    );
    const created = await dbGet('SELECT * FROM baby_care_logs WHERE id = ?', id);
    res.status(201).json({ log: created });
  })
);

router.delete(
  '/baby-logs/:id',
  asyncHandler(async (req: AuthedRequest, res) => {
    await dbRun(
      'DELETE FROM baby_care_logs WHERE id = ? AND mother_id = ?',
      String(req.params.id),
      req.user!.userId
    );
    res.json({ ok: true });
  })
);

// Breathing Exercise Sessions
router.get(
  '/breathing',
  asyncHandler(async (req: AuthedRequest, res) => {
    const row = await dbGet<{ total: number | string }>(
      'SELECT COUNT(*) as total FROM breathing_sessions WHERE mother_id = ?',
      req.user!.userId
    );
    res.json({ totalSessions: Number(row?.total || 0) });
  })
);

router.post(
  '/breathing',
  asyncHandler(async (req: AuthedRequest, res) => {
    const { pattern, cyclesCompleted } = req.body || {};
    await dbRun(
      `INSERT INTO breathing_sessions (id, mother_id, pattern, cycles_completed)
       VALUES (?, ?, ?, ?)`,
      generateId('brt'),
      req.user!.userId,
      String(pattern || '4-4-6 Calm'),
      Number(cyclesCompleted) || 3
    );
    const row = await dbGet<{ total: number | string }>(
      'SELECT COUNT(*) as total FROM breathing_sessions WHERE mother_id = ?',
      req.user!.userId
    );
    res.status(201).json({ totalSessions: Number(row?.total || 0) });
  })
);

// One-Way Encouragement Notes received from linked Father
router.get(
  '/encouragements',
  asyncHandler(async (req: AuthedRequest, res) => {
    const notes = await dbAll(
      `SELECT e.id, e.message, e.seen, e.created_at, u.full_name as father_name
       FROM encouragement_notes e
       JOIN users u ON u.id = e.father_id
       WHERE e.mother_id = ?
       ORDER BY e.created_at DESC
       LIMIT 10`,
      req.user!.userId
    );
    res.json({ notes });
  })
);

export default router;
