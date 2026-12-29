import { query } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
  verifyCloudinaryConnection,
} from '../services/cloudinaryService.js';

export async function listGallery(req, res, next) {
  try {
    const { category } = req.query;
    const params = [];
    let whereClause = '';

    if (category && category !== 'All') {
      params.push(category);
      whereClause = 'WHERE category = $1';
    }

    const result = await query(
      `SELECT id, title, category, description,
              COALESCE(secure_url, image_url) AS image_url,
              secure_url, public_id, is_featured, sort_order, created_at
       FROM gallery
       ${whereClause}
       ORDER BY sort_order ASC, created_at DESC`,
      params
    );

    const categoriesRes = await query(
      'SELECT DISTINCT category FROM gallery ORDER BY category ASC'
    );

    return res.json({
      items: result.rows,
      categories: categoriesRes.rows.map((r) => r.category),
    });
  } catch (err) {
    return next(err);
  }
}

export async function createGalleryItem(req, res, next) {
  try {
    const {
      title,
      category,
      description = '',
      image_url = '',
      is_featured = false,
      sort_order = 0,
    } = req.body;

    let publicId = null;
    let secureUrl = image_url ? image_url.trim() : null;

    if (req.file) {
      const uploadResult = await uploadBufferToCloudinary(
        req.file.buffer,
        'ninila-designs/gallery'
      );
      publicId = uploadResult.public_id;
      secureUrl = uploadResult.secure_url;
    }

    if (!secureUrl) {
      return next(new AppError('An image file or image URL is required', 400));
    }

    const result = await query(
      `INSERT INTO gallery (title, category, description, image_url, public_id, secure_url, is_featured, sort_order, uploaded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, title, category, description, image_url, public_id, secure_url, is_featured, sort_order, created_at`,
      [
        title.trim(),
        category.trim(),
        description.trim(),
        secureUrl,
        publicId,
        secureUrl,
        Boolean(is_featured === true || is_featured === 'true'),
        parseInt(sort_order || 0, 10),
        req.user?.id || null,
      ]
    );

    return res.status(201).json({ item: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function updateGalleryItem(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await query('SELECT * FROM gallery WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return next(new AppError('Gallery item not found', 404));
    }
    const current = existing.rows[0];

    const {
      title = current.title,
      category = current.category,
      description = current.description,
      image_url = current.image_url,
      is_featured = current.is_featured,
      sort_order = current.sort_order,
    } = req.body;

    let publicId = current.public_id;
    let secureUrl = current.secure_url || image_url;

    if (req.file) {
      const uploadResult = await uploadBufferToCloudinary(
        req.file.buffer,
        'ninila-designs/gallery'
      );
      if (current.public_id) {
        await deleteFromCloudinary(current.public_id).catch(() => {});
      }
      publicId = uploadResult.public_id;
      secureUrl = uploadResult.secure_url;
    }

    const result = await query(
      `UPDATE gallery
       SET title = $1, category = $2, description = $3, image_url = $4, public_id = $5, secure_url = $6,
           is_featured = $7, sort_order = $8, updated_at = NOW()
       WHERE id = $9
       RETURNING id, title, category, description, image_url, public_id, secure_url, is_featured, sort_order, created_at`,
      [
        title.trim(),
        category.trim(),
        (description || '').trim(),
        secureUrl,
        publicId,
        secureUrl,
        Boolean(is_featured === true || is_featured === 'true'),
        parseInt(sort_order ?? 0, 10),
        id,
      ]
    );

    return res.json({ item: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function deleteGalleryItem(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await query('SELECT id, public_id FROM gallery WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return next(new AppError('Gallery item not found', 404));
    }

    const { public_id: publicId } = existing.rows[0];
    if (publicId) {
      await deleteFromCloudinary(publicId).catch(() => {});
    }

    await query('DELETE FROM gallery WHERE id = $1', [id]);
    return res.json({ message: 'Gallery item removed' });
  } catch (err) {
    return next(err);
  }
}

export async function checkCloudinaryHealth(_req, res, next) {
  try {
    const ping = await verifyCloudinaryConnection();
    return res.json({
      status: 'connected',
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      ping,
    });
  } catch (err) {
    return next(new AppError(`Cloudinary connection failed: ${err.message}`, 503));
  }
}
