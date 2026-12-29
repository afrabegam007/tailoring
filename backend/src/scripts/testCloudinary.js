import {
  verifyCloudinaryConnection,
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} from '../services/cloudinaryService.js';

// 1x1 transparent PNG buffer for live upload verification
const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

async function run() {
  console.log('1. Verifying Cloudinary API ping...');
  const ping = await verifyCloudinaryConnection();
  console.log('   Ping result:', ping);

  console.log('2. Testing buffer upload to Cloudinary (ninila-designs/test)...');
  const buffer = Buffer.from(TINY_PNG_BASE64, 'base64');
  const uploaded = await uploadBufferToCloudinary(buffer, 'ninila-designs/test');
  console.log('   Upload succeeded:', {
    public_id: uploaded.public_id,
    secure_url: uploaded.secure_url,
  });

  console.log('3. Cleaning up test asset from Cloudinary...');
  const destroyed = await deleteFromCloudinary(uploaded.public_id);
  console.log('   Cleanup result:', destroyed);

  console.log('Cloudinary integration test PASSED.');
}

run().catch((err) => {
  console.error('Cloudinary integration test FAILED:', err.message);
  process.exit(1);
});
