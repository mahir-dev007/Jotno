import { Router } from 'express';
import { db, generateId } from '../db.js';
import { type AuthedRequest, logAccess, requireAuth, requireRole } from '../auth.js';

const router = Router();
router.use(requireAuth, requireRole('father'));

const DEFAULT_CHECKLIST = [
  { id: 'feeding', label: "Help with the baby's feeding", done: false },
  { id: 'listen', label: 'Listen to her without judgment', done: false },
  { id: 'rest', label: 'Give her time to rest', done: false },
  { id: 'household', label: 'Help with household responsibilities', done: false },
  { id: 'quality', label: 'Spend quality time together', done: false },
];

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

// GET /api/father/dashboard
// Strictly respects Mother-controlled information sharing (PDF §5.2, §5.3, §5.4).
// NEVER returns screening answers, chatbot messages, prescriptions, diagnoses, or full mood history!
router.get('/dashboard', (req: AuthedRequest, res) => {
  const fatherId = req.user!.userId;

  const link = db
    .prepare(`
      SELECT pl.*, u.full_name as mother_name
      FROM partner_links pl
      JOIN users u ON u.id = pl.mother_id
      WHERE pl.father_id = ? AND pl.status = 'linked'
    `)
    .get(fatherId) as Record<string, unknown> | undefined;

  let partnerUpdate: {
    linked: boolean;
    motherFirstName?: string;
    currentMoodShared: boolean;
    currentMood?: string | null;
    gentleTip?: string;
    weeklyPositiveUpdate?: string | null;
    sharedScreeningCategory?: string | null;
  } = {
    linked: false,
    currentMoodShared: false,
  };

  if (link) {
    const motherFirstName = String(link.mother_name || 'Your partner').split(' ')[0];
    partnerUpdate.linked = true;
    partnerUpdate.motherFirstName = motherFirstName;

    if (Number(link.share_current_mood) === 1) {
      const latest = db
        .prepare('SELECT mood, log_date FROM mood_entries WHERE mother_id = ? ORDER BY created_at DESC LIMIT 1')
        .get(String(link.mother_id)) as { mood: string; log_date: string } | undefined;

      partnerUpdate.currentMoodShared = true;
      partnerUpdate.currentMood = latest?.mood || 'calm';
      partnerUpdate.gentleTip =
        latest && ['sad', 'anxious', 'stressed', 'overwhelmed', 'tired'].includes(latest.mood)
          ? 'Before offering solutions, try asking: "Would you like me to listen, or help with something practical?"'
          : 'Celebrate small calm moments together—a warm cup of tea or a brief unhurried check-in means a lot.';
    }

    if (Number(link.share_weekly_progress) === 1) {
      const moodCount = db
        .prepare("SELECT COUNT(*) as c FROM mood_entries WHERE mother_id = ? AND created_at >= datetime('now', '-7 days')")
        .get(String(link.mother_id)) as { c: number };
      const hydrationCount = db
        .prepare("SELECT COUNT(*) as c FROM hydration_logs WHERE mother_id = ? AND updated_at >= datetime('now', '-7 days') AND total_ml > 0")
        .get(String(link.mother_id)) as { c: number };

      if (hydrationCount.c > 0 || moodCount.c >= 2) {
        partnerUpdate.weeklyPositiveUpdate = `${motherFirstName} has been maintaining her gentle wellness check-ins this week. Your encouragement helps!`;
      } else {
        partnerUpdate.weeklyPositiveUpdate = `Check in warmly with ${motherFirstName} and help protect a short rest window for her this week.`;
      }
    }

    if (Number(link.share_screening_report) === 1) {
      const scr = db
        .prepare('SELECT category FROM screenings WHERE mother_id = ? ORDER BY completed_at DESC LIMIT 1')
        .get(String(link.mother_id)) as { category: string } | undefined;
      partnerUpdate.sharedScreeningCategory = scr?.category || null;
    }
  }

  // Daily checklist
  const date = todayStr();
  let checklistRow = db
    .prepare('SELECT * FROM father_checklists WHERE father_id = ? AND log_date = ?')
    .get(fatherId, date) as Record<string, unknown> | undefined;

  if (!checklistRow) {
    db.prepare('INSERT INTO father_checklists (id, father_id, log_date, items_json) VALUES (?, ?, ?, ?)').run(
      generateId('chk'),
      fatherId,
      date,
      JSON.stringify(DEFAULT_CHECKLIST)
    );
    checklistRow = db
      .prepare('SELECT * FROM father_checklists WHERE father_id = ? AND log_date = ?')
      .get(fatherId, date) as Record<string, unknown>;
  }

  const courseProgress = db
    .prepare('SELECT lesson_id, completed, quiz_passed FROM father_course_progress WHERE father_id = ?')
    .all(fatherId);

  const unreadNotifications = db
    .prepare('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0')
    .get(fatherId) as { count: number };

  res.json({
    partnerUpdate,
    checklist: JSON.parse(String(checklistRow.items_json)),
    courseProgress,
    unreadNotifications: unreadNotifications.count,
  });
});

