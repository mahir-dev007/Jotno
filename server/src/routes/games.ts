import { Router } from 'express';
import { dbGet, dbRun, generateId } from '../db.js';
import { asyncHandler, type AuthedRequest, requireAuth, requireRole } from '../auth.js';

const router = Router();
router.use(requireAuth, requireRole('mother', 'father'));

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const STORY_PROMPTS = [
  'Once upon a sleepy 3 AM, our tiny newborn smiled and suddenly...',
  'On our very first date night after baby arrived, we accidentally...',
  'If we had a magic button for 4 uninterrupted hours right now, we would...',
  'The funniest thing that happened this week in our home was when...',
];

interface PartnerContext {
  linkId: string;
  motherId: string;
  fatherId: string;
  motherName: string;
  fatherName: string;
}

async function getLinkedCouple(userId: string, role: 'mother' | 'father'): Promise<PartnerContext | null> {
  const row = await dbGet<Record<string, unknown>>(
    role === 'mother'
      ? `SELECT pl.id as link_id, pl.mother_id, pl.father_id,
                m.full_name as mother_name, f.full_name as father_name
         FROM partner_links pl
         JOIN users m ON m.id = pl.mother_id
         JOIN users f ON f.id = pl.father_id
         WHERE pl.mother_id = ? AND pl.status = 'linked' AND pl.father_id IS NOT NULL`
      : `SELECT pl.id as link_id, pl.mother_id, pl.father_id,
                m.full_name as mother_name, f.full_name as father_name
         FROM partner_links pl
         JOIN users m ON m.id = pl.mother_id
         JOIN users f ON f.id = pl.father_id
         WHERE pl.father_id = ? AND pl.status = 'linked' AND pl.father_id IS NOT NULL`,
    userId
  );

  if (!row) return null;
  return {
    linkId: String(row.link_id),
    motherId: String(row.mother_id),
    fatherId: String(row.father_id),
    motherName: String(row.mother_name || 'Mother').split(' ')[0],
    fatherName: String(row.father_name || 'Father').split(' ')[0],
  };
}

function defaultState(gameType: 'tictactoe' | 'trivia' | 'story'): Record<string, unknown> {
  if (gameType === 'tictactoe') {
    return {
      board: Array(9).fill(null),
      winner: null, // 'mother' | 'father' | 'draw' | null
      winLine: null,
      draws: 0,
      starter: 'mother',
    };
  }
  if (gameType === 'trivia') {
    return {
      questionIdx: 0,
      motherAnswer: null,
      fatherAnswer: null,
      matches: 0,
      roundsPlayed: 0,
    };
  }
  return {
    promptIdx: 0,
    prompt: STORY_PROMPTS[0],
    lines: [],
  };
}

async function getOrCreateGame(linkId: string, gameType: 'tictactoe' | 'trivia' | 'story') {
  let row = await dbGet<Record<string, unknown>>(
    'SELECT * FROM couple_games WHERE link_id = ? AND game_type = ?',
    linkId,
    gameType
  );
  if (!row) {
    const id = generateId('gam');
    const state = defaultState(gameType);
    await dbRun(
      `INSERT INTO couple_games (id, link_id, game_type, state_json, status, turn_role, mother_score, father_score)
       VALUES (?, ?, ?, ?, 'active', 'mother', 0, 0)`,
      id,
      linkId,
      gameType,
      JSON.stringify(state)
    );
    row = (await dbGet<Record<string, unknown>>(
      'SELECT * FROM couple_games WHERE link_id = ? AND game_type = ?',
      linkId,
      gameType
    ))!;
  }
  return {
    id: String(row.id),
    gameType,
    state: JSON.parse(String(row.state_json || '{}')) as Record<string, unknown>,
    status: String(row.status),
    turnRole: String(row.turn_role) as 'mother' | 'father',
    motherScore: Number(row.mother_score || 0),
    fatherScore: Number(row.father_score || 0),
    updatedAt: row.updated_at,
  };
}

function maskTriviaForRole(
  game: Awaited<ReturnType<typeof getOrCreateGame>>,
  role: 'mother' | 'father'
) {
  const s = { ...game.state };
  const bothAnswered = s.motherAnswer !== null && s.fatherAnswer !== null;
  if (!bothAnswered) {
    if (role === 'mother' && s.fatherAnswer !== null) {
      s.fatherAnswer = '__HIDDEN__';
    }
    if (role === 'father' && s.motherAnswer !== null) {
      s.motherAnswer = '__HIDDEN__';
    }
  }
  return { ...game, state: s };
}

// GET /api/games/couple — fetch live couple link & all 3 multiplayer game states
router.get(
  '/couple',
  asyncHandler(async (req: AuthedRequest, res) => {
    const role = req.user!.role as 'mother' | 'father';
    const couple = await getLinkedCouple(req.user!.userId, role);

    if (!couple) {
      res.json({ linked: false });
      return;
    }

    const tictactoe = await getOrCreateGame(couple.linkId, 'tictactoe');
    const triviaRaw = await getOrCreateGame(couple.linkId, 'trivia');
    const story = await getOrCreateGame(couple.linkId, 'story');

    res.json({
      linked: true,
      myRole: role,
      motherName: couple.motherName,
      fatherName: couple.fatherName,
      partnerName: role === 'mother' ? couple.fatherName : couple.motherName,
      games: {
        tictactoe,
        trivia: maskTriviaForRole(triviaRaw, role),
        story,
      },
    });
  })
);

