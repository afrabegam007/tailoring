import { query } from '../config/db.js';

export async function getDashboardStats(_req, res, next) {
  try {
    const [
      bookingsTotalRes,
      bookingsByStatusRes,
      customersRes,
      servicesRes,
      galleryRes,
      designsRes,
      enquiriesRes,
      reviewsRes,
      recentBookingsRes,
    ] = await Promise.all([
      query('SELECT COUNT(*)::int AS total FROM bookings'),
      query('SELECT status, COUNT(*)::int AS count FROM bookings GROUP BY status'),
      query('SELECT COUNT(*)::int AS total FROM customers'),
      query('SELECT COUNT(*)::int AS total FROM services WHERE is_active = TRUE'),
      query('SELECT COUNT(*)::int AS total FROM gallery'),
      query('SELECT COUNT(*)::int AS total FROM service_designs WHERE is_active = TRUE'),
      query("SELECT COUNT(*)::int AS total FROM enquiries WHERE status = 'New'"),
      query('SELECT COUNT(*)::int AS total FROM reviews'),
      query(
        `SELECT b.id, b.reference_number, b.dress_type, b.status, b.appointment_date, b.created_at,
                c.name AS customer_name, c.phone AS customer_phone, s.title AS service_title
         FROM bookings b
         JOIN customers c ON b.customer_id = c.id
         JOIN services s ON b.service_id = s.id
         ORDER BY b.created_at DESC
         LIMIT 6`
      ),
    ]);

    const statusCounts = {
      Pending: 0,
      Confirmed: 0,
      'In Progress': 0,
      Ready: 0,
      Delivered: 0,
      Cancelled: 0,
    };
    for (const row of bookingsByStatusRes.rows) {
      statusCounts[row.status] = row.count;
    }

    return res.json({
      stats: {
        totalBookings: bookingsTotalRes.rows[0].total,
        statusCounts,
        totalCustomers: customersRes.rows[0].total,
        activeServices: servicesRes.rows[0].total,
        galleryItems: galleryRes.rows[0].total,
        serviceDesigns: designsRes.rows[0].total,
        newEnquiries: enquiriesRes.rows[0].total,
        totalReviews: reviewsRes.rows[0].total,
      },
      recentBookings: recentBookingsRes.rows,
    });
  } catch (err) {
    return next(err);
  }
}
