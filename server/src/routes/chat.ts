import { Router } from 'express';
import { dbAll, dbGet, dbRun, generateId } from '../db.js';
import { asyncHandler, type AuthedRequest, requireAuth, requireRole } from '../auth.js';
import { generateCompanionReply, getAIStatus, type AgentContext } from '../services/ai.js';

const router = Router();
router.use(requireAuth, requireRole('mother', 'father'));

// GET /api/chat/status — reports active free AI agent provider/model
router.get(
  '/status',
  asyncHandler(async (_req: AuthedRequest, res) => {
    const status = await getAIStatus();
    res.json(status);
  })
);

// Strictly private chat history — isolated to req.user.userId
router.get(
  '/history',
  asyncHandler(async (req: AuthedRequest, res) => {
    const userId = req.user!.userId;
    const messages = await dbAll(
      'SELECT id, sender, content, crisis_flagged, created_at FROM chat_messages WHERE user_id = ? ORDER BY created_at ASC LIMIT 60',
      userId
    );
    res.json({ messages });
  })
);

router.post(
  '/message',
  asyncHandler(async (req: AuthedRequest, res) => {
    const userId = req.user!.userId;
    const role = req.user!.role as 'mother' | 'father';
    const { content, lang } = req.body || {};

    if (!content || !String(content).trim()) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }

    const user = await dbGet<{ full_name: string; preferred_lang: string }>(
      'SELECT full_name, preferred_lang FROM users WHERE id = ?',
      userId
    );
    const firstName = (user?.full_name || 'Friend').split(' ')[0];
    const resolvedLang: 'en' | 'bn' =
      lang === 'bn' ? 'bn' : lang === 'en' ? 'en' : user?.preferred_lang === 'bn' ? 'bn' : 'en';

    const agentContext: AgentContext = {
      role,
      userName: firstName,
      lang: resolvedLang,
    };

    const today = new Date().toISOString().slice(0, 10);
    if (role === 'mother') {
      const latestMood = await dbGet<{ mood: string }>(
        'SELECT mood FROM mood_entries WHERE mother_id = ? ORDER BY created_at DESC LIMIT 1',
        userId
      );
      const hydration = await dbGet<{ total_ml: number }>(
        'SELECT total_ml FROM hydration_logs WHERE mother_id = ? AND log_date = ?',
        userId,
        today
      );
      agentContext.latestMood = latestMood?.mood || null;
      agentContext.todayHydrationMl = hydration?.total_ml ?? null;
    } else {
      const checklist = await dbGet<{ items_json: string }>(
        'SELECT items_json FROM father_checklists WHERE father_id = ? AND log_date = ?',
        userId,
        today
      );
      if (checklist) {
        const items = JSON.parse(checklist.items_json) as Array<{ done: boolean }>;
        agentContext.checklistDone = items.filter((i) => i.done).length;
        agentContext.checklistTotal = items.length;
      }
      const lessons = await dbGet<{ c: number | string }>(
        'SELECT COUNT(*) as c FROM father_course_progress WHERE father_id = ? AND completed = 1',
        userId
      );
      agentContext.lessonsCompleted = Number(lessons?.c || 0);
    }

    const recentRows = await dbAll<{ sender: 'user' | 'ai'; content: string }>(
      'SELECT sender, content FROM chat_messages WHERE user_id = ? ORDER BY created_at DESC LIMIT 10',
      userId
    );
    const history = recentRows.reverse();

    const userMsgId = generateId('msg');
    const trimmed = String(content).trim();
    await dbRun(
      `INSERT INTO chat_messages (id, user_id, role, sender, content, crisis_flagged)
       VALUES (?, ?, ?, 'user', ?, 0)`,
      userMsgId,
      userId,
      role,
      trimmed
    );

    const { reply, crisisFlagged, provider, model, suggestedActions } = await generateCompanionReply({
      context: agentContext,
      message: trimmed,
      history,
    });

    const aiMsgId = generateId('msg');
    await dbRun(
      `INSERT INTO chat_messages (id, user_id, role, sender, content, crisis_flagged)
       VALUES (?, ?, ?, 'ai', ?, ?)`,
      aiMsgId,
      userId,
      role,
      reply,
      crisisFlagged ? 1 : 0
    );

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
  })
);

router.delete(
  '/history',
  asyncHandler(async (req: AuthedRequest, res) => {
    await dbRun('DELETE FROM chat_messages WHERE user_id = ?', req.user!.userId);
    res.json({ ok: true });
  })
);

export default router;