// POST /api/games/couple/tictactoe/move
router.post(
  '/couple/tictactoe/move',
  asyncHandler(async (req: AuthedRequest, res) => {
    const role = req.user!.role as 'mother' | 'father';
    const couple = await getLinkedCouple(req.user!.userId, role);
    if (!couple) {
      res.status(400).json({ error: 'Link with your partner in Profile first to play live online together.' });
      return;
    }

    const index = Number(req.body?.index);
    if (!Number.isInteger(index) || index < 0 || index > 8) {
      res.status(400).json({ error: 'Invalid board cell.' });
      return;
    }

    const game = await getOrCreateGame(couple.linkId, 'tictactoe');
    const state = game.state as {
      board: Array<'mother' | 'father' | null>;
      winner: 'mother' | 'father' | 'draw' | null;
      winLine: number[] | null;
      draws: number;
      starter: 'mother' | 'father';
    };

    if (state.winner) {
      res.status(400).json({ error: 'Round is over! Tap Rematch to play again.' });
      return;
    }
    if (game.turnRole !== role) {
      res.status(400).json({ error: `Waiting for ${role === 'mother' ? couple.fatherName : couple.motherName}'s move.` });
      return;
    }
    if (state.board[index] !== null) {
      res.status(400).json({ error: 'That square is already taken.' });
      return;
    }

    state.board[index] = role;

    let winner: 'mother' | 'father' | 'draw' | null = null;
    let winLine: number[] | null = null;
    for (const line of WIN_LINES) {
      const [a, b, c] = line;
      if (state.board[a] && state.board[a] === state.board[b] && state.board[a] === state.board[c]) {
        winner = state.board[a];
        winLine = line;
        break;
      }
    }
    if (!winner && state.board.every((cell) => cell !== null)) {
      winner = 'draw';
    }

    let motherScore = game.motherScore;
    let fatherScore = game.fatherScore;
    if (winner === 'mother') motherScore += 1;
    else if (winner === 'father') fatherScore += 1;
    else if (winner === 'draw') state.draws = (state.draws || 0) + 1;

    state.winner = winner;
    state.winLine = winLine;

    const nextTurn: 'mother' | 'father' = role === 'mother' ? 'father' : 'mother';
    const nextStatus = winner ? 'finished' : 'active';

    await dbRun(
      `UPDATE couple_games
       SET state_json = ?, status = ?, turn_role = ?, mother_score = ?, father_score = ?, updated_at = datetime('now')
       WHERE id = ?`,
      JSON.stringify(state),
      nextStatus,
      nextTurn,
      motherScore,
      fatherScore,
      game.id
    );

    const updated = await getOrCreateGame(couple.linkId, 'tictactoe');
    res.json({ game: updated });
  })
);

// POST /api/games/couple/tictactoe/reset
router.post(
  '/couple/tictactoe/reset',
  asyncHandler(async (req: AuthedRequest, res) => {
    const role = req.user!.role as 'mother' | 'father';
    const couple = await getLinkedCouple(req.user!.userId, role);
    if (!couple) {
      res.status(400).json({ error: 'Partner link required.' });
      return;
    }

    const game = await getOrCreateGame(couple.linkId, 'tictactoe');
    const prevStarter = (game.state.starter as 'mother' | 'father') || 'mother';
    const nextStarter: 'mother' | 'father' = prevStarter === 'mother' ? 'father' : 'mother';
    const nextState = {
      board: Array(9).fill(null),
      winner: null,
      winLine: null,
      draws: Number(game.state.draws || 0),
      starter: nextStarter,
    };

    await dbRun(
      `UPDATE couple_games
       SET state_json = ?, status = 'active', turn_role = ?, updated_at = datetime('now')
       WHERE id = ?`,
      JSON.stringify(nextState),
      nextStarter,
      game.id
    );

    const updated = await getOrCreateGame(couple.linkId, 'tictactoe');
    res.json({ game: updated });
  })
);

