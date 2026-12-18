import { Router } from 'express';
import { dbAll, dbGet, dbRun, generateId } from '../db.js';
import { asyncHandler, type AuthedRequest, requireAuth, requireRole } from '../auth.js';

const router = Router();
router.use(requireAuth, requireRole('mother', 'father'));

// GET /api/community/:circle
router.get(
  '/:circle',
  asyncHandler(async (req: AuthedRequest, res) => {
    const circle = req.params.circle === 'father' ? 'father' : 'mother';
    const userId = req.user!.userId;

    if (req.user!.role !== circle) {
      res.status(403).json({ error: 'You can only access your role community circle.' });
      return;
    }

    const rawPosts = await dbAll<Record<string, unknown>>(
      `SELECT p.id, p.circle, p.author_id, p.is_anonymous, p.category, p.badge, p.content, p.created_at,
              u.full_name as author_name, u.avatar_url as author_avatar,
              (SELECT COUNT(*) FROM community_likes cl WHERE cl.post_id = p.id) as likes_count,
              (SELECT COUNT(*) FROM community_likes cl WHERE cl.post_id = p.id AND cl.user_id = ?) as liked_by_me,
              (SELECT COUNT(*) FROM community_comments cc WHERE cc.post_id = p.id) as comments_count
       FROM community_posts p
       JOIN users u ON u.id = p.author_id
       WHERE p.circle = ?
       ORDER BY p.created_at DESC
       LIMIT 40`,
      userId,
      circle
    );

    const posts = await Promise.all(
      rawPosts.map(async (p) => {
        const rawComments = await dbAll<Record<string, unknown>>(
          `SELECT cc.id, cc.author_id, cc.is_anonymous, cc.content, cc.created_at,
                  u.full_name as author_name, u.avatar_url as author_avatar
           FROM community_comments cc
           JOIN users u ON u.id = cc.author_id
           WHERE cc.post_id = ?
           ORDER BY cc.created_at ASC`,
          String(p.id)
        );

        const comments = rawComments.map((c) => {
          const anon = Number(c.is_anonymous) === 1;
          return {
            id: c.id,
            isAnonymous: anon,
            isMine: String(c.author_id) === userId,
            displayName: anon
              ? circle === 'mother'
                ? 'A brave mother'
                : 'A supportive dad'
              : c.author_name,
            avatarUrl: anon ? null : (c.author_avatar as string | null) || null,
            content: c.content,
            createdAt: c.created_at,
          };
        });

        const anon = Number(p.is_anonymous) === 1;
        const authorFull = String(p.author_name || '');
        const parts = authorFull.split(' ');
        const shortName = parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : parts[0];

        return {
          id: p.id,
          circle: p.circle,
          isAnonymous: anon,
          isMine: String(p.author_id) === userId,
          displayName: anon
            ? circle === 'mother'
              ? 'A brave mother'
              : 'A new dad'
            : shortName,
          avatarUrl: anon ? null : (p.author_avatar as string | null) || null,
          category: p.category,
          badge: p.badge,
          content: p.content,
          likesCount: Number(p.likes_count),
          likedByMe: Number(p.liked_by_me) > 0,
          commentsCount: Number(p.comments_count),
          comments,
          createdAt: p.created_at,
        };
      })
    );

    res.json({ posts });
  })
);

