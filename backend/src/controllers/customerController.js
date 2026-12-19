import { query } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';

export async function listCustomers(req, res, next) {
  try {
    const { search } = req.query;
    const params = [];
    let whereClause = '';

    if (search) {
      params.push(`%${search.trim()}%`);
      whereClause = `WHERE c.name ILIKE $1 OR c.phone ILIKE $1 OR COALESCE(c.email, '') ILIKE $1`;
    }

    const result = await query(
      `SELECT c.*,
              COUNT(b.id)::int AS total_bookings,
              MAX(b.created_at) AS last_booking_at
       FROM customers c
       LEFT JOIN bookings b ON c.id = b.customer_id
       ${whereClause}
       GROUP BY c.id
       ORDER BY c.created_at DESC`,
      params
    );

    return res.json({ customers: result.rows });
  } catch (err) {
    return next(err);
  }
}

export async function getCustomerDetail(req, res, next) {
  try {
    const { id } = req.params;
    const customerRes = await query('SELECT * FROM customers WHERE id = $1', [id]);
    if (customerRes.rows.length === 0) {
      return next(new AppError('Customer not found', 404));
    }

    const bookingsRes = await query(
      `SELECT b.*, s.title AS service_title
       FROM bookings b
       JOIN services s ON b.service_id = s.id
       WHERE b.customer_id = $1
       ORDER BY b.created_at DESC`,
      [id]
    );

    return res.json({
      customer: customerRes.rows[0],
      bookings: bookingsRes.rows,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateCustomer(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await query('SELECT * FROM customers WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return next(new AppError('Customer not found', 404));
    }
    const current = existing.rows[0];

    const {
      name = current.name,
      phone = current.phone,
      email = current.email,
      address = current.address,
      notes = current.notes,
    } = req.body;

    const result = await query(
      `UPDATE customers
       SET name = $1, phone = $2, email = $3, address = $4, notes = $5, updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [name.trim(), phone.trim(), email || null, address || null, notes || null, id]
    );

    return res.json({ customer: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}
