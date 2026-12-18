import { Router } from 'express';
import { db, generateId } from '../db.js';
import { type AuthedRequest, requireAuth, requireRole } from '../auth.js';

const router = Router();
router.use(requireAuth, requireRole('mother', 'father'));

// GET /api/community/:circle
router.get('/:circle', (req: AuthedRequest, res) => {
  const circle = req.params.circle === 'father' ? 'father' : 'mother';
  const userId = req.user!.userId;

  // Enforce circle isolation: mothers use mother circle, fathers use father circle
  if (req.user!.role !== circle) {
    res.status(403).json({ error: 'You can only access your role community circle.' });
    return;
  }

  const posts = db
    .prepare(`
      SELECT p.id, p.circle, p.is_anonymous, p.category, p.badge, p.content, p.created_at,
             u.full_name as author_name,
             (SELECT COUNT(*) FROM community_likes cl WHERE cl.post_id = p.id) as likes_count,
             (SELECT COUNT(*) FROM community_likes cl WHERE cl.post_id = p.id AND cl.user_id = ?) as liked_by_me,
             (SELECT COUNT(*) FROM community_comments cc WHERE cc.post_id = p.id) as comments_count
      FROM community_posts p
      JOIN users u ON u.id = p.author_id
      WHERE p.circle = ?
      ORDER BY p.created_at DESC
      LIMIT 40
    `)
    .all(userId, circle)
    .map((p: Record<string, unknown>) => {
      const comments = db
        .prepare(`
          SELECT cc.id, cc.is_anonymous, cc.content, cc.created_at, u.full_name as author_name
          FROM community_comments cc
          JOIN users u ON u.id = cc.author_id
          WHERE cc.post_id = ?
          ORDER BY cc.created_at ASC
        `)
        .all(String(p.id))
        .map((c: Record<string, unknown>) => ({
          id: c.id,
          displayName: Number(c.is_anonymous) === 1 ? (circle === 'mother' ? 'A brave mother' : 'A supportive dad') : c.author_name,
          content: c.content,
          createdAt: c.created_at,
        }));

      const authorFull = String(p.author_name || '');
      const parts = authorFull.split(' ');
      const shortName = parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : parts[0];

      return {
        id: p.id,
        circle: p.circle,
        isAnonymous: Number(p.is_anonymous) === 1,
        displayName:
          Number(p.is_anonymous) === 1
            ? circle === 'mother'
              ? 'A brave mother'
              : 'A new dad'
            : shortName,
        category: p.category,
        badge: p.badge,
        content: p.content,
        likesCount: Number(p.likes_count),
        likedByMe: Number(p.liked_by_me) > 0,
        commentsCount: Number(p.comments_count),
        comments,
        createdAt: p.created_at,
      };
    });

  res.json({ posts });
});

// POST /api/community/:circle
router.post('/:circle', (req: AuthedRequest, res) => {
  const circle = req.params.circle === 'father' ? 'father' : 'mother';
  if (req.user!.role !== circle) {
    res.status(403).json({ error: 'Cannot post to another role circle.' });
    return;
  }

  const { content, isAnonymous, category, badge } = req.body || {};
  if (!content || !String(content).trim()) {
    res.status(400).json({ error: 'Please write something to share.' });
    return;
  }

  const id = generateId('post');
  db.prepare(`
    INSERT INTO community_posts (id, circle, author_id, is_anonymous, category, badge, content)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    circle,
    req.user!.userId,
    isAnonymous ? 1 : 0,
    category ? String(category) : 'general',
    badge ? String(badge) : null,
    String(content).trim()
  );

  res.status(201).json({ id });
});

// POST /api/community/posts/:postId/like
router.post('/posts/:postId/like', (req: AuthedRequest, res) => {
  const postId = String(req.params.postId);
  const userId = req.user!.userId;
  const existing = db
    .prepare('SELECT 1 FROM community_likes WHERE post_id = ? AND user_id = ?')
    .get(postId, userId);

  if (existing) {
    db.prepare('DELETE FROM community_likes WHERE post_id = ? AND user_id = ?').run(postId, userId);
    res.json({ liked: false });
  } else {
    db.prepare('INSERT INTO community_likes (post_id, user_id) VALUES (?, ?)').run(postId, userId);
    res.json({ liked: true });
  }
});

// POST /api/community/posts/:postId/comments
router.post('/posts/:postId/comments', (req: AuthedRequest, res) => {
  const postId = String(req.params.postId);
  const { content, isAnonymous } = req.body || {};
  if (!content || !String(content).trim()) {
    res.status(400).json({ error: 'Comment cannot be empty.' });
    return;
  }

  const id = generateId('cmt');
  db.prepare(`
    INSERT INTO community_comments (id, post_id, author_id, is_anonymous, content)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, postId, req.user!.userId, isAnonymous ? 1 : 0, String(content).trim());

  res.status(201).json({ id });
});

// POST /api/community/posts/:postId/report (Community Safety & Anti-Misinformation Moderation)
router.post('/posts/:postId/report', (req: AuthedRequest, res) => {
  const postId = String(req.params.postId);
  const reason = String(req.body?.reason || '').trim();
  if (!reason) {
    res.status(400).json({ error: 'Please select or enter a reason for reporting this post.' });
    return;
  }
  const post = db.prepare('SELECT id FROM community_posts WHERE id = ?').get(postId);
  if (!post) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }
  const id = generateId('rep');
  db.prepare(`
    INSERT INTO moderation_reports (id, post_id, reporter_id, reason)
    VALUES (?, ?, ?, ?)
  `).run(id, postId, req.user!.userId, reason);
  res.status(201).json({ id, message: 'Thank you for keeping our community safe. Moderators have been notified.' });
});

export default router;
