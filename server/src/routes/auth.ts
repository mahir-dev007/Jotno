import { Router } from 'express';
import crypto from 'node:crypto';
import {
  dbAll,
  dbGet,
  dbRun,
  generateAppRef,
  generateId,
  generateLinkCode,
  hashPassword,
  verifyPassword,
} from '../db.js';
import {
  asyncHandler,
  type AuthedRequest,
  checkLoginRateLimit,
  clearLoginFailures,
  logAccess,
  recordLoginFailure,
  requireAuth,
  signToken,
  type UserRole,
} from '../auth.js';

const router = Router();

function sanitizeUser(row: Record<string, unknown>) {
  const { password_hash: _pw, ...safe } = row;
  return safe;
}

function calcAgeFromDob(dob?: string | null): number | null {
  if (!dob) return null;
  const parsed = new Date(dob);
  if (Number.isNaN(parsed.getTime())) return null;
  const diff = Date.now() - parsed.getTime();
  return Math.max(0, Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000)));
}

function buildUsername(fullName: string): string {
  const base =
    fullName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 14) || 'user';
  const suffix = crypto.randomBytes(2).toString('hex');
  return `${base}_${suffix}`;
}

function sanitizeAvatarUrl(raw: unknown): string | null {
  if (raw === null || raw === '') return null;
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.length > 500_000) {
    throw new Error('Profile photo is too large. Please choose a smaller image.');
  }
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }
  if (/^https:\/\/[^\s]+$/.test(trimmed) && trimmed.length < 1000) {
    return trimmed;
  }
  throw new Error('Unsupported image format. Please upload a JPG, PNG, or WebP photo.');
}