// POST /api/father/link-partner
router.post('/link-partner', (req: AuthedRequest, res) => {
  const fatherId = req.user!.userId;
  const code = String(req.body?.linkCode || '').trim().toUpperCase();
  if (!code) {
    res.status(400).json({ error: 'Please enter the partner link code shared by the mother.' });
    return;
  }

  const link = db
    .prepare('SELECT * FROM partner_links WHERE upper(link_code) = ?')
    .get(code) as Record<string, unknown> | undefined;

  if (!link) {
    res.status(404).json({ error: 'Invalid link code. Ask the mother to confirm her code in Profile > Account Preferences.' });
    return;
  }

  db.prepare(`
    UPDATE partner_links SET father_id = ?, status = 'linked', updated_at = datetime('now')
    WHERE id = ?
  `).run(fatherId, String(link.id));

  db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, body)
    VALUES (?, ?, 'partner_link', 'Partner Linked', 'Your partner account has been linked. You remain in full control of all sharing permissions in your Profile.')
  `).run(generateId('ntf'), String(link.mother_id));

  logAccess(fatherId, 'father', 'LINK_PARTNER', 'partner_link', String(link.id));
  res.json({ message: 'Connected with partner! You will only see updates she chooses to share.' });
});

// PUT /api/father/checklist
router.put('/checklist', (req: AuthedRequest, res) => {
  const fatherId = req.user!.userId;
  const items = Array.isArray(req.body?.items) ? req.body.items : DEFAULT_CHECKLIST;
  const date = todayStr();

  const existing = db
    .prepare('SELECT id FROM father_checklists WHERE father_id = ? AND log_date = ?')
    .get(fatherId, date) as { id: string } | undefined;

  if (existing) {
    db.prepare("UPDATE father_checklists SET items_json = ?, updated_at = datetime('now') WHERE id = ?").run(
      JSON.stringify(items),
      existing.id
    );
  } else {
    db.prepare('INSERT INTO father_checklists (id, father_id, log_date, items_json) VALUES (?, ?, ?, ?)').run(
      generateId('chk'),
      fatherId,
      date,
      JSON.stringify(items)
    );
  }
  res.json({ items });
});

// POST /api/father/academy/progress
router.post('/academy/progress', (req: AuthedRequest, res) => {
  const fatherId = req.user!.userId;
  const { lessonId, quizPassed } = req.body || {};
  if (!lessonId) {
    res.status(400).json({ error: 'lessonId is required.' });
    return;
  }

  db.prepare(`
    INSERT INTO father_course_progress (father_id, lesson_id, completed, quiz_passed, completed_at)
    VALUES (?, ?, 1, ?, datetime('now'))
    ON CONFLICT(father_id, lesson_id) DO UPDATE SET
      completed = 1,
      quiz_passed = CASE WHEN excluded.quiz_passed = 1 THEN 1 ELSE quiz_passed END,
      completed_at = datetime('now')
  `).run(fatherId, String(lessonId), quizPassed ? 1 : 0);

  const progress = db
    .prepare('SELECT lesson_id, completed, quiz_passed FROM father_course_progress WHERE father_id = ?')
    .all(fatherId);
  res.json({ progress });
});

// GET /api/father/counselling (Psychiatrist directory for family awareness & consultation info)
router.get('/counselling', (_req: AuthedRequest, res) => {
  const psychiatrists = db
    .prepare(`
      SELECT u.id, u.full_name, dp.specialization, dp.qualifications, dp.workplace,
             dp.years_experience, dp.consultation_mode, dp.fee_bdt, dp.bio
      FROM users u
      JOIN doctor_profiles dp ON dp.user_id = u.id
      WHERE u.role = 'doctor' AND dp.verification_status = 'approved'
      ORDER BY dp.years_experience DESC
    `)
    .all();

  res.json({ psychiatrists });
});

// GET /api/father/notifications
router.get('/notifications', (req: AuthedRequest, res) => {
  const notifications = db
    .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30')
    .all(req.user!.userId);
  res.json({ notifications });
});

router.post('/notifications/read-all', (req: AuthedRequest, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user!.userId);
  res.json({ ok: true });
});

// One-Way Kindness & Encouragement Notes (Father -> Linked Mother; pure support, zero surveillance)
router.get('/encouragements', (req: AuthedRequest, res) => {
  const notes = db
    .prepare('SELECT * FROM encouragement_notes WHERE father_id = ? ORDER BY created_at DESC LIMIT 15')
    .all(req.user!.userId);
  res.json({ notes });
});

router.post('/encouragements', (req: AuthedRequest, res) => {
  const fatherId = req.user!.userId;
  const message = String(req.body?.message || '').trim();
  if (!message || message.length > 300) {
    res.status(400).json({ error: 'Please write a short, warm message (1–300 characters).' });
    return;
  }

  const link = db
    .prepare("SELECT mother_id FROM partner_links WHERE father_id = ? AND status = 'linked'")
    .get(fatherId) as { mother_id: string } | undefined;

  if (!link) {
    res.status(400).json({ error: 'Link with your partner first in Profile to send encouragement notes.' });
    return;
  }

  const id = generateId('enc');
  db.prepare('INSERT INTO encouragement_notes (id, father_id, mother_id, message) VALUES (?, ?, ?, ?)').run(
    id,
    fatherId,
    link.mother_id,
    message
  );

  db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, body)
    VALUES (?, ?, 'encouragement', 'A Kind Note Waiting For You 💜', 'Your partner left a gentle note of encouragement inside Matri-Jotno.')
  `).run(generateId('ntf'), link.mother_id);

  res.status(201).json({ id });
});

