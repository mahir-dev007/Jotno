import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import { dbGet, dbRun, generateId } from './db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'matri-jotno-dev-secret-change-in-production-2026';

export type UserRole = 'mother' | 'father' | 'doctor' | 'admin';

export interface AuthPayload {
  userId: string;
  role: UserRole;
  email: string;
}

export interface AuthedRequest extends Request {
  user?: AuthPayload;
}

export function asyncHandler(
  fn: (req: AuthedRequest, res: Response, next: NextFunction) => Promise<void> | void
) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// Simple login attempt tracker (Section 3.3 login attempt monitoring)
const loginAttempts = new Map<string, { count: number; lastAttempt: number }>();

export function checkLoginRateLimit(identifier: string): { allowed: boolean; retryAfterSec?: number } {
  const key = identifier.toLowerCase().trim();
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry) return { allowed: true };
  if (now - entry.lastAttempt > 15 * 60 * 1000) {
    loginAttempts.delete(key);
    return { allowed: true };
  }
  if (entry.count >= 10) {
    const retryAfterSec = Math.ceil((15 * 60 * 1000 - (now - entry.lastAttempt)) / 1000);
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true };
}

export function recordLoginFailure(identifier: string): void {
  const key = identifier.toLowerCase().trim();
  const entry = loginAttempts.get(key);
  loginAttempts.set(key, {
    count: (entry?.count || 0) + 1,
    lastAttempt: Date.now(),
  });
}

export function clearLoginFailures(identifier: string): void {
  loginAttempts.delete(identifier.toLowerCase().trim());
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): AuthPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthPayload;
  } catch {
    return null;
  }
}

export function logAccess(
  actorId: string | null,
  actorRole: string | null,
  action: string,
  resourceType: string,
  resourceId?: string
): void {
  void dbRun(
    `INSERT INTO access_logs (id, actor_id, actor_role, action, resource_type, resource_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    generateId('log'),
    actorId,
    actorRole,
    action,
    resourceType,
    resourceId || null
  ).catch(() => {
    // Never break request flow on audit insert failure
  });
}

export const requireAuth = asyncHandler(async (req: AuthedRequest, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = header.slice(7);
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
    return;
  }
  const exists = await dbGet<{ id: string }>('SELECT id FROM users WHERE id = ?', payload.userId);
  if (!exists) {
    res.status(401).json({ error: 'Account session expired. Please log in again.' });
    return;
  }
  req.user = payload;
  next();
});

export function requireRole(...roles: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      logAccess(req.user.userId, req.user.role, 'UNAUTHORIZED_ROLE_ACCESS', req.path);
      res.status(403).json({ error: 'You do not have permission to access this resource.' });
      return;
    }
    next();
  };
}

export const requireVerifiedDoctor = asyncHandler(async (req: AuthedRequest, res: Response, next: NextFunction) => {
  if (!req.user || req.user.role !== 'doctor') {
    res.status(403).json({ error: 'Doctor access required' });
    return;
  }
  const profile = await dbGet<{ verification_status: string }>(
    'SELECT verification_status FROM doctor_profiles WHERE user_id = ?',
    req.user.userId
  );

  if (!profile || profile.verification_status !== 'approved') {
    res.status(403).json({
      error: 'Your professional account is awaiting verification. Dashboard access remains locked until approval.',
      verificationStatus: profile?.verification_status || 'pending',
    });
    return;
  }
  next();
});