// POST /api/auth/register (Mother or Father)
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const {
      role,
      fullName,
      dob,
      age,
      phone,
      address,
      email,
      bloodType,
      password,
      confirmPassword,
      acceptedUserAgreement,
      policyVersion,
    } = req.body || {};

    if (role !== 'mother' && role !== 'father') {
      res.status(400).json({ error: 'Account type must be mother or father.' });
      return;
    }
    if (acceptedUserAgreement !== true) {
      res.status(400).json({
        error: 'You must read and accept the Matri-Jotno User Policy and Privacy Policy before creating an account.',
      });
      return;
    }
    if (!fullName || !email || !phone || !address || !bloodType || !password) {
      res.status(400).json({ error: 'All mandatory registration fields must be completed.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const cleanPhone = String(phone).replace(/\s+/g, '');
    if (cleanPhone.length < 10) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }
    if (String(password).length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      res.status(400).json({ error: 'Password and confirmation do not match.' });
      return;
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await dbGet('SELECT id FROM users WHERE lower(email) = ?', normalizedEmail);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
      return;
    }

    const userId = generateId(role === 'mother' ? 'usr_m' : 'usr_f');
    const username = buildUsername(String(fullName));
    const computedAge = age ? Number(age) : calcAgeFromDob(dob);

    await dbRun(
      `INSERT INTO users (id, role, full_name, username, dob, age, phone, address, email, blood_type, password_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      userId,
      role,
      String(fullName).trim(),
      username,
      dob ? String(dob) : null,
      computedAge,
      cleanPhone,
      String(address).trim(),
      normalizedEmail,
      String(bloodType).trim(),
      hashPassword(String(password))
    );

    if (role === 'mother') {
      await dbRun(
        `INSERT INTO counselling_entitlements (mother_id, free_sessions_remaining, replacements_remaining)
         VALUES (?, 2, 2)`,
        userId
      );
      await dbRun(
        `INSERT INTO partner_links (id, mother_id, link_code, status)
         VALUES (?, ?, ?, 'pending')`,
        generateId('lnk'),
        userId,
        generateLinkCode()
      );
      await dbRun(
        `INSERT INTO notifications (id, user_id, type, title, body)
         VALUES (?, ?, 'welcome', 'Welcome to Matri-Jotno', 'Your safe postpartum care space is ready. Begin with your gentle initial check-in.')`,
        generateId('ntf'),
        userId
      );
    } else {
      await dbRun(
        `INSERT INTO notifications (id, user_id, type, title, body)
         VALUES (?, ?, 'welcome', 'Welcome to Father Mode', 'Explore Father Academy and practical guides to support your partner with care.')`,
        generateId('ntf'),
        userId
      );
    }

    const version = typeof policyVersion === 'string' && policyVersion.trim() ? policyVersion.trim() : '2026.2-MJ-UA';
    logAccess(userId, role, 'REGISTER', 'user', userId);
    logAccess(userId, role, 'ACCEPT_USER_AGREEMENT', 'policy', version);
    await dbRun(
      `INSERT INTO user_consents (id, user_id, policy_version, accepted_non_diagnostic, accepted_privacy)
       VALUES (?, ?, ?, 1, 1)`,
      generateId('cns'),
      userId,
      version
    );
    const user = (await dbGet<Record<string, unknown>>('SELECT * FROM users WHERE id = ?', userId))!;
    const token = signToken({ userId, role, email: normalizedEmail });

    res.status(201).json({
      token,
      user: sanitizeUser(user),
      needsInitialScreening: role === 'mother',
    });
  })
);

// POST /api/auth/register-doctor
router.post(
  '/register-doctor',
  asyncHandler(async (req, res) => {
    const {
      fullName,
      email,
      phone,
      specialization,
      isBmdcRegistered,
      registrationNumber,
      yearsExperience,
      workplace,
      qualifications,
      password,
      confirmPassword,
      documents,
      acceptedUserAgreement,
      policyVersion,
    } = req.body || {};

    if (!fullName || !email || !phone || !specialization || !password) {
      res.status(400).json({ error: 'Please complete all required doctor registration fields.' });
      return;
    }
    if (acceptedUserAgreement !== true) {
      res.status(400).json({
        error: 'You must accept the Jotno User Agreement, Strict Privacy Commitment & Independent Clinician Terms.',
      });
      return;
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      res.status(400).json({ error: 'Password and confirmation do not match.' });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await dbGet('SELECT id FROM users WHERE lower(email) = ?', normalizedEmail);
    if (existing) {
      res.status(409).json({ error: 'A professional account with this email already exists.' });
      return;
    }

    const userId = generateId('usr_doc');
    const appRef = generateAppRef();

    await dbRun(
      `INSERT INTO users (id, role, full_name, username, phone, address, email, password_hash)
       VALUES (?, 'doctor', ?, ?, ?, ?, ?, ?)`,
      userId,
      String(fullName).trim(),
      buildUsername(String(fullName)),
      String(phone).trim(),
      workplace ? String(workplace).trim() : '',
      normalizedEmail,
      hashPassword(String(password))
    );

    await dbRun(
      `INSERT INTO doctor_profiles (
         user_id, specialization, is_bmdc_registered, registration_number,
         years_experience, workplace, qualifications, docs_json, verification_status, application_ref
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      userId,
      String(specialization).trim(),
      isBmdcRegistered ? 1 : 0,
      registrationNumber ? String(registrationNumber).trim() : '',
      Number(yearsExperience) || 0,
      workplace ? String(workplace).trim() : '',
      qualifications ? String(qualifications).trim() : '',
      JSON.stringify(Array.isArray(documents) ? documents : []),
      appRef
    );

    await dbRun('INSERT INTO doctor_availability (doctor_id) VALUES (?) ON CONFLICT DO NOTHING', userId);

    const version = typeof policyVersion === 'string' && policyVersion.trim() ? policyVersion.trim() : '2026.2-MJ-UA';
    logAccess(userId, 'doctor', 'DOCTOR_REGISTER', 'doctor_profile', appRef);
    logAccess(userId, 'doctor', 'ACCEPT_USER_AGREEMENT', 'policy', version);
    await dbRun(
      `INSERT INTO user_consents (id, user_id, policy_version, accepted_non_diagnostic, accepted_privacy)
       VALUES (?, ?, ?, 1, 1)`,
      generateId('cns'),
      userId,
      version
    );
    const user = (await dbGet<Record<string, unknown>>('SELECT * FROM users WHERE id = ?', userId))!;
    const doctorProfile = (await dbGet<Record<string, unknown>>(
      'SELECT * FROM doctor_profiles WHERE user_id = ?',
      userId
    ))!;
    const token = signToken({ userId, role: 'doctor', email: normalizedEmail });

    res.status(201).json({
      token,
      user: sanitizeUser(user),
      doctorProfile: {
        ...doctorProfile,
        documents: JSON.parse(String(doctorProfile.docs_json || '[]')),
      },
    });
  })
);

