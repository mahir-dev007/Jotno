import { Router } from 'express';
import { db, generateId } from '../db.js';
import { type AuthedRequest, logAccess, requireAuth, requireRole } from '../auth.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

// GET /api/admin/doctors
router.get('/doctors', (_req: AuthedRequest, res) => {
  const doctors = db
    .prepare(`
      SELECT u.id, u.full_name, u.email, u.phone, dp.*
      FROM users u
      JOIN doctor_profiles dp ON dp.user_id = u.id
      WHERE u.role = 'doctor'
      ORDER BY
        CASE dp.verification_status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,
        dp.created_at DESC
    `)
    .all()
    .map((d: Record<string, unknown>) => ({
      ...d,
      documents: JSON.parse(String(d.docs_json || '[]')),
    }));

  const recentLogs = db
    .prepare('SELECT * FROM access_logs ORDER BY created_at DESC LIMIT 25')
    .all();

  res.json({ doctors, recentLogs });
});

// PATCH /api/admin/doctors/:userId/verify
router.patch('/doctors/:userId/verify', (req: AuthedRequest, res) => {
  const adminId = req.user!.userId;
  const doctorId = String(req.params.userId);
  const { status, reviewNotes } = req.body || {};

  if (!['approved', 'rejected', 'pending'].includes(String(status))) {
    res.status(400).json({ error: 'Status must be approved, rejected, or pending.' });
    return;
  }

  const exists = db.prepare('SELECT user_id FROM doctor_profiles WHERE user_id = ?').get(doctorId);
  if (!exists) {
    res.status(404).json({ error: 'Doctor application not found.' });
    return;
  }

  db.prepare(`
    UPDATE doctor_profiles
    SET verification_status = ?, review_notes = ?, reviewed_at = datetime('now')
    WHERE user_id = ?
  `).run(String(status), reviewNotes ? String(reviewNotes).trim() : null, doctorId);

  db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, body)
    VALUES (?, ?, 'verification', 'Professional Verification Update', ?)
  `).run(
    generateId('ntf'),
    doctorId,
    status === 'approved'
      ? 'Your Matri-Jotno Doctor Portal account has been approved. You may now access your Doctor Dashboard.'
      : `Your verification status was updated to ${String(status)}.`
  );

  logAccess(adminId, 'admin', `DOCTOR_VERIFICATION_${String(status).toUpperCase()}`, 'doctor_profile', doctorId);
  res.json({ ok: true, status });
});

// GET /api/admin/overview (Platform Governance KPIs — anonymized counts only, zero private mother text!)
router.get('/overview', (_req: AuthedRequest, res) => {
  const mothers = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'mother'").get() as { c: number }).c;
  const fathers = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'father'").get() as { c: number }).c;
  const verifiedDoctors = (
    db.prepare("SELECT COUNT(*) as c FROM doctor_profiles WHERE verification_status = 'approved'").get() as { c: number }
  ).c;
  const pendingDoctors = (
    db.prepare("SELECT COUNT(*) as c FROM doctor_profiles WHERE verification_status = 'pending'").get() as { c: number }
  ).c;
  const paidAppointments = (
    db.prepare("SELECT COUNT(*) as c FROM appointments WHERE payment_status = 'paid'").get() as { c: number }
  ).c;
  const openReports = (
    db.prepare("SELECT COUNT(*) as c FROM moderation_reports WHERE status = 'open'").get() as { c: number }
  ).c;

  res.json({
    stats: { mothers, fathers, verifiedDoctors, pendingDoctors, paidAppointments, openReports },
  });
});

// GET & PATCH /api/admin/reports (Community Safety & Unsafe Medical Advice Moderation Queue)
router.get('/reports', (_req: AuthedRequest, res) => {
  const reports = db
    .prepare(`
      SELECT r.*, p.circle, p.content as post_content, p.is_anonymous,
             u.full_name as reporter_name
      FROM moderation_reports r
      JOIN community_posts p ON p.id = r.post_id
      JOIN users u ON u.id = r.reporter_id
      ORDER BY CASE r.status WHEN 'open' THEN 0 ELSE 1 END, r.created_at DESC
      LIMIT 40
    `)
    .all();
  res.json({ reports });
});

router.patch('/reports/:reportId', (req: AuthedRequest, res) => {
  const adminId = req.user!.userId;
  const reportId = String(req.params.reportId);
  const { action, note } = req.body || {};

  const rep = db.prepare('SELECT * FROM moderation_reports WHERE id = ?').get(reportId) as
    | { id: string; post_id: string }
    | undefined;
  if (!rep) {
    res.status(404).json({ error: 'Moderation report not found.' });
    return;
  }

  if (action === 'remove_post') {
    db.prepare(`
      UPDATE moderation_reports
      SET status = 'post_removed', resolved_by = ?, resolution_note = ?, resolved_at = datetime('now')
      WHERE id = ?
    `).run(adminId, String(note || 'Removed for community safety compliance.'), reportId);
    db.prepare('DELETE FROM community_posts WHERE id = ?').run(rep.post_id);
    logAccess(adminId, 'admin', 'REMOVE_REPORTED_POST', 'community_post', rep.post_id);
  } else {
    db.prepare(`
      UPDATE moderation_reports
      SET status = 'dismissed', resolved_by = ?, resolution_note = ?, resolved_at = datetime('now')
      WHERE id = ?
    `).run(adminId, String(note || 'Reviewed — no policy violation found.'), reportId);
    logAccess(adminId, 'admin', 'DISMISS_REPORT', 'moderation_report', reportId);
  }

  res.json({ ok: true });
});

// POST /api/admin/broadcast (Privacy-safe educational announcements to role cohorts)
router.post('/broadcast', (req: AuthedRequest, res) => {
  const adminId = req.user!.userId;
  const { targetRole, title, body } = req.body || {};
  if (!title || !body) {
    res.status(400).json({ error: 'Announcement title and message are required.' });
    return;
  }
  const targets =
    targetRole && ['mother', 'father', 'doctor'].includes(String(targetRole))
      ? (db.prepare('SELECT id FROM users WHERE role = ?').all(String(targetRole)) as Array<{ id: string }>)
      : (db.prepare("SELECT id FROM users WHERE role != 'admin'").all() as Array<{ id: string }>);

  const insert = db.prepare(
    'INSERT INTO notifications (id, user_id, type, title, body) VALUES (?, ?, \'announcement\', ?, ?)'
  );
  for (const t of targets) {
    insert.run(generateId('ntf'), t.id, String(title).trim(), String(body).trim());
  }
  logAccess(adminId, 'admin', 'BROADCAST_ANNOUNCEMENT', String(targetRole || 'all'), String(targets.length));
  res.json({ sentCount: targets.length });
});

// GET /api/admin/audit-logs/csv (Downloadable legal compliance audit log)
router.get('/audit-logs/csv', (_req: AuthedRequest, res) => {
  const rows = db.prepare('SELECT * FROM access_logs ORDER BY created_at DESC LIMIT 500').all() as Array<Record<string, unknown>>;
  const header = 'id,actor_id,actor_role,action,resource_type,resource_id,created_at';
  const lines = rows.map((r) =>
    [r.id, r.actor_id, r.actor_role, r.action, r.resource_type, r.resource_id, r.created_at]
      .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
      .join(',')
  );
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="matri-jotno-audit-logs.csv"');
  res.send([header, ...lines].join('\n'));
});

export default router;
