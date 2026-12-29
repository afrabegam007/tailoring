import { query } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';

const CONTENT_KEYS = new Set(['homepage', 'about', 'branding']);

function checkContentKey(key) {
  if (!CONTENT_KEYS.has(key)) throw new AppError('Unknown website content section', 404);
}

export async function getPublicContent(req, res, next) {
  try {
    const { key } = req.params;
    checkContentKey(key);
    const result = await query('SELECT content, updated_at FROM site_content WHERE content_key = $1', [key]);
    return res.json({ key, content: result.rows[0]?.content || {}, updated_at: result.rows[0]?.updated_at || null });
  } catch (err) {
    return next(err);
  }
}

export async function updateSiteContent(req, res, next) {
  try {
    const { key } = req.params;
    checkContentKey(key);
    const content = req.body?.content;
    if (!content || Array.isArray(content) || typeof content !== 'object') {
      return next(new AppError('Content must be a JSON object', 400));
    }
    if (Buffer.byteLength(JSON.stringify(content), 'utf8') > 65536) {
      return next(new AppError('Content is too large', 413));
    }

    const result = await query(
      `INSERT INTO site_content (content_key, content, updated_by, updated_at)
       VALUES ($1, $2::jsonb, $3, NOW())
       ON CONFLICT (content_key) DO UPDATE
       SET content = EXCLUDED.content, updated_by = EXCLUDED.updated_by, updated_at = NOW()
       RETURNING content, updated_at`,
      [key, JSON.stringify(content), req.user.id]
    );
    return res.json({ key, ...result.rows[0] });
  } catch (err) {
    return next(err);
  }
}
