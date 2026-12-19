import React, { useEffect, useState, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, Upload, Sparkles, Maximize2 } from 'lucide-react';
import { api, getAuthToken } from '../services/api';

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    title: '',
    category: 'Bridal Blouse',
    description: '',
    file: null,
  });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const isAdmin = Boolean(getAuthToken());

  const fetchGallery = useCallback(async (category) => {
    setLoading(true);
    try {
      const data = await api.getGallery(category);
      setItems(data.items || []);
      setCategories(['All', ...(data.categories || [])]);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load gallery');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGallery(activeCategory);
  }, [activeCategory, fetchGallery]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i + 1) % items.length);
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, items.length]);

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadForm.file) {
      setUploadError('Please choose an image file (JPG, PNG, or WEBP).');
      return;
    }
    setUploading(true);
    setUploadError('');
    try {
      const fd = new FormData();
      fd.append('title', uploadForm.title);
      fd.append('category', uploadForm.category);
      fd.append('description', uploadForm.description);
      fd.append('image', uploadForm.file);
      await api.createGalleryItem(fd);
      setShowUpload(false);
      setUploadForm({ title: '', category: 'Bridal Blouse', description: '', file: null });
      await fetchGallery(activeCategory);
    } catch (err) {
      setUploadError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="riso-paper py-12 sm:py-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.26em] text-magenta font-semibold flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-gold-dark" />
              Atelier Lookbook
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-wine mt-2">
              Curated Creations
            </h1>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowUpload((prev) => !prev)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-[0.16em] font-medium hover:bg-wine transition-colors"
            >
              <Upload className="w-4 h-4 text-gold-light" />
              Admin Upload Photo
            </button>
          )}
        </div>

        {/* Admin Quick Upload Panel */}
        {isAdmin && showUpload && (
          <form
            onSubmit={handleUploadSubmit}
            className="mt-6 riso-card rounded-2xl p-6 border border-gold/40 space-y-4 max-w-2xl"
          >
            <h2 className="font-serif text-2xl font-semibold text-wine">Add Lookbook Photograph</h2>
            {uploadError && <p className="text-sm text-burgundy font-medium">{uploadError}</p>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Title (e.g., Burgundy Bridal Blouse)"
                value={uploadForm.title}
                onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                className="px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
              />
              <input
                type="text"
                required
                placeholder="Category (e.g., Aari Embroidery)"
                value={uploadForm.category}
                onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
                className="px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Short editorial description..."
              value={uploadForm.description}
              onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
            />
            <div className="flex flex-wrap items-center justify-between gap-4">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files?.[0] || null })}
                className="text-xs text-wine"
              />
              <button
                type="submit"
                disabled={uploading}
                className="px-5 py-2 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-[0.16em] disabled:opacity-50"
              >
                {uploading ? 'Uploading...' : 'Publish to Gallery'}
              </button>
            </div>
          </form>
        )}

        {/* Category Filters */}
        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.16em] font-medium transition-colors ${
                activeCategory === cat
                  ? 'bg-burgundy text-ivory'
                  : 'bg-ivory border border-gold/35 text-wine/80 hover:bg-ivory-warm'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {error && <p className="mt-8 text-burgundy text-sm">{error}</p>}

        {loading ? (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] rounded-2xl bg-ivory-warm animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {items.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="group text-left riso-card sheen-overlay rounded-2xl p-3.5 border border-gold/30 transition-transform duration-300 hover:-translate-y-1 focus:outline-none"
              >
                <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-ivory-paper">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-wine/75 text-ivory flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-4 h-4" />
                  </span>
                </div>
                <div className="pt-3 px-1">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-magenta font-semibold">
                    {item.category}
                  </span>
                  <h2 className="font-serif text-xl font-semibold text-wine mt-0.5">{item.title}</h2>
                  {item.description && (
                    <p className="text-xs text-wine/70 mt-1 line-clamp-2">{item.description}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Viewer */}
      {lightboxIndex !== null && items[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-wine/95 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen image viewer"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-ivory/10 text-ivory hover:bg-ivory/20 flex items-center justify-center"
            aria-label="Close fullscreen viewer"
          >
            <X className="w-5 h-5" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setLightboxIndex((i) => (i - 1 + items.length) % items.length)}
                className="absolute left-4 sm:left-8 w-11 h-11 rounded-full bg-ivory/10 text-ivory hover:bg-ivory/20 flex items-center justify-center"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIndex((i) => (i + 1) % items.length)}
                className="absolute right-4 sm:right-8 w-11 h-11 rounded-full bg-ivory/10 text-ivory hover:bg-ivory/20 flex items-center justify-center"
                aria-label="Next image"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div className="max-w-4xl w-full flex flex-col items-center">
            <img
              src={items[lightboxIndex].image_url}
              alt={items[lightboxIndex].title}
              className="max-h-[78vh] w-auto rounded-xl object-contain shadow-2xl border border-gold/30"
            />
            <div className="mt-4 text-center text-ivory max-w-xl">
              <p className="text-[11px] uppercase tracking-[0.22em] text-gold-light">
                {items[lightboxIndex].category}
              </p>
              <h3 className="font-serif text-2xl mt-0.5">{items[lightboxIndex].title}</h3>
              {items[lightboxIndex].description && (
                <p className="text-sm text-ivory/75 mt-1">{items[lightboxIndex].description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
