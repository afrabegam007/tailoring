import crypto from 'crypto';
import { query, withTransaction } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';

const VALID_STATUSES = ['Pending', 'Confirmed', 'In Progress', 'Ready', 'Delivered', 'Cancelled'];

function generateReferenceNumber() {
  const year = new Date().getFullYear();
  const code = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ND-${year}-${code}`;
}

function parseOptionalNumber(val) {
  if (val === undefined || val === null || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

export async function createBooking(req, res, next) {
  try {
    const {
      customer_name,
      phone,
      email = null,
      address = null,
      service_id,
      dress_type,
      appointment_date,
      delivery_date = null,
      instructions = '',
    } = req.body;

    // Parse measurements (supports JSON string from multipart/form-data or object)
    let measurements = {};
    if (req.body.measurements) {
      measurements =
        typeof req.body.measurements === 'string'
          ? JSON.parse(req.body.measurements)
          : req.body.measurements;
    }

    const serviceCheck = await query('SELECT id, title FROM services WHERE id = $1 AND is_active = TRUE', [
      service_id,
    ]);
    if (serviceCheck.rows.length === 0) {
      return next(new AppError('Selected service is not available', 400));
    }

    const bookingResult = await withTransaction(async (client) => {
      // Upsert customer by phone
      const normalizedPhone = phone.trim();
      const existingCustomer = await client.query(
        'SELECT id FROM customers WHERE phone = $1',
        [normalizedPhone]
      );

      let customerId;
      if (existingCustomer.rows.length > 0) {
        customerId = existingCustomer.rows[0].id;
        await client.query(
          `UPDATE customers
           SET name = COALESCE(NULLIF($1, ''), name),
               email = COALESCE(NULLIF($2, ''), email),
               address = COALESCE(NULLIF($3, ''), address),
               updated_at = NOW()
           WHERE id = $4`,
          [customer_name.trim(), email?.trim() || '', address?.trim() || '', customerId]
        );
      } else {
        const insertedCustomer = await client.query(
          `INSERT INTO customers (name, phone, email, address)
           VALUES ($1, $2, $3, $4)
           RETURNING id`,
          [customer_name.trim(), normalizedPhone, email?.trim() || null, address?.trim() || null]
        );
        customerId = insertedCustomer.rows[0].id;
      }

      const referenceNumber = generateReferenceNumber();
      const insertedBooking = await client.query(
        `INSERT INTO bookings (reference_number, customer_id, service_id, dress_type, appointment_date, delivery_date, status, instructions)
         VALUES ($1, $2, $3, $4, $5, $6, 'Pending', $7)
         RETURNING *`,
        [
          referenceNumber,
          customerId,
          service_id,
          dress_type.trim(),
          appointment_date,
          delivery_date || null,
          instructions?.trim() || null,
        ]
      );
      const booking = insertedBooking.rows[0];

      // Insert measurements
      await client.query(
        `INSERT INTO measurements (
          booking_id, customer_id, unit, blouse_length, shoulder, chest, waist, hip,
          sleeve_length, sleeve_round, armhole, neck_front, neck_back, dress_length, custom_notes
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
        [
          booking.id,
          customerId,
          measurements.unit === 'cm' ? 'cm' : 'inches',
          parseOptionalNumber(measurements.blouse_length),
          parseOptionalNumber(measurements.shoulder),
          parseOptionalNumber(measurements.chest),
          parseOptionalNumber(measurements.waist),
          parseOptionalNumber(measurements.hip),
          parseOptionalNumber(measurements.sleeve_length),
          parseOptionalNumber(measurements.sleeve_round),
          parseOptionalNumber(measurements.armhole),
          parseOptionalNumber(measurements.neck_front),
          parseOptionalNumber(measurements.neck_back),
          parseOptionalNumber(measurements.dress_length),
          measurements.custom_notes || null,
        ]
      );

      // Save uploaded reference images
      const uploadedFiles = req.files || [];
      const savedImages = [];
      for (const file of uploadedFiles) {
        const imgUrl = `/uploads/bookings/${file.filename}`;
        const imgRes = await client.query(
          `INSERT INTO booking_images (booking_id, image_url, original_name, mime_type, size_bytes)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id, image_url, original_name`,
          [booking.id, imgUrl, file.originalname, file.mimetype, file.size]
        );
        savedImages.push(imgRes.rows[0]);
      }

      // Initial status history
      await client.query(
        `INSERT INTO order_status_history (booking_id, previous_status, new_status, note)
         VALUES ($1, NULL, 'Pending', 'Booking created via online atelier form')`,
        [booking.id]
      );

      return {
        ...booking,
        service_title: serviceCheck.rows[0].title,
        customer_name: customer_name.trim(),
        phone: normalizedPhone,
        email: email?.trim() || null,
        images: savedImages,
      };
    });

    return res.status(201).json({
      message: 'Booking confirmed and saved',
      booking: bookingResult,
    });
  } catch (err) {
    return next(err);
  }
}