// POST /api/auth/login
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { identifier, email, password, expectedRole } = req.body || {};
    const loginId = String(identifier || email || '').trim();

    if (!loginId || !password) {
      res.status(400).json({ error: 'Please enter your email or phone number and password.' });
      return;
    }

    const rate = checkLoginRateLimit(loginId);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many failed login attempts. Please try again in ${rate.retryAfterSec} seconds.`,
      });
      return;
    }

    const user = await dbGet<Record<string, unknown>>(
      'SELECT * FROM users WHERE lower(email) = ? OR phone = ?',
      loginId.toLowerCase(),
      loginId
    );

    if (!user || !verifyPassword(String(password), String(user.password_hash))) {
      recordLoginFailure(loginId);
      logAccess(null, null, 'LOGIN_FAILED', 'auth', loginId);
      res.status(401).json({ error: 'Invalid credentials. Please check your email/phone and password.' });
      return;
    }

    if (expectedRole && user.role !== expectedRole) {
      res.status(403).json({
        error: `This account belongs to the ${String(user.role)} portal. Please log in through the matching portal.`,
      });
      return;
    }

    clearLoginFailures(loginId);
    const userId = String(user.id);
    const role = user.role as UserRole;
    const token = signToken({ userId, role, email: String(user.email) });
    logAccess(userId, role, 'LOGIN_SUCCESS', 'auth', userId);

    let doctorProfile: Record<string, unknown> | null = null;
    if (role === 'doctor') {
      const dp = await dbGet<Record<string, unknown>>(
        'SELECT * FROM doctor_profiles WHERE user_id = ?',
        userId
      );
      if (dp) {
        doctorProfile = {
          ...dp,
          documents: JSON.parse(String(dp.docs_json || '[]')),
        };
      }
    }

    let hasCompletedScreening = true;
    if (role === 'mother') {
      const scr = await dbGet('SELECT id FROM screenings WHERE mother_id = ? LIMIT 1', userId);
      hasCompletedScreening = Boolean(scr);
    }

    const consent4 =
      role === 'admin'
        ? { id: 'admin' }
        : await dbGet(
            "SELECT id FROM user_consents WHERE user_id = ? AND policy_version = '1.0-MJ-4C' LIMIT 1",
            userId
          );

    res.json({
      token,
      user: sanitizeUser(user),
      doctorProfile,
      hasCompletedScreening,
      hasCompletedConsents: Boolean(consent4),
    });
  })
);

// POST /api/auth/forgot-password
router.post(
  '/forgot-password',
  asyncHandler(async (req, res) => {
    const { email } = req.body || {};
    if (!email) {
      res.status(400).json({ error: 'Please provide your registered email address.' });
      return;
    }
    const user = await dbGet<{ id: string; email: string }>(
      'SELECT id, email FROM users WHERE lower(email) = ?',
      String(email).trim().toLowerCase()
    );

    if (!user) {
      res.json({
        message: 'If an account matches that email, a reset code has been generated.',
      });
      return;
    }

    const resetCode = crypto.randomBytes(3).toString('hex').toUpperCase();
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    await dbRun(
      'INSERT INTO password_resets (token, user_id, expires_at) VALUES (?, ?, ?)',
      resetCode,
      user.id,
      expiresAt
    );
    logAccess(user.id, null, 'PASSWORD_RESET_REQUEST', 'auth', user.id);

    res.json({
      message: 'A password reset code has been generated for your account.',
      resetCode,
    });
  })
);

// POST /api/auth/reset-password
router.post(
  '/reset-password',
  asyncHandler(async (req, res) => {
    const { resetCode, newPassword } = req.body || {};
    if (!resetCode || !newPassword || String(newPassword).length < 8) {
      res.status(400).json({ error: 'Provide a valid reset code and a new password (8+ characters).' });
      return;
    }
    const row = await dbGet<{ token: string; user_id: string; expires_at: string }>(
      'SELECT * FROM password_resets WHERE token = ? AND used = 0',
      String(resetCode).trim().toUpperCase()
    );

    if (!row || new Date(row.expires_at).getTime() < Date.now()) {
      res.status(400).json({ error: 'Reset code is invalid or expired.' });
      return;
    }

    await dbRun(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      hashPassword(String(newPassword)),
      row.user_id
    );
    await dbRun('UPDATE password_resets SET used = 1 WHERE token = ?', row.token);
    logAccess(row.user_id, null, 'PASSWORD_RESET_COMPLETE', 'auth', row.user_id);

    res.json({ message: 'Your password has been updated securely. You can now log in.' });
  })
);

// POST /api/auth/consents (Doctor-recommended 4 Required Acknowledgements after account creation)
router.post(
  '/consents',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const userId = req.user!.userId;
    const role = req.user!.role;
    const { consent1, consent2, consent3, consent4, policyVersion } = req.body || {};

    if (!consent1 || !consent2 || !consent3 || !consent4) {
      res.status(400).json({
        error: 'All 4 required consents (Voluntary Submission, Accuracy, Privacy Awareness, and Data Usage) must be acknowledged.',
      });
      return;
    }

    const version = typeof policyVersion === 'string' && policyVersion.trim() ? policyVersion.trim() : '1.0-MJ-4C';
    await dbRun(
      `INSERT INTO user_consents (id, user_id, policy_version, accepted_non_diagnostic, accepted_privacy)
       VALUES (?, ?, ?, 1, 1)`,
      generateId('cns'),
      userId,
      version
    );
    logAccess(userId, role, 'ACCEPT_REQUIRED_CONSENTS', 'policy', version);

    res.status(201).json({
      ok: true,
      policyVersion: version,
      hasCompletedConsents: true,
    });
  })
);

// GET /api/auth/me
router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const userId = req.user!.userId;
    const user = await dbGet<Record<string, unknown>>('SELECT * FROM users WHERE id = ?', userId);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    let doctorProfile: Record<string, unknown> | null = null;
    if (user.role === 'doctor') {
      const dp = await dbGet<Record<string, unknown>>(
        'SELECT * FROM doctor_profiles WHERE user_id = ?',
        userId
      );
      if (dp) {
        doctorProfile = {
          ...dp,
          documents: JSON.parse(String(dp.docs_json || '[]')),
        };
      }
    }

    let hasCompletedScreening = true;
    if (user.role === 'mother') {
      const scr = await dbGet('SELECT id FROM screenings WHERE mother_id = ? LIMIT 1', userId);
      hasCompletedScreening = Boolean(scr);
    }

    res.json({
      user: sanitizeUser(user),
      doctorProfile,
      hasCompletedScreening,
    });
  })
);

// PATCH /api/auth/profile
router.patch(
  '/profile',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const userId = req.user!.userId;
    const { fullName, dob, phone, address, bloodType, preferredLang, themeAccent, avatarUrl } = req.body || {};

    const current = await dbGet<Record<string, unknown>>('SELECT * FROM users WHERE id = ?', userId);
    if (!current) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    let nextAvatar = (current.avatar_url as string | null) ?? null;
    if (avatarUrl !== undefined) {
      try {
        nextAvatar = sanitizeAvatarUrl(avatarUrl);
      } catch (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid profile photo.' });
        return;
      }
    }

    const nextDob = dob !== undefined ? String(dob) : (current.dob as string | null);
    const nextAge = nextDob ? calcAgeFromDob(nextDob) : (current.age as number | null);

    await dbRun(
      `UPDATE users
       SET full_name = ?, dob = ?, age = ?, phone = ?, address = ?, blood_type = ?, avatar_url = ?, preferred_lang = ?, theme_accent = ?
       WHERE id = ?`,
      fullName ? String(fullName).trim() : String(current.full_name || ''),
      nextDob,
      nextAge,
      phone !== undefined ? String(phone).trim() : (current.phone as string | null),
      address !== undefined ? String(address).trim() : (current.address as string | null),
      bloodType !== undefined ? String(bloodType).trim() : (current.blood_type as string | null),
      nextAvatar,
      preferredLang === 'bn' ? 'bn' : preferredLang === 'en' ? 'en' : String(current.preferred_lang || 'en'),
      themeAccent ? String(themeAccent) : String(current.theme_accent || 'lavender'),
      userId
    );

    const updated = (await dbGet<Record<string, unknown>>('SELECT * FROM users WHERE id = ?', userId))!;
    res.json({ user: sanitizeUser(updated) });
  })
);

// GET /api/auth/consent-record
router.get(
  '/consent-record',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const record = await dbGet(
      'SELECT policy_version, accepted_non_diagnostic, accepted_privacy, accepted_at FROM user_consents WHERE user_id = ? ORDER BY accepted_at DESC LIMIT 1',
      req.user!.userId
    );
    res.json({
      consent: record || {
        policy_version: '2026.1-MJ',
        accepted_non_diagnostic: 1,
        accepted_privacy: 1,
        accepted_at: new Date().toISOString(),
      },
    });
  })
);

// GET /api/auth/export-data
router.get(
  '/export-data',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const userId = req.user!.userId;
    const role = req.user!.role;
    const user = await dbGet<Record<string, unknown>>('SELECT * FROM users WHERE id = ?', userId);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }

    const exportPayload: Record<string, unknown> = {
      exportedAt: new Date().toISOString(),
      platform: 'Matri-Jotno (মাতৃ যত্ন)',
      disclaimer: 'Personal self-reported wellness export. Not a medical diagnosis.',
      profile: sanitizeUser(user),
      consents: await dbAll('SELECT * FROM user_consents WHERE user_id = ?', userId),
      notifications: await dbAll('SELECT * FROM notifications WHERE user_id = ?', userId),
    };

    if (role === 'mother') {
      exportPayload.moodEntries = await dbAll('SELECT * FROM mood_entries WHERE mother_id = ?', userId);
      exportPayload.hydrationLogs = await dbAll('SELECT * FROM hydration_logs WHERE mother_id = ?', userId);
      exportPayload.sleepLogs = await dbAll('SELECT * FROM sleep_logs WHERE mother_id = ?', userId);
      exportPayload.hobbyEntries = await dbAll('SELECT * FROM hobby_entries WHERE mother_id = ?', userId);
      exportPayload.babyCareLogs = await dbAll('SELECT * FROM baby_care_logs WHERE mother_id = ?', userId);
      exportPayload.safetyPlan = (await dbGet('SELECT * FROM safety_plans WHERE mother_id = ?', userId)) || null;
      exportPayload.medicalDocuments = await dbAll('SELECT * FROM clinical_records WHERE mother_id = ?', userId);
    } else if (role === 'father') {
      exportPayload.checklists = await dbAll('SELECT * FROM father_checklists WHERE father_id = ?', userId);
      exportPayload.restShifts = await dbAll('SELECT * FROM rest_shifts WHERE father_id = ?', userId);
      exportPayload.courseProgress = await dbAll('SELECT * FROM father_course_progress WHERE father_id = ?', userId);
    }

    logAccess(userId, role, 'EXPORT_PERSONAL_DATA', 'user', userId);
    res.json(exportPayload);
  })
);

// DELETE /api/auth/account
router.delete(
  '/account',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const userId = req.user!.userId;
    const { password } = req.body || {};
    if (!password) {
      res.status(400).json({ error: 'Please enter your password to confirm account deletion.' });
      return;
    }
    const user = await dbGet<{ id: string; role: string; password_hash: string }>(
      'SELECT id, role, password_hash FROM users WHERE id = ?',
      userId
    );
    if (!user || !verifyPassword(String(password), user.password_hash)) {
      res.status(401).json({ error: 'Password is incorrect.' });
      return;
    }
    if (user.role === 'admin') {
      res.status(403).json({ error: 'Admin governance accounts cannot be self-deleted.' });
      return;
    }
    logAccess(userId, user.role, 'DELETE_ACCOUNT', 'user', userId);
    await dbRun('DELETE FROM users WHERE id = ?', userId);
    res.json({ ok: true, message: 'Your account and associated personal records have been permanently deleted.' });
  })
);

export default router;
