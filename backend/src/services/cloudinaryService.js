import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';

export function uploadBufferToCloudinary(buffer, folder = 'ninila-designs/gallery', options = {}) {
  if (!isCloudinaryConfigured()) return Promise.reject(new Error('Cloudinary credentials are not configured'));
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image', ...options },
      (error, result) => error ? reject(error) : resolve(result)
    );
    uploadStream.end(buffer);
  });
}

export async function deleteFromCloudinary(publicId) {
  if (!publicId || !isCloudinaryConfigured()) return null;
  return cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
}

export async function verifyCloudinaryConnection() {
  if (!isCloudinaryConfigured()) throw new Error('Cloudinary credentials are not configured in backend/.env');
  return cloudinary.api.ping();
}