// POST /api/community/:circle
router.post(
  '/:circle',
  asyncHandler(async (req: AuthedRequest, res) => {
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
    await dbRun(
      `INSERT INTO community_posts (id, circle, author_id, is_anonymous, category, badge, content)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      id,
      circle,
      req.user!.userId,
      isAnonymous ? 1 : 0,
      category ? String(category) : 'general',
      badge ? String(badge) : null,
      String(content).trim()
    );

    res.status(201).json({ id });
  })
);

// DELETE /api/community/posts/:postId (author only)
router.delete(
  '/posts/:postId',
  asyncHandler(async (req: AuthedRequest, res) => {
    const postId = String(req.params.postId);
    const post = await dbGet<{ id: string; author_id: string }>(
      'SELECT id, author_id FROM community_posts WHERE id = ?',
      postId
    );
    if (!post) {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }
    if (post.author_id !== req.user!.userId) {
      res.status(403).json({ error: 'You can only delete your own posts.' });
      return;
    }
    await dbRun('DELETE FROM community_posts WHERE id = ?', postId);
    res.json({ ok: true });
  })
);

// POST /api/community/posts/:postId/like
router.post(
  '/posts/:postId/like',
  asyncHandler(async (req: AuthedRequest, res) => {
    const postId = String(req.params.postId);
    const userId = req.user!.userId;

    const post = await dbGet<{ id: string; circle: string }>(
      'SELECT id, circle FROM community_posts WHERE id = ?',
      postId
    );
    if (!post) {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }
    if (post.circle !== req.user!.role) {
      res.status(403).json({ error: 'You can only interact with posts in your own circle.' });
      return;
    }

    const existing = await dbGet(
      'SELECT 1 as ok FROM community_likes WHERE post_id = ? AND user_id = ?',
      postId,
      userId
    );

    if (existing) {
      await dbRun('DELETE FROM community_likes WHERE post_id = ? AND user_id = ?', postId, userId);
      res.json({ liked: false });
    } else {
      await dbRun('INSERT INTO community_likes (post_id, user_id) VALUES (?, ?)', postId, userId);
      res.json({ liked: true });
    }
  })
);

// POST /api/community/posts/:postId/comments
router.post(
  '/posts/:postId/comments',
  asyncHandler(async (req: AuthedRequest, res) => {
    const postId = String(req.params.postId);
    const { content, isAnonymous } = req.body || {};
    if (!content || !String(content).trim()) {
      res.status(400).json({ error: 'Comment cannot be empty.' });
      return;
    }

    const post = await dbGet<{ id: string; circle: string }>(
      'SELECT id, circle FROM community_posts WHERE id = ?',
      postId
    );
    if (!post) {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }
    if (post.circle !== req.user!.role) {
      res.status(403).json({ error: 'You can only comment on posts in your own circle.' });
      return;
    }

    const id = generateId('cmt');
    await dbRun(
      `INSERT INTO community_comments (id, post_id, author_id, is_anonymous, content)
       VALUES (?, ?, ?, ?, ?)`,
      id,
      postId,
      req.user!.userId,
      isAnonymous ? 1 : 0,
      String(content).trim()
    );

    res.status(201).json({ id });
  })
);

// DELETE /api/community/comments/:commentId (author only)
router.delete(
  '/comments/:commentId',
  asyncHandler(async (req: AuthedRequest, res) => {
    const commentId = String(req.params.commentId);
    const cmt = await dbGet<{ id: string; author_id: string }>(
      'SELECT id, author_id FROM community_comments WHERE id = ?',
      commentId
    );
    if (!cmt) {
      res.status(404).json({ error: 'Comment not found.' });
      return;
    }
    if (cmt.author_id !== req.user!.userId) {
      res.status(403).json({ error: 'You can only delete your own comments.' });
      return;
    }
    await dbRun('DELETE FROM community_comments WHERE id = ?', commentId);
    res.json({ ok: true });
  })
);

// POST /api/community/posts/:postId/report
router.post(
  '/posts/:postId/report',
  asyncHandler(async (req: AuthedRequest, res) => {
    const postId = String(req.params.postId);
    const reason = String(req.body?.reason || '').trim();
    if (!reason) {
      res.status(400).json({ error: 'Please select or enter a reason for reporting this post.' });
      return;
    }
    const post = await dbGet<{ id: string; circle: string }>(
      'SELECT id, circle FROM community_posts WHERE id = ?',
      postId
    );
    if (!post) {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }
    if (post.circle !== req.user!.role) {
      res.status(403).json({ error: 'You can only report posts in your own circle.' });
      return;
    }
    const id = generateId('rep');
    await dbRun(
      `INSERT INTO moderation_reports (id, post_id, reporter_id, reason)
       VALUES (?, ?, ?, ?)`,
      id,
      postId,
      req.user!.userId,
      reason
    );
    res.status(201).json({
      id,
      message: 'Thank you for keeping our community safe. Moderators have been notified.',
    });
  })
);

export default router;
