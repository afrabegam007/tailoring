import { query } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';

function toSlug(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function listServices(req, res, next) {
  try {
    const includeInactive = req.query.includeInactive === 'true' && req.user;
    const category = req.query.category;

    const conditions = [];
    const params = [];

    if (!includeInactive) {
      conditions.push('is_active = TRUE');
    }
    if (category && category !== 'All') {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT id, slug, title, category, description, starting_price, price_unit, estimated_days, image_url, is_featured, is_active, sort_order, created_at, updated_at
       FROM services
       ${whereClause}
       ORDER BY sort_order ASC, id ASC`,
      params
    );

    return res.json({ services: result.rows });
  } catch (err) {
    return next(err);
  }
}

export async function createService(req, res, next) {
  try {
    const {
      title,
      category,
      description,
      starting_price = null,
      price_unit = 'onwards',
      estimated_days = null,
      image_url = null,
      is_featured = false,
      is_active = true,
      sort_order = 0,
    } = req.body;

    const slug = `${toSlug(title)}-${Date.now().toString(36)}`;
    const uploadedImageUrl = req.file ? `/uploads/services/${req.file.filename}` : image_url;

    const result = await query(
      `INSERT INTO services (slug, title, category, description, starting_price, price_unit, estimated_days, image_url, is_featured, is_active, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        slug,
        title.trim(),
        category.trim(),
        description.trim(),
        starting_price === '' || starting_price === null ? null : Number(starting_price),
        price_unit || 'onwards',
        estimated_days === '' || estimated_days === null ? null : parseInt(estimated_days, 10),
        uploadedImageUrl,
        Boolean(is_featured === true || is_featured === 'true'),
        is_active === false || is_active === 'false' ? false : true,
        parseInt(sort_order || 0, 10),
      ]
    );

    return res.status(201).json({ service: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function updateService(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await query('SELECT * FROM services WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return next(new AppError('Service not found', 404));
    }
    const current = existing.rows[0];

    const {
      title = current.title,
      category = current.category,
      description = current.description,
      starting_price = current.starting_price,
      price_unit = current.price_unit,
      estimated_days = current.estimated_days,
      image_url = current.image_url,
      is_featured = current.is_featured,
      is_active = current.is_active,
      sort_order = current.sort_order,
    } = req.body;

    const uploadedImageUrl = req.file ? `/uploads/services/${req.file.filename}` : image_url;

    const result = await query(
      `UPDATE services
       SET title = $1,
           category = $2,
           description = $3,
           starting_price = $4,
           price_unit = $5,
           estimated_days = $6,
           image_url = $7,
           is_featured = $8,
           is_active = $9,
           sort_order = $10,
           updated_at = NOW()
       WHERE id = $11
       RETURNING *`,
      [
        title.trim(),
        category.trim(),
        description.trim(),
        starting_price === '' || starting_price === null ? null : Number(starting_price),
        price_unit,
        estimated_days === '' || estimated_days === null ? null : parseInt(estimated_days, 10),
        uploadedImageUrl,
        Boolean(is_featured === true || is_featured === 'true'),
        Boolean(is_active === true || is_active === 'true'),
        parseInt(sort_order ?? 0, 10),
        id,
      ]
    );

    return res.json({ service: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function updateServicePricing(req, res, next) {
  try {
    const { id } = req.params;
    const { starting_price, price_unit = 'onwards' } = req.body;

    const result = await query(
      `UPDATE services
       SET starting_price = $1, price_unit = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [
        starting_price === '' || starting_price === null ? null : Number(starting_price),
        price_unit,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return next(new AppError('Service not found', 404));
    }

    return res.json({ service: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function deleteService(req, res, next) {
  try {
    const { id } = req.params;
    const bookingRef = await query('SELECT COUNT(*)::int AS count FROM bookings WHERE service_id = $1', [id]);
    if (bookingRef.rows[0].count > 0) {
      // Soft-archive if referenced by existing bookings
      const archived = await query(
        'UPDATE services SET is_active = FALSE, updated_at = NOW() WHERE id = $1 RETURNING *',
        [id]
      );
      if (archived.rows.length === 0) {
        return next(new AppError('Service not found', 404));
      }
      return res.json({
        message: 'Service archived because it has existing bookings',
        service: archived.rows[0],
      });
    }

    const deleted = await query('DELETE FROM services WHERE id = $1 RETURNING id', [id]);
    if (deleted.rows.length === 0) {
      return next(new AppError('Service not found', 404));
    }
    return res.json({ message: 'Service deleted successfully' });
  } catch (err) {
    return next(err);
  }
}