// POST /api/games/couple/trivia/answer
router.post(
  '/couple/trivia/answer',
  asyncHandler(async (req: AuthedRequest, res) => {
    const role = req.user!.role as 'mother' | 'father';
    const couple = await getLinkedCouple(req.user!.userId, role);
    if (!couple) {
      res.status(400).json({ error: 'Partner link required.' });
      return;
    }

    const answer = String(req.body?.answer || '').trim();
    if (!answer) {
      res.status(400).json({ error: 'Please select an answer.' });
      return;
    }

    const game = await getOrCreateGame(couple.linkId, 'trivia');
    const state = game.state as {
      questionIdx: number;
      motherAnswer: string | null;
      fatherAnswer: string | null;
      matches: number;
      roundsPlayed: number;
    };

    const alreadyBoth = state.motherAnswer !== null && state.fatherAnswer !== null;
    if (alreadyBoth) {
      res.json({ game: maskTriviaForRole(game, role) });
      return;
    }

    if (role === 'mother') state.motherAnswer = answer;
    else state.fatherAnswer = answer;

    let motherScore = game.motherScore;
    let fatherScore = game.fatherScore;
    if (state.motherAnswer !== null && state.fatherAnswer !== null) {
      state.roundsPlayed = (state.roundsPlayed || 0) + 1;
      if (state.motherAnswer === state.fatherAnswer) {
        state.matches = (state.matches || 0) + 1;
        motherScore += 1;
        fatherScore += 1;
      }
    }

    await dbRun(
      `UPDATE couple_games
       SET state_json = ?, mother_score = ?, father_score = ?, updated_at = datetime('now')
       WHERE id = ?`,
      JSON.stringify(state),
      motherScore,
      fatherScore,
      game.id
    );

    const updated = await getOrCreateGame(couple.linkId, 'trivia');
    res.json({ game: maskTriviaForRole(updated, role) });
  })
);

// POST /api/games/couple/trivia/next
router.post(
  '/couple/trivia/next',
  asyncHandler(async (req: AuthedRequest, res) => {
    const role = req.user!.role as 'mother' | 'father';
    const couple = await getLinkedCouple(req.user!.userId, role);
    if (!couple) {
      res.status(400).json({ error: 'Partner link required.' });
      return;
    }

    const totalQuestions = Math.max(1, Number(req.body?.totalQuestions) || 10);
    const game = await getOrCreateGame(couple.linkId, 'trivia');
    const state = game.state as {
      questionIdx: number;
      motherAnswer: string | null;
      fatherAnswer: string | null;
      matches: number;
      roundsPlayed: number;
    };

    const nextState = {
      questionIdx: ((state.questionIdx || 0) + 1) % totalQuestions,
      motherAnswer: null,
      fatherAnswer: null,
      matches: state.matches || 0,
      roundsPlayed: state.roundsPlayed || 0,
    };

    await dbRun(
      `UPDATE couple_games SET state_json = ?, updated_at = datetime('now') WHERE id = ?`,
      JSON.stringify(nextState),
      game.id
    );

    const updated = await getOrCreateGame(couple.linkId, 'trivia');
    res.json({ game: maskTriviaForRole(updated, role) });
  })
);

// POST /api/games/couple/story/add
router.post(
  '/couple/story/add',
  asyncHandler(async (req: AuthedRequest, res) => {
    const role = req.user!.role as 'mother' | 'father';
    const couple = await getLinkedCouple(req.user!.userId, role);
    if (!couple) {
      res.status(400).json({ error: 'Partner link required.' });
      return;
    }

    const text = String(req.body?.text || '').trim();
    if (!text || text.length > 220) {
      res.status(400).json({ error: 'Write a short playful line (1–220 characters).' });
      return;
    }

    const game = await getOrCreateGame(couple.linkId, 'story');
    const state = game.state as {
      promptIdx: number;
      prompt: string;
      lines: Array<{ id: string; role: 'mother' | 'father'; name: string; text: string; createdAt: string }>;
    };

    state.lines = [
      ...(state.lines || []),
      {
        id: generateId('ln'),
        role,
        name: role === 'mother' ? couple.motherName : couple.fatherName,
        text,
        createdAt: new Date().toISOString(),
      },
    ].slice(-30);

    const nextTurn: 'mother' | 'father' = role === 'mother' ? 'father' : 'mother';
    await dbRun(
      `UPDATE couple_games SET state_json = ?, turn_role = ?, updated_at = datetime('now') WHERE id = ?`,
      JSON.stringify(state),
      nextTurn,
      game.id
    );

    const updated = await getOrCreateGame(couple.linkId, 'story');
    res.json({ game: updated });
  })
);

// POST /api/games/couple/story/reset
router.post(
  '/couple/story/reset',
  asyncHandler(async (req: AuthedRequest, res) => {
    const role = req.user!.role as 'mother' | 'father';
    const couple = await getLinkedCouple(req.user!.userId, role);
    if (!couple) {
      res.status(400).json({ error: 'Partner link required.' });
      return;
    }

    const game = await getOrCreateGame(couple.linkId, 'story');
    const nextIdx = ((Number(game.state.promptIdx) || 0) + 1) % STORY_PROMPTS.length;
    const nextState = {
      promptIdx: nextIdx,
      prompt: STORY_PROMPTS[nextIdx],
      lines: [],
    };

    await dbRun(
      `UPDATE couple_games SET state_json = ?, turn_role = ?, updated_at = datetime('now') WHERE id = ?`,
      JSON.stringify(nextState),
      role,
      game.id
    );

    const updated = await getOrCreateGame(couple.linkId, 'story');
    res.json({ game: updated });
  })
);

export default router;
