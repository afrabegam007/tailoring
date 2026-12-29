import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { env } from './config/env.js';
import { query } from './config/db.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import galleryRoutes from './routes/galleryRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { publicReviewRouter, adminReviewRouter } from './routes/reviewRoutes.js';
import serviceDesignRoutes from './routes/serviceDesignRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import serviceDesignCategoryRoutes from './routes/serviceDesignCategoryRoutes.js';

export function createApp() {
  const app = express();

  // Trust proxy for HTTPS-ready reverse proxy / Docker / Nginx deployments
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  const allowedOrigins = env.corsOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (env.nodeEnv !== 'production') {
    allowedOrigins.push('http://localhost:5173', 'http://localhost:5174', 'http://localhost:8080', 'http://localhost:8081');
  }

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('CORS policy: Origin not allowed'));
      },
      credentials: true,
    })
  );

  if (env.nodeEnv !== 'test') {
    app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
  }

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use('/api', apiLimiter);

  // Serve uploaded images statically
  app.use('/uploads', express.static(path.resolve(env.uploadDir)));

  // Health check for Docker and monitoring
  app.get('/', (_req, res) => {
    return res.status(200).json({
      success: true,
      message: 'Ninila Designs API is running',
    });
  });

  app.get('/api/health', async (_req, res) => {
    try {
      await query('SELECT 1');
      return res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
    } catch (err) {
      return res.status(503).json({ status: 'error', database: 'disconnected', error: err.message });
    }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/content', contentRoutes);
  app.use('/api/services', serviceRoutes);
  app.use('/api/gallery', galleryRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/customers', customerRoutes);
  app.use('/api/enquiries', enquiryRoutes);
  app.use('/api/admin/service-designs', serviceDesignRoutes);
  app.use('/api/admin/service-design-categories', serviceDesignCategoryRoutes);
  app.use('/api/admin/reviews', adminReviewRouter);
  app.use('/api/admin', adminRoutes);
  app.use('/api/reviews', publicReviewRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
