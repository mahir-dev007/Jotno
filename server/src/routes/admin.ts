import { Router } from 'express';
import { dbAll, dbGet, dbRun, generateId } from '../db.js';
import { asyncHandler, type AuthedRequest, logAccess, requireAuth, requireRole } from '../auth.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

// GET /api/admin/doctors
router.get(
  '/doctors',
  asyncHandler(async (_req: AuthedRequest, res) => {
    const rawDoctors = await dbAll<Record<string, unknown>>(
      `SELECT u.id, u.full_name, u.email, u.phone, u.avatar_url, dp.*
       FROM users u
       JOIN doctor_profiles dp ON dp.user_id = u.id
       WHERE u.role = 'doctor'
       ORDER BY
         CASE dp.verification_status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,
         dp.created_at DESC`
    );
    const doctors = rawDoctors.map((d) => ({
      ...d,
      documents: JSON.parse(String(d.docs_json || '[]')),
    }));

    const recentLogs = await dbAll('SELECT * FROM access_logs ORDER BY created_at DESC LIMIT 25');

    res.json({ doctors, recentLogs });
  })
);

// PATCH /api/admin/doctors/:userId/verify
router.patch(
  '/doctors/:userId/verify',
  asyncHandler(async (req: AuthedRequest, res) => {
    const adminId = req.user!.userId;
    const doctorId = String(req.params.userId);
    const { status, reviewNotes } = req.body || {};

    if (!['approved', 'rejected', 'pending'].includes(String(status))) {
      res.status(400).json({ error: 'Status must be approved, rejected, or pending.' });
      return;
    }

    const exists = await dbGet('SELECT user_id FROM doctor_profiles WHERE user_id = ?', doctorId);
    if (!exists) {
      res.status(404).json({ error: 'Doctor application not found.' });
      return;
    }

    await dbRun(
      `UPDATE doctor_profiles
       SET verification_status = ?, review_notes = ?, reviewed_at = datetime('now')
       WHERE user_id = ?`,
      String(status),
      reviewNotes ? String(reviewNotes).trim() : null,
      doctorId
    );

    await dbRun(
      `INSERT INTO notifications (id, user_id, type, title, body)
       VALUES (?, ?, 'verification', 'Professional Verification Update', ?)`,
      generateId('ntf'),
      doctorId,
      status === 'approved'
        ? 'Your Matri-Jotno Doctor Portal account has been approved. You may now access your Doctor Dashboard.'
        : `Your verification status was updated to ${String(status)}.`
    );

    logAccess(adminId, 'admin', `DOCTOR_VERIFICATION_${String(status).toUpperCase()}`, 'doctor_profile', doctorId);
    res.json({ ok: true, status });
  })
);

// GET /api/admin/overview
router.get(
  '/overview',
  asyncHandler(async (_req: AuthedRequest, res) => {
    const mothers = Number((await dbGet<{ c: number | string }>("SELECT COUNT(*) as c FROM users WHERE role = 'mother'"))?.c || 0);
    const fathers = Number((await dbGet<{ c: number | string }>("SELECT COUNT(*) as c FROM users WHERE role = 'father'"))?.c || 0);
    const verifiedDoctors = Number(
      (await dbGet<{ c: number | string }>("SELECT COUNT(*) as c FROM doctor_profiles WHERE verification_status = 'approved'"))?.c || 0
    );
    const pendingDoctors = Number(
      (await dbGet<{ c: number | string }>("SELECT COUNT(*) as c FROM doctor_profiles WHERE verification_status = 'pending'"))?.c || 0
    );
    const paidAppointments = Number(
      (await dbGet<{ c: number | string }>("SELECT COUNT(*) as c FROM appointments WHERE payment_status = 'paid'"))?.c || 0
    );
    const openReports = Number(
      (await dbGet<{ c: number | string }>("SELECT COUNT(*) as c FROM moderation_reports WHERE status = 'open'"))?.c || 0
    );

    res.json({
      stats: { mothers, fathers, verifiedDoctors, pendingDoctors, paidAppointments, openReports },
    });
  })
);

