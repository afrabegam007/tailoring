import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import request from 'supertest';
import { newDb } from 'pg-mem';
import { getPool, setPool } from '../src/config/db.js';
import { initializeDatabase, seedServiceDesigns } from '../src/db/initDb.js';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';

let app;
let adminToken;
let firstServiceId;
let createdBookingId;
let createdReference;

before(async () => {
  const mem = newDb({ autoCreateForeignKeyIndices: true });
  const pgAdapter = mem.adapters.createPg();
  const memPool = new pgAdapter.Pool();
  setPool(memPool);
  await initializeDatabase(memPool);

  const designCountBefore = (await memPool.query('SELECT COUNT(*)::int AS count FROM service_designs')).rows[0].count;
  await seedServiceDesigns(memPool);
  assert.equal((await memPool.query('SELECT COUNT(*)::int AS count FROM service_designs')).rows[0].count, designCountBefore);

  app = createApp();
});

describe('Ninila Designs REST API', () => {
  it('GET /api/health returns ok and connected database', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.database, 'connected');
  });

  it('GET /api/services returns all 12 seeded services', async () => {
    const res = await request(app).get('/api/services');
    assert.equal(res.status, 200);
    assert.equal(res.body.services.length, 12);
    firstServiceId = res.body.services[0].id;
  });

  it('GET /api/gallery returns seeded gallery items and categories', async () => {
    const res = await request(app).get('/api/gallery');
    assert.equal(res.status, 200);
    assert.ok(res.body.items.length >= 4);
    assert.ok(res.body.categories.length >= 4);
  });

  it('POST /api/bookings creates a booking with measurements and returns reference number', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .field('customer_name', 'Meenakshi Sundaram')
      .field('phone', '9876543210')
      .field('email', 'meenakshi@example.com')
      .field('service_id', String(firstServiceId))
      .field('dress_type', 'Bridal Silk Blouse')
      .field('appointment_date', '2026-12-25')
      .field('delivery_date', '2027-01-05')
      .field('instructions', 'Antique gold zari border on sleeves')
      .field(
        'measurements',
        JSON.stringify({
          unit: 'inches',
          blouse_length: 14.5,
          chest: 36,
          waist: 30,
          shoulder: 14,
        })
      );

    assert.equal(res.status, 201);
    assert.ok(res.body.booking.reference_number.startsWith('ND-'));
    assert.equal(res.body.booking.status, 'Pending');
    createdBookingId = res.body.booking.id;
    createdReference = res.body.booking.reference_number;
  });

  it('GET /api/bookings/track/:referenceNumber tracks the created booking', async () => {
    const res = await request(app).get(`/api/bookings/track/${createdReference}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.booking.reference_number, createdReference);
    assert.equal(res.body.booking.status, 'Pending');
    assert.equal(res.body.booking.history.length, 1);
  });

  it('POST /api/enquiries submits a customer enquiry', async () => {
    const res = await request(app).post('/api/enquiries').send({
      name: 'Kavya R',
      phone: '9123456789',
      email: 'kavya@example.com',
      subject: 'Mom & Daughter Set',
      message: 'Looking for custom silk twinning dresses for Pongal.',
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.enquiry.status, 'New');
  });

  it('Protects admin routes when unauthenticated', async () => {
    const res = await request(app).get('/api/admin/stats');
    assert.equal(res.status, 401);
  });

  it('POST /api/auth/login authenticates admin and returns JWT', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: env.adminEmail,
      password: env.adminPassword,
    });
    assert.equal(res.status, 200);
    assert.ok(res.body.token);
    assert.equal(res.body.user.role, 'admin');
    adminToken = res.body.token;
  });

  it('admin setup is unavailable when an administrator already exists', async () => {
    const status = await request(app).get('/api/auth/setup-status');
    assert.equal(status.status, 200);
    assert.equal(status.body.available, false);
    const blocked = await request(app).post('/api/auth/setup').send({
      name: 'Unauthorized Setup', email: 'setup-blocked@example.com', phone: '+919000000001', password: 'secure-pass-123',
    });
    assert.equal(blocked.status, 409);
  });

  it('GET /api/admin/stats returns dashboard metrics', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.stats.totalBookings, 1);
    assert.equal(res.body.stats.totalCustomers, 1);
    assert.equal(res.body.stats.activeServices, 12);
    assert.equal(res.body.stats.newEnquiries, 1);
    assert.ok(Object.hasOwn(res.body.stats, 'serviceDesigns'));
    assert.ok(Object.hasOwn(res.body.stats, 'totalReviews'));
  });

  it('website content can be read publicly and changed only by an admin', async () => {
    const denied = await request(app).put('/api/admin/content/homepage').send({ content: { heading: 'Private' } });
    assert.equal(denied.status, 401);

    const save = await request(app)
      .put('/api/admin/content/homepage')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ content: { heading: 'A test heading', services_visible: false, custom_sections: [] } });
    assert.equal(save.status, 200);
    assert.equal(save.body.content.heading, 'A test heading');

    const published = await request(app).get('/api/content/homepage');
    assert.equal(published.status, 200);
    assert.equal(published.body.content.services_visible, false);
  });

  it('password reset rejects malformed and expired reset tokens', async () => {
    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: 'a'.repeat(64), password: 'a-long-new-password-123' });
    assert.equal(res.status, 400);
    assert.match(res.body.error, /invalid or has expired/i);
  });

  it('PATCH /api/bookings/:id/status advances booking status and records history', async () => {
    const res = await request(app)
      .patch(`/api/bookings/${createdBookingId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Confirmed', note: 'Measurements verified at studio' });

    assert.equal(res.status, 200);
    assert.equal(res.body.booking.status, 'Confirmed');

    const detailRes = await request(app)
      .get(`/api/bookings/${createdBookingId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.history.length, 2);
    assert.equal(Number(detailRes.body.measurements.chest), 36);
  });

  it('PATCH /api/services/:id/pricing updates configurable starting price', async () => {
    const res = await request(app)
      .patch(`/api/services/${firstServiceId}/pricing`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ starting_price: 2500, price_unit: 'onwards' });

    assert.equal(res.status, 200);
    assert.equal(Number(res.body.service.starting_price), 2500);
  });

  it('admin can create, edit and remove a service while changing its public slug', async () => {
    const created = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Test Custom Stitching', slug: 'test-custom-stitching', category: 'Bespoke', description: 'A test service for CRUD coverage.', estimated_days: 6 });
    assert.equal(created.status, 201);
    const serviceId = created.body.service.id;

    const updated = await request(app)
      .put(`/api/services/${serviceId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Updated Custom Stitching', slug: 'updated-custom-stitching', description: 'Updated service copy.', is_featured: true });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.service.slug, 'updated-custom-stitching');
    assert.equal(updated.body.service.is_featured, true);

    const removed = await request(app)
      .delete(`/api/services/${serviceId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(removed.status, 200);
  });

  it('Protects gallery upload and cloudinary-health routes when unauthenticated', async () => {
    const uploadRes = await request(app)
      .post('/api/gallery')
      .send({ title: 'Test', category: 'Bridal Blouse', image_url: 'https://example.com/a.jpg' });
    assert.equal(uploadRes.status, 401);

    const healthRes = await request(app).get('/api/gallery/cloudinary-health');
    assert.equal(healthRes.status, 401);
  });

  it('POST /api/gallery creates gallery metadata when authenticated as admin', async () => {
    const res = await request(app)
      .post('/api/gallery')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Placeholder Lookbook Entry',
        category: 'Bridal Blouse',
        description: 'Temporary placeholder entry',
        image_url: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.item.secure_url, 'https://res.cloudinary.com/demo/image/upload/sample.jpg');
    const galleryId = res.body.item.id;
    const editRes = await request(app)
      .put(`/api/gallery/${galleryId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Updated Cloudinary Gallery Metadata', category: 'Bridal Blouse', description: 'Edited metadata' });
    assert.equal(editRes.status, 200);
    assert.equal(editRes.body.item.title, 'Updated Cloudinary Gallery Metadata');
  });

  it('POST /api/reviews validates input and saves new review as pending (hidden publicly)', async () => {
    const badRes = await request(app).post('/api/reviews').send({
      customer_name: '',
      rating: 6,
      review_text: '',
    });
    assert.equal(badRes.status, 400);

    const createRes = await request(app).post('/api/reviews').send({
      customer_name: 'Priya Dharshini',
      rating: 5,
      review_title: 'Stunning Aari Bridal Blouse',
      review_text: 'Perfect fit and intricate antique gold zari finishing.',
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.review.status, 'pending');

    const publicRes = await request(app).get('/api/reviews');
    assert.equal(publicRes.status, 200);
    assert.equal(publicRes.body.reviews.length, 0);
    assert.equal(publicRes.body.summary.totalReviews, 0);
    assert.equal(publicRes.body.summary.averageRating, 0);
  });

  it('Admin review endpoints require auth, allow approval, and update public summary', async () => {
    const unauthRes = await request(app).get('/api/admin/reviews');
    assert.equal(unauthRes.status, 401);

    const listRes = await request(app)
      .get('/api/admin/reviews')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.reviews.length, 1);
    const reviewId = listRes.body.reviews[0].id;

    const approveRes = await request(app)
      .patch(`/api/admin/reviews/${reviewId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.review.status, 'approved');

    const featureRes = await request(app)
      .patch(`/api/admin/reviews/${reviewId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ is_featured: true });
    assert.equal(featureRes.status, 200);
    assert.equal(featureRes.body.review.is_featured, true);

    const publicRes = await request(app).get('/api/reviews');
    assert.equal(publicRes.status, 200);
    assert.equal(publicRes.body.reviews.length, 1);
    assert.equal(publicRes.body.summary.totalReviews, 1);
    assert.equal(publicRes.body.summary.averageRating, 5);
    assert.equal(publicRes.body.summary.distribution['5'], 1);

    const delRes = await request(app)
      .delete(`/api/admin/reviews/${reviewId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(delRes.status, 200);
  });

  it('GET /api/services/aari-embroidery returns all 4 Aari categories and 20 seeded designs', async () => {
    const res = await request(app).get('/api/services/aari-embroidery');
    assert.equal(res.status, 200);
    assert.equal(res.body.service.slug, 'aari-embroidery');
    assert.equal(res.body.designs.length, 20);
    assert.deepEqual(res.body.categories, [
      'Floral Aari Designs',
      'Strip Aari Designs',
      'Heavy Aari Designs',
      'Light Aari Designs',
    ]);
  });

  it('admins can add, rename, reorder and delete service-specific filters', async () => {
    const created = await request(app)
      .post('/api/admin/service-design-categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ service_id: firstServiceId, name: 'Test Empty Filter', sort_order: 99 });
    assert.equal(created.status, 201);
    const categoryId = created.body.category.id;

    const renamed = await request(app)
      .put(`/api/admin/service-design-categories/${categoryId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Renamed Empty Filter', sort_order: 2 });
    assert.equal(renamed.status, 200);
    assert.equal(renamed.body.category.name, 'Renamed Empty Filter');

    const publicDetail = await request(app).get(`/api/services/${firstServiceId}`);
    assert.ok(publicDetail.body.categories.includes('Renamed Empty Filter'));

    const removed = await request(app)
      .delete(`/api/admin/service-design-categories/${categoryId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(removed.status, 200);
  });

  it('Admin service-designs endpoints protect routes, create, toggle active, and delete', async () => {
    const unauthRes = await request(app).get('/api/admin/service-designs');
    assert.equal(unauthRes.status, 401);

    const createRes = await request(app)
      .post('/api/admin/service-designs')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        service_id: firstServiceId,
        design_name: 'Custom Lotus Zari Motif',
        category: 'Floral Aari Designs',
        description: 'Test lotus zari design',
        image_url: '/images/aari-embroidery.jpg',
      });
    assert.equal(createRes.status, 201);
    const designId = createRes.body.design.id;

    // Hide design and verify it is excluded from public endpoint
    const hideRes = await request(app)
      .put(`/api/admin/service-designs/${designId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ is_active: false });
    assert.equal(hideRes.status, 200);
    assert.equal(hideRes.body.design.is_active, false);

    const publicAfterHide = await request(app).get('/api/services/aari-embroidery');
    assert.equal(publicAfterHide.body.designs.length, 20);

    const delRes = await request(app)
      .delete(`/api/admin/service-designs/${designId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(delRes.status, 200);
  });

  it('password reset consumes a valid reset token once and updates the admin password', async () => {
    const rawToken = 'b'.repeat(64);
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const admin = await getPool().query('SELECT id FROM users WHERE email = $1', [env.adminEmail]);
    await getPool().query(
      `INSERT INTO admin_password_resets (user_id, token_hash, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '30 minutes')`,
      [admin.rows[0].id, tokenHash]
    );

    const reset = await request(app).post('/api/auth/reset-password').send({
      token: rawToken,
      password: 'new-admin-password-987',
    });
    assert.equal(reset.status, 200);

    const replay = await request(app).post('/api/auth/reset-password').send({
      token: rawToken,
      password: 'another-admin-password-654',
    });
    assert.equal(replay.status, 400);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: env.adminEmail,
      password: 'new-admin-password-987',
    });
    assert.equal(loginRes.status, 200);
  });

  it('admin can change the password with the current password', async () => {
    const changed = await request(app)
      .post('/api/auth/change-password')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ current_password: 'new-admin-password-987', password: 'another-admin-password-456' });
    assert.equal(changed.status, 200);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: env.adminEmail,
      password: 'another-admin-password-456',
    });
    assert.equal(loginRes.status, 200);
  });

  it('first admin setup is one-time and signed-in admins can create additional admins', async () => {
    const originalPool = getPool();
    const isolatedDb = newDb({ autoCreateForeignKeyIndices: true });
    const isolatedPool = new (isolatedDb.adapters.createPg().Pool)();
    try {
      await isolatedPool.query(`
        CREATE TABLE users (
          id SERIAL PRIMARY KEY, name VARCHAR(120) NOT NULL, email VARCHAR(180) NOT NULL UNIQUE,
          phone VARCHAR(24), password_hash VARCHAR(255) NOT NULL, role VARCHAR(30) NOT NULL DEFAULT 'admin',
          is_active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await isolatedPool.query('CREATE TABLE admin_setup_state (id SMALLINT PRIMARY KEY, user_id INTEGER, completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW())');
      setPool(isolatedPool);

      const status = await request(app).get('/api/auth/setup-status');
      assert.equal(status.body.available, true);
      const setup = await request(app).post('/api/auth/setup').send({
        name: 'First Ninila Admin', email: 'first-admin@example.com', phone: '+919876543210', password: 'first-admin-pass-8',
      });
      assert.equal(setup.status, 201);
      const row = await isolatedPool.query('SELECT password_hash FROM users WHERE email = $1', ['first-admin@example.com']);
      assert.match(row.rows[0].password_hash, /^\$2/);
      assert.notEqual(row.rows[0].password_hash, 'first-admin-pass-8');

      const closed = await request(app).get('/api/auth/setup-status');
      assert.equal(closed.body.available, false);
      const repeat = await request(app).post('/api/auth/setup').send({
        name: 'Second Setup', email: 'second-setup@example.com', phone: '+919876543211', password: 'another-admin-pass-8',
      });
      assert.equal(repeat.status, 409);

      const loginRes = await request(app).post('/api/auth/login').send({ email: 'first-admin@example.com', password: 'first-admin-pass-8' });
      assert.equal(loginRes.status, 200);
      const added = await request(app).post('/api/auth/admin-users')
        .set('Authorization', `Bearer ${loginRes.body.token}`)
        .send({ name: 'Second Ninila Admin', email: 'second-admin@example.com', phone: '+919876543212', password: 'second-admin-pass-8' });
      assert.equal(added.status, 201);
      const duplicate = await request(app).post('/api/auth/admin-users')
        .set('Authorization', `Bearer ${loginRes.body.token}`)
        .send({ name: 'Duplicate Admin', email: 'second-admin@example.com', phone: '+919876543213', password: 'another-admin-pass-8' });
      assert.equal(duplicate.status, 409);
    } finally {
      setPool(originalPool);
    }
  });
});