// Protected Rest & Night-Shift Planner (Helps Father protect uninterrupted sleep for Mother)
router.get('/rest-shifts', (req: AuthedRequest, res) => {
  const shifts = db
    .prepare('SELECT * FROM rest_shifts WHERE father_id = ? ORDER BY shift_date DESC, created_at DESC LIMIT 20')
    .all(req.user!.userId) as Array<Record<string, unknown>>;
  const protectedHours = shifts
    .filter((s) => Number(s.completed) === 1)
    .reduce((sum, s) => sum + Number(s.duration_hours || 0), 0);
  res.json({ shifts, protectedHours });
});

router.post('/rest-shifts', (req: AuthedRequest, res) => {
  const fatherId = req.user!.userId;
  const { shiftDate, title, startTime, endTime, durationHours } = req.body || {};
  if (!title || !startTime || !endTime) {
    res.status(400).json({ error: 'Please enter shift title, start time, and end time.' });
    return;
  }
  const id = generateId('shf');
  db.prepare(`
    INSERT INTO rest_shifts (id, father_id, shift_date, title, start_time, end_time, duration_hours, completed)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0)
  `).run(
    id,
    fatherId,
    String(shiftDate || todayStr()),
    String(title).trim(),
    String(startTime),
    String(endTime),
    Math.max(0.5, Number(durationHours) || 2)
  );
  const created = db.prepare('SELECT * FROM rest_shifts WHERE id = ?').get(id);
  res.status(201).json({ shift: created });
});

router.patch('/rest-shifts/:id', (req: AuthedRequest, res) => {
  const fatherId = req.user!.userId;
  const completed = req.body?.completed ? 1 : 0;
  db.prepare('UPDATE rest_shifts SET completed = ? WHERE id = ? AND father_id = ?').run(
    completed,
    String(req.params.id),
    fatherId
  );
  res.json({ ok: true });
});

router.delete('/rest-shifts/:id', (req: AuthedRequest, res) => {
  db.prepare('DELETE FROM rest_shifts WHERE id = ? AND father_id = ?').run(
    String(req.params.id),
    req.user!.userId
  );
  res.json({ ok: true });
});

export default router;
