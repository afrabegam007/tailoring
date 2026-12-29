import { query } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';

const VALID_REVIEW_STATUSES = ['pending', 'approved', 'rejected'];

function sanitizeText(value) {
  return String(value ?? '')
    .replace(/[<>]/g, '')
    .trim();
}

export async function listPublicReviews(_req, res, next) {
  try {
    const [reviewsRes, distRes] = await Promise.all([
      query(
        `SELECT id, customer_name, rating, review_title, review_text, status, is_featured, created_at
         FROM reviews
         WHERE status = 'approved'
         ORDER BY is_featured DESC, created_at DESC`
      ),
      query(
        `SELECT rating, COUNT(*)::int AS count
         FROM reviews
         WHERE status = 'approved'
         GROUP BY rating`
      ),
    ]);

    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let totalReviews = 0;
    let ratingSum = 0;

    for (const row of distRes.rows) {
      const r = Number(row.rating);
      const count = Number(row.count);
      if (r >= 1 && r <= 5) {
        distribution[r] = count;
        totalReviews += count;
        ratingSum += r * count;
      }
    }

    const averageRating = totalReviews > 0 ? Number((ratingSum / totalReviews).toFixed(1)) : 0;

    return res.json({
      reviews: reviewsRes.rows,
      summary: {
        averageRating,
        totalReviews,
        distribution,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createReview(req, res, next) {
  try {
    const customerName = sanitizeText(req.body.customer_name);
    const reviewTitle = sanitizeText(req.body.review_title || '');
    const reviewText = sanitizeText(req.body.review_text);
    const rating = parseInt(req.body.rating, 10);

    if (!customerName) {
      return next(new AppError('Customer name is required', 400));
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return next(new AppError('Rating must be an integer between 1 and 5', 400));
    }
    if (!reviewText) {
      return next(new AppError('Written review is required', 400));
    }

    const result = await query(
      `INSERT INTO reviews (customer_name, rating, review_title, review_text, status)
       VALUES ($1, $2, $3, $4, 'pending')
       RETURNING id, customer_name, rating, review_title, review_text, status, created_at`,
      [customerName, rating, reviewTitle || null, reviewText]
    );

    return res.status(201).json({
      message: 'Thank you! Your review has been submitted and is pending approval.',
      review: result.rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

export async function listAdminReviews(req, res, next) {
  try {
    const { status } = req.query;
    const params = [];
    let whereClause = '';

    if (status && status !== 'All' && VALID_REVIEW_STATUSES.includes(status)) {
      params.push(status);
      whereClause = 'WHERE status = $1';
    }

    const result = await query(
      `SELECT id, customer_name, rating, review_title, review_text, status, is_featured, created_at, updated_at
       FROM reviews
       ${whereClause}
       ORDER BY is_featured DESC, created_at DESC`,
      params
    );

    return res.json({ reviews: result.rows });
  } catch (err) {
    return next(err);
  }
}

export async function updateReviewStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status, is_featured: isFeatured } = req.body;

    if (status !== undefined && !VALID_REVIEW_STATUSES.includes(status)) {
      return next(new AppError('Invalid review status. Must be pending, approved, or rejected.', 400));
    }
    if (status === undefined && typeof isFeatured !== 'boolean') {
      return next(new AppError('Provide a review status or featured setting', 400));
    }

    const result = await query(
      `UPDATE reviews
       SET status = COALESCE($1, status), is_featured = COALESCE($2, is_featured), updated_at = NOW()
       WHERE id = $3
       RETURNING id, customer_name, rating, review_title, review_text, status, is_featured, created_at, updated_at`,
      [status ?? null, typeof isFeatured === 'boolean' ? isFeatured : null, id]
    );

    if (result.rows.length === 0) {
      return next(new AppError('Review not found', 404));
    }

    return res.json({ review: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function deleteReview(req, res, next) {
  try {
    const { id } = req.params;
    const result = await query('DELETE FROM reviews WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return next(new AppError('Review not found', 404));
    }
    return res.json({ message: 'Review deleted successfully' });
  } catch (err) {
    return next(err);
  }
}
