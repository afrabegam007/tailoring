import { query } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';

const VALID_ENQUIRY_STATUSES = ['New', 'Contacted', 'Resolved', 'Archived'];

export async function createEnquiry(req, res, next) {
  try {
    const { name, phone, email = null, subject = '', message } = req.body;

    const result = await query(
      `INSERT INTO enquiries (name, phone, email, subject, message)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, phone, email, subject, status, created_at`,
      [name.trim(), phone.trim(), email?.trim() || null, subject?.trim() || null, message.trim()]
    );

    return res.status(201).json({
      message: 'Enquiry submitted successfully',
      enquiry: result.rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

export async function listEnquiries(req, res, next) {
  try {
    const { status } = req.query;
    const params = [];
    let whereClause = '';

    if (status && status !== 'All') {
      params.push(status);
      whereClause = 'WHERE status = $1';
    }

    const result = await query(
      `SELECT * FROM enquiries ${whereClause} ORDER BY created_at DESC`,
      params
    );

    return res.json({ enquiries: result.rows });
  } catch (err) {
    return next(err);
  }
}

export async function updateEnquiry(req, res, next) {
  try {
    const { id } = req.params;
    const { status, admin_notes } = req.body;

    if (status && !VALID_ENQUIRY_STATUSES.includes(status)) {
      return next(new AppError('Invalid enquiry status', 400));
    }

    const existing = await query('SELECT * FROM enquiries WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return next(new AppError('Enquiry not found', 404));
    }
    const current = existing.rows[0];

    const result = await query(
      `UPDATE enquiries
       SET status = $1, admin_notes = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [
        status || current.status,
        admin_notes === undefined ? current.admin_notes : admin_notes,
        id,
      ]
    );

    return res.json({ enquiry: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}
