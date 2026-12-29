import { query, withTransaction } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';

export async function listDesignCategories(_req, res, next) {
  try {
    const result = await query(
      `SELECT c.id, c.service_id, c.name, c.sort_order, s.title AS service_title,
              COUNT(d.id)::int AS design_count
       FROM service_design_categories c
       JOIN services s ON s.id = c.service_id
       LEFT JOIN service_designs d ON d.service_id = c.service_id AND d.category = c.name
       GROUP BY c.id, s.title, s.sort_order
       ORDER BY s.sort_order, c.sort_order, c.id`
    );
    return res.json({ categories: result.rows });
  } catch (err) { return next(err); }
}

export async function createDesignCategory(req, res, next) {
  try {
    const { service_id, name, sort_order = 0 } = req.body;
    const service = await query('SELECT id FROM services WHERE id = $1', [service_id]);
    if (!service.rows[0]) return next(new AppError('Selected service does not exist', 400));
    const result = await query(
      `INSERT INTO service_design_categories (service_id, name, sort_order)
       VALUES ($1, $2, $3) RETURNING *`,
      [service_id, name.trim(), parseInt(sort_order, 10) || 0]
    );
    return res.status(201).json({ category: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') return next(new AppError('This filter already exists for the selected service', 409));
    return next(err);
  }
}

export async function updateDesignCategory(req, res, next) {
  try {
    const { id } = req.params;
    const { name, sort_order } = req.body;
    const updated = await withTransaction(async (client) => {
      const current = await client.query('SELECT * FROM service_design_categories WHERE id = $1', [id]);
      if (!current.rows[0]) return null;
      const oldName = current.rows[0].name;
      const newName = name === undefined ? oldName : name.trim();
      const result = await client.query(
        `UPDATE service_design_categories SET name = $1, sort_order = $2, updated_at = NOW()
         WHERE id = $3 RETURNING *`,
        [newName, sort_order === undefined ? current.rows[0].sort_order : parseInt(sort_order, 10) || 0, id]
      );
      if (newName !== oldName) {
        await client.query(
          'UPDATE service_designs SET category = $1, updated_at = NOW() WHERE service_id = $2 AND category = $3',
          [newName, current.rows[0].service_id, oldName]
        );
      }
      return result.rows[0];
    });
    if (!updated) return next(new AppError('Service filter not found', 404));
    return res.json({ category: updated });
  } catch (err) {
    if (err.code === '23505') return next(new AppError('This filter already exists for the selected service', 409));
    return next(err);
  }
}

export async function deleteDesignCategory(req, res, next) {
  try {
    const category = await query('SELECT id, service_id, name FROM service_design_categories WHERE id = $1', [req.params.id]);
    if (!category.rows[0]) return next(new AppError('Service filter not found', 404));
    const { service_id: serviceId, name } = category.rows[0];
    const designs = await query(
      'SELECT COUNT(*)::int AS total FROM service_designs WHERE service_id = $1 AND category = $2',
      [serviceId, name]
    );
    if (designs.rows[0].total > 0) return next(new AppError('Reassign this filter’s designs before deleting it', 409));
    await query('DELETE FROM service_design_categories WHERE id = $1', [req.params.id]);
    return res.json({ message: 'Service filter removed' });
  } catch (err) { return next(err); }
}