export async function trackBooking(req, res, next) {
  try {
    const { referenceNumber } = req.params;
    const { phone } = req.query;

    const result = await query(
      `SELECT b.id, b.reference_number, b.dress_type, b.appointment_date, b.delivery_date,
              b.status, b.quoted_price, b.created_at,
              s.title AS service_title, c.name AS customer_name, c.phone AS customer_phone
       FROM bookings b
       JOIN services s ON b.service_id = s.id
       JOIN customers c ON b.customer_id = c.id
       WHERE UPPER(b.reference_number) = UPPER($1)`,
      [referenceNumber.trim()]
    );

    if (result.rows.length === 0) {
      return next(new AppError('Booking reference not found', 404));
    }

    const booking = result.rows[0];
    if (phone && booking.customer_phone !== phone.trim()) {
      return next(new AppError('Phone number does not match this booking reference', 403));
    }

    const historyRes = await query(
      `SELECT previous_status, new_status, note, created_at
       FROM order_status_history
       WHERE booking_id = $1
       ORDER BY created_at ASC`,
      [booking.id]
    );

    return res.json({
      booking: {
        reference_number: booking.reference_number,
        service_title: booking.service_title,
        dress_type: booking.dress_type,
        appointment_date: booking.appointment_date,
        delivery_date: booking.delivery_date,
        status: booking.status,
        quoted_price: booking.quoted_price,
        customer_name: booking.customer_name,
        created_at: booking.created_at,
        history: historyRes.rows,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function listBookings(req, res, next) {
  try {
    const { status, search } = req.query;
    const conditions = [];
    const params = [];

    if (status && status !== 'All') {
      params.push(status);
      conditions.push(`b.status = $${params.length}`);
    }
    if (search) {
      params.push(`%${search.trim()}%`);
      conditions.push(
        `(b.reference_number ILIKE $${params.length} OR c.name ILIKE $${params.length} OR c.phone ILIKE $${params.length} OR b.dress_type ILIKE $${params.length})`
      );
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await query(
      `SELECT b.*, c.name AS customer_name, c.phone AS customer_phone, c.email AS customer_email,
              s.title AS service_title, s.category AS service_category
       FROM bookings b
       JOIN customers c ON b.customer_id = c.id
       JOIN services s ON b.service_id = s.id
       ${whereClause}
       ORDER BY b.created_at DESC`,
      params
    );

    return res.json({ bookings: result.rows });
  } catch (err) {
    return next(err);
  }
}

export async function getBookingDetail(req, res, next) {
  try {
    const { id } = req.params;
    const bookingRes = await query(
      `SELECT b.*, c.name AS customer_name, c.phone AS customer_phone, c.email AS customer_email, c.address AS customer_address,
              s.title AS service_title
       FROM bookings b
       JOIN customers c ON b.customer_id = c.id
       JOIN services s ON b.service_id = s.id
       WHERE b.id = $1`,
      [id]
    );

    if (bookingRes.rows.length === 0) {
      return next(new AppError('Booking not found', 404));
    }

    const [measurementsRes, imagesRes, historyRes] = await Promise.all([
      query('SELECT * FROM measurements WHERE booking_id = $1', [id]),
      query('SELECT * FROM booking_images WHERE booking_id = $1 ORDER BY created_at ASC', [id]),
      query(
        `SELECT h.*, u.name AS changed_by_name
         FROM order_status_history h
         LEFT JOIN users u ON h.changed_by = u.id
         WHERE h.booking_id = $1
         ORDER BY h.created_at ASC`,
        [id]
      ),
    ]);

    return res.json({
      booking: bookingRes.rows[0],
      measurements: measurementsRes.rows[0] || null,
      images: imagesRes.rows,
      history: historyRes.rows,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateBookingStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status, note = '' } = req.body;

    if (!VALID_STATUSES.includes(status)) {
      return next(new AppError('Invalid booking status', 400));
    }

    const updated = await withTransaction(async (client) => {
      const currentRes = await client.query('SELECT id, status FROM bookings WHERE id = $1', [id]);
      if (currentRes.rows.length === 0) {
        throw new AppError('Booking not found', 404);
      }

      const previousStatus = currentRes.rows[0].status;
      const updateRes = await client.query(
        'UPDATE bookings SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
        [status, id]
      );

      await client.query(
        `INSERT INTO order_status_history (booking_id, previous_status, new_status, changed_by, note)
         VALUES ($1, $2, $3, $4, $5)`,
        [id, previousStatus, status, req.user?.id || null, note || `Status updated to ${status}`]
      );

      return updateRes.rows[0];
    });

    return res.json({ booking: updated });
  } catch (err) {
    return next(err);
  }
}

export async function updateBookingDetails(req, res, next) {
  try {
    const { id } = req.params;
    const { delivery_date, quoted_price, instructions } = req.body;

    const existing = await query('SELECT * FROM bookings WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return next(new AppError('Booking not found', 404));
    }
    const current = existing.rows[0];

    const result = await query(
      `UPDATE bookings
       SET delivery_date = $1,
           quoted_price = $2,
           instructions = $3,
           updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [
        delivery_date === undefined ? current.delivery_date : delivery_date || null,
        quoted_price === undefined ? current.quoted_price : parseOptionalNumber(quoted_price),
        instructions === undefined ? current.instructions : instructions,
        id,
      ]
    );

    return res.json({ booking: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}
