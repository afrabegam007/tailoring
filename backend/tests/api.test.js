import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { newDb } from 'pg-mem';
import { setPool } from '../src/config/db.js';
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

  it('GET /api/admin/stats returns dashboard metrics', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.stats.totalBookings, 1);
    assert.equal(res.body.stats.totalCustomers, 1);
    assert.equal(res.body.stats.activeServices, 12);
    assert.equal(res.body.stats.newEnquiries, 1);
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
});