// GET /api/admin/reports
router.get(
  '/reports',
  asyncHandler(async (_req: AuthedRequest, res) => {
    const reports = await dbAll(
      `SELECT r.*, p.circle, p.content as post_content, p.is_anonymous,
              u.full_name as reporter_name
       FROM moderation_reports r
       JOIN community_posts p ON p.id = r.post_id
       JOIN users u ON u.id = r.reporter_id
       ORDER BY CASE r.status WHEN 'open' THEN 0 ELSE 1 END, r.created_at DESC
       LIMIT 40`
    );
    res.json({ reports });
  })
);

router.patch(
  '/reports/:reportId',
  asyncHandler(async (req: AuthedRequest, res) => {
    const adminId = req.user!.userId;
    const reportId = String(req.params.reportId);
    const { action, note } = req.body || {};

    const rep = await dbGet<{ id: string; post_id: string }>(
      'SELECT * FROM moderation_reports WHERE id = ?',
      reportId
    );
    if (!rep) {
      res.status(404).json({ error: 'Moderation report not found.' });
      return;
    }

    if (action === 'remove_post') {
      await dbRun(
        `UPDATE moderation_reports
         SET status = 'post_removed', resolved_by = ?, resolution_note = ?, resolved_at = datetime('now')
         WHERE id = ?`,
        adminId,
        String(note || 'Removed for community safety compliance.'),
        reportId
      );
      await dbRun('DELETE FROM community_posts WHERE id = ?', rep.post_id);
      logAccess(adminId, 'admin', 'REMOVE_REPORTED_POST', 'community_post', rep.post_id);
    } else {
      await dbRun(
        `UPDATE moderation_reports
         SET status = 'dismissed', resolved_by = ?, resolution_note = ?, resolved_at = datetime('now')
         WHERE id = ?`,
        adminId,
        String(note || 'Reviewed — no policy violation found.'),
        reportId
      );
      logAccess(adminId, 'admin', 'DISMISS_REPORT', 'moderation_report', reportId);
    }

    res.json({ ok: true });
  })
);

// POST /api/admin/broadcast
router.post(
  '/broadcast',
  asyncHandler(async (req: AuthedRequest, res) => {
    const adminId = req.user!.userId;
    const { targetRole, title, body } = req.body || {};
    if (!title || !body) {
      res.status(400).json({ error: 'Announcement title and message are required.' });
      return;
    }
    const targets =
      targetRole && ['mother', 'father', 'doctor'].includes(String(targetRole))
        ? await dbAll<{ id: string }>('SELECT id FROM users WHERE role = ?', String(targetRole))
        : await dbAll<{ id: string }>("SELECT id FROM users WHERE role != 'admin'");

    for (const target of targets) {
      await dbRun(
        "INSERT INTO notifications (id, user_id, type, title, body) VALUES (?, ?, 'announcement', ?, ?)",
        generateId('ntf'),
        target.id,
        String(title).trim(),
        String(body).trim()
      );
    }
    logAccess(adminId, 'admin', 'BROADCAST_ANNOUNCEMENT', String(targetRole || 'all'), String(targets.length));
    res.json({ sentCount: targets.length });
  })
);

// GET /api/admin/audit-logs/csv
router.get(
  '/audit-logs/csv',
  asyncHandler(async (_req: AuthedRequest, res) => {
    const rows = await dbAll<Record<string, unknown>>(
      'SELECT * FROM access_logs ORDER BY created_at DESC LIMIT 500'
    );
    const header = 'id,actor_id,actor_role,action,resource_type,resource_id,created_at';
    const lines = rows.map((r) =>
      [r.id, r.actor_id, r.actor_role, r.action, r.resource_type, r.resource_id, r.created_at]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',')
    );
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="matri-jotno-audit-logs.csv"');
    res.send([header, ...lines].join('\n'));
  })
);

export default router;
