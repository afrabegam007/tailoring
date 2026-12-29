import { query } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} from '../services/cloudinaryService.js';

function optimizeCloudinaryUrl(url) {
  if (!url || !url.includes('res.cloudinary.com') || url.includes('/f_auto,q_auto/')) {
    return url;
  }
  return url.replace('/image/upload/', '/image/upload/f_auto,q_auto/');
}

export async function getServiceWithDesigns(req, res, next) {
  try {
    const { slugOrId } = req.params;
    const isNumeric = /^\d+$/.test(slugOrId);

    const serviceRes = await query(
      `SELECT id, slug, title, category, description, starting_price, price_unit,
              estimated_days, image_url, is_featured, is_active, sort_order
       FROM services
       WHERE ${isNumeric ? 'id = $1' : 'slug = $1'} AND is_active = TRUE`,
      [isNumeric ? parseInt(slugOrId, 10) : slugOrId]
    );

    if (serviceRes.rows.length === 0) {
      return next(new AppError('Service not found', 404));
    }

    const service = serviceRes.rows[0];
    const designsRes = await query(
      `SELECT id, service_id, design_name, category, description, image_url,
              cloudinary_public_id, is_active, sort_order, created_at
       FROM service_designs
       WHERE service_id = $1 AND is_active = TRUE
       ORDER BY sort_order ASC, id ASC`,
      [service.id]
    );

    const designs = designsRes.rows.map((d) => ({
      ...d,
      image_url: optimizeCloudinaryUrl(d.image_url),
    }));

    const categoryRes = await query(
      'SELECT name FROM service_design_categories WHERE service_id = $1 ORDER BY sort_order ASC, id ASC',
      [service.id]
    );
    const categories = categoryRes.rows.map((row) => row.name);

    return res.json({
      service: {
        ...service,
        image_url: optimizeCloudinaryUrl(service.image_url),
      },
      designs,
      categories,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listAdminServiceDesigns(req, res, next) {
  try {
    const { service_id } = req.query;
    const params = [];
    let whereClause = '';

    if (service_id) {
      params.push(parseInt(service_id, 10));
      whereClause = 'WHERE sd.service_id = $1';
    }

    const result = await query(
      `SELECT sd.*, s.title AS service_title, s.slug AS service_slug
       FROM service_designs sd
       JOIN services s ON sd.service_id = s.id
       ${whereClause}
       ORDER BY s.sort_order ASC, sd.sort_order ASC, sd.id ASC`,
      params
    );

    return res.json({ designs: result.rows });
  } catch (err) {
    return next(err);
  }
}

export async function createServiceDesign(req, res, next) {
  try {
    const {
      service_id,
      design_name,
      category,
      description,
      image_url = '',
      is_active = true,
      sort_order = 0,
    } = req.body;

    const serviceCheck = await query('SELECT id FROM services WHERE id = $1', [service_id]);
    if (serviceCheck.rows.length === 0) {
      return next(new AppError('Selected service does not exist', 400));
    }

    let publicId = null;
    let finalImageUrl = image_url ? image_url.trim() : '';

    if (req.file) {
      const uploaded = await uploadBufferToCloudinary(
        req.file.buffer,
        'ninila-designs/service-designs'
      );
      publicId = uploaded.public_id;
      finalImageUrl = optimizeCloudinaryUrl(uploaded.secure_url);
    }

    if (!finalImageUrl) {
      return next(new AppError('An image file or image URL is required', 400));
    }

    const result = await query(
      `INSERT INTO service_designs
        (service_id, design_name, category, description, image_url, cloudinary_public_id, is_active, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        parseInt(service_id, 10),
        design_name.trim(),
        category.trim(),
        description.trim(),
        finalImageUrl,
        publicId,
        is_active === false || is_active === 'false' ? false : true,
        parseInt(sort_order || 0, 10),
      ]
    );

    await query(
      `INSERT INTO service_design_categories (service_id, name, sort_order)
       VALUES ($1, $2, $3) ON CONFLICT (service_id, name) DO NOTHING`,
      [parseInt(service_id, 10), category.trim(), parseInt(sort_order ?? 0, 10)]
    );

    return res.status(201).json({ design: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function updateServiceDesign(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await query('SELECT * FROM service_designs WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return next(new AppError('Service design not found', 404));
    }
    const current = existing.rows[0];

    const {
      service_id = current.service_id,
      design_name = current.design_name,
      category = current.category,
      description = current.description,
      image_url = current.image_url,
      is_active = current.is_active,
      sort_order = current.sort_order,
    } = req.body;

    let publicId = current.cloudinary_public_id;
    let finalImageUrl = image_url;

    if (req.file) {
      const uploaded = await uploadBufferToCloudinary(
        req.file.buffer,
        'ninila-designs/service-designs'
      );
      if (current.cloudinary_public_id) {
        await deleteFromCloudinary(current.cloudinary_public_id).catch(() => {});
      }
      publicId = uploaded.public_id;
      finalImageUrl = optimizeCloudinaryUrl(uploaded.secure_url);
    }

    const result = await query(
      `UPDATE service_designs
       SET service_id = $1,
           design_name = $2,
           category = $3,
           description = $4,
           image_url = $5,
           cloudinary_public_id = $6,
           is_active = $7,
           sort_order = $8,
           updated_at = NOW()
       WHERE id = $9
       RETURNING *`,
      [
        parseInt(service_id, 10),
        design_name.trim(),
        category.trim(),
        description.trim(),
        finalImageUrl,
        publicId,
        Boolean(is_active === true || is_active === 'true'),
        parseInt(sort_order ?? 0, 10),
        id,
      ]
    );

    await query(
      `INSERT INTO service_design_categories (service_id, name, sort_order)
       VALUES ($1, $2, $3) ON CONFLICT (service_id, name) DO NOTHING`,
      [parseInt(service_id, 10), category.trim(), parseInt(sort_order ?? 0, 10)]
    );

    return res.json({ design: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function deleteServiceDesign(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await query(
      'SELECT id, cloudinary_public_id FROM service_designs WHERE id = $1',
      [id]
    );
    if (existing.rows.length === 0) {
      return next(new AppError('Service design not found', 404));
    }

    const { cloudinary_public_id: publicId } = existing.rows[0];
    if (publicId) {
      await deleteFromCloudinary(publicId).catch(() => {});
    }

    await query('DELETE FROM service_designs WHERE id = $1', [id]);
    return res.json({ message: 'Service design removed' });
  } catch (err) {
    return next(err);
  }
}
