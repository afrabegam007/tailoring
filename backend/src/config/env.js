import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  databaseUrl: process.env.DATABASE_URL || '',
  pgHost: process.env.PGHOST || 'localhost',
  pgPort: parseInt(process.env.PGPORT || '5432', 10),
  pgUser: process.env.PGUSER || 'ninila_user',
  pgPassword: process.env.PGPASSWORD || 'ninila_secure_password',
  pgDatabase: process.env.PGDATABASE || 'ninila_designs',
  jwtSecret: process.env.JWT_SECRET || 'dev_only_change_in_production_ninila_secret_key_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@niniladesigns.com',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@Ninila2026',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  uploadDir: path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads'),
  maxFileSizeBytes: parseInt(process.env.MAX_FILE_SIZE_MB || '5', 10) * 1024 * 1024,
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
  rootDir: path.resolve(__dirname, '..', '..'),
};
