import { Router } from 'express';
import { db, generateId } from '../db.js';
import { type AuthedRequest, requireAuth, requireRole } from '../auth.js';
import { generateCompanionReply, getAIStatus, type AgentContext } from '../services/ai.js';

const router = Router();
router.use(requireAuth, requireRole('mother', 'father'));

// GET /api/chat/status — reports active free AI agent provider/model
router.get('/status', async (_req: AuthedRequest, res) => {
  const status = await getAIStatus();
  res.json(status);
});

// Strictly private chat history — isolated to req.user.userId (PDF §8.4)
router.get('/history', (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const messages = db
    .prepare('SELECT id, sender, content, crisis_flagged, created_at FROM chat_messages WHERE user_id = ? ORDER BY created_at ASC LIMIT 60')
    .all(userId);
  res.json({ messages });
});

router.post('/message', async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const role = req.user!.role as 'mother' | 'father';
  const { content, lang } = req.body || {};

  if (!content || !String(content).trim()) {
    res.status(400).json({ error: 'Message cannot be empty.' });
    return;
  }

  const user = db.prepare('SELECT full_name, preferred_lang FROM users WHERE id = ?').get(userId) as
    | { full_name: string; preferred_lang: string }
    | undefined;
  const firstName = (user?.full_name || 'Friend').split(' ')[0];
  const resolvedLang: 'en' | 'bn' =
    lang === 'bn' ? 'bn' : lang === 'en' ? 'en' : user?.preferred_lang === 'bn' ? 'bn' : 'en';

  // Gather strictly self-scoped context (NEVER leaks mother's private info into father's agent)
  const agentContext: AgentContext = {
    role,
    userName: firstName,
    lang: resolvedLang,
  };

  const today = new Date().toISOString().slice(0, 10);
  if (role === 'mother') {
    const latestMood = db
      .prepare('SELECT mood FROM mood_entries WHERE mother_id = ? ORDER BY created_at DESC LIMIT 1')
      .get(userId) as { mood: string } | undefined;
    const hydration = db
      .prepare('SELECT total_ml FROM hydration_logs WHERE mother_id = ? AND log_date = ?')
      .get(userId, today) as { total_ml: number } | undefined;
    agentContext.latestMood = latestMood?.mood || null;
    agentContext.todayHydrationMl = hydration?.total_ml ?? null;
  } else {
    const checklist = db
      .prepare('SELECT items_json FROM father_checklists WHERE father_id = ? AND log_date = ?')
      .get(userId, today) as { items_json: string } | undefined;
    if (checklist) {
      const items = JSON.parse(checklist.items_json) as Array<{ done: boolean }>;
      agentContext.checklistDone = items.filter((i) => i.done).length;
      agentContext.checklistTotal = items.length;
    }
    const lessons = db
      .prepare('SELECT COUNT(*) as c FROM father_course_progress WHERE father_id = ? AND completed = 1')
      .get(userId) as { c: number };
    agentContext.lessonsCompleted = lessons.c;
  }

  const history = db
    .prepare('SELECT sender, content FROM chat_messages WHERE user_id = ? ORDER BY created_at DESC LIMIT 10')
    .all(userId)
    .reverse() as Array<{ sender: 'user' | 'ai'; content: string }>;

  const userMsgId = generateId('msg');
  const trimmed = String(content).trim();
  db.prepare(`
    INSERT INTO chat_messages (id, user_id, role, sender, content, crisis_flagged)
    VALUES (?, ?, ?, 'user', ?, 0)
  `).run(userMsgId, userId, role, trimmed);

  const { reply, crisisFlagged, provider, model, suggestedActions } = await generateCompanionReply({
    context: agentContext,
    message: trimmed,
    history,
  });

  const aiMsgId = generateId('msg');
  db.prepare(`
    INSERT INTO chat_messages (id, user_id, role, sender, content, crisis_flagged)
    VALUES (?, ?, ?, 'ai', ?, ?)
  `).run(aiMsgId, userId, role, reply, crisisFlagged ? 1 : 0);

  res.status(201).json({
    userMessage: { id: userMsgId, sender: 'user', content: trimmed, crisis_flagged: 0 },
    aiMessage: {
      id: aiMsgId,
      sender: 'ai',
      content: reply,
      crisis_flagged: crisisFlagged ? 1 : 0,
      provider,
      model,
      suggestedActions,
    },
  });
});

router.delete('/history', (req: AuthedRequest, res) => {
  db.prepare('DELETE FROM chat_messages WHERE user_id = ?').run(req.user!.userId);
  res.json({ ok: true });
});

export default router;
