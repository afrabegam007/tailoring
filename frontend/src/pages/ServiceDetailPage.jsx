import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Sparkles, Clock, AlertCircle, MessageCircle, Image as ImageIcon } from 'lucide-react';
import { api } from '../services/api';

function buildDesignWhatsAppUrl(serviceTitle, designName) {
  const text = `Hello Ninila Designs! I am interested in your ${designName} (${serviceTitle}) design. Could you please share the details and pricing?`;
  return `https://wa.me/919360808206?text=${encodeURIComponent(text)}`;
}

function ServiceImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div className={`flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-ivory-warm via-ivory to-ivory-paper text-center ${className}`}>
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-ivory/80 text-gold-dark">
          <ImageIcon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="px-4 text-xs uppercase tracking-[0.16em] text-wine/65">
          Design image coming soon
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [designs, setDesigns] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setActiveCategory('All');

    api
      .getServiceDetail(slug)
      .then((data) => {
        if (!mounted) return;
        setService(data.service);
        setDesigns(data.designs || []);
        setCategories(data.categories || []);
        setError('');
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err.message || 'Unable to load service collection');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [slug]);

  const filteredDesigns =
    activeCategory === 'All'
      ? designs
      : designs.filter((d) => d.category === activeCategory);

  return (
    <div className="riso-paper py-10 sm:py-14 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-burgundy hover:text-magenta transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Gallery
            </Link>
            <span className="text-gold/50">•</span>
            <Link
              to="/services"
              className="text-xs uppercase tracking-[0.18em] text-wine/70 hover:text-burgundy transition-colors"
            >
              All Services
            </Link>
          </div>
        </div>

        {loading && (
          <div className="space-y-8">
            <div className="h-64 rounded-3xl bg-ivory-warm animate-pulse" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-80 rounded-2xl bg-ivory-warm animate-pulse" />
              ))}
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="riso-card rounded-2xl p-8 border border-burgundy/30 text-burgundy flex flex-col items-start gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span className="text-sm font-medium">{error}</span>
            </div>
            <Link
              to="/services"
              className="px-5 py-2 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-[0.16em]"
            >
              Return to Services
            </Link>
          </div>
        )}

        {!loading && !error && service && (
          <>
            {/* Service Header & Banner */}
            <section className="riso-card rounded-3xl p-5 sm:p-8 border border-gold/35 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <p className="text-xs uppercase tracking-[0.26em] text-magenta font-semibold flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-gold-dark" />
                  {service.category}
                </p>
                <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-wine leading-tight">
                  {service.title}
                </h1>
                <p className="text-wine/80 leading-relaxed">{service.description}</p>

                <div className="pt-2 flex flex-wrap items-center gap-5 text-xs">
                  {service.estimated_days && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-wine/75">
                      <Clock className="w-4 h-4 text-gold-dark" />
                      Typical turnaround: ~{service.estimated_days} days
                    </span>
                  )}
                  <span className="font-mono text-burgundy font-medium">
                    {service.starting_price !== null && service.starting_price !== undefined
                      ? `Starting ₹${Number(service.starting_price).toLocaleString('en-IN')} ${
                          service.price_unit || 'onwards'
                        }`
                      : 'Pricing by consultation'}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-gold/25 bg-ivory-paper">
                  <ServiceImage src={service.image_url} alt={service.title} />
                </div>
              </div>
            </section>

            {/* Category Filter Navigation */}
            <section aria-label="Design categories" className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-3xl font-semibold text-wine">
                    Explore Our Designs
                  </h2>
                  <p className="text-xs text-wine/70 mt-0.5">
                    Discover the patterns and craft details available for this service.
                  </p>
                </div>
                <span className="text-xs font-mono text-burgundy">
                  Showing {filteredDesigns.length}{' '}
                  {filteredDesigns.length === 1 ? 'design' : 'designs'}
                </span>
              </div>

              {categories.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {['All', ...categories].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.15em] font-medium transition-colors ${
                        activeCategory === cat
                          ? 'bg-burgundy text-ivory shadow-sm'
                          : 'bg-ivory border border-gold/35 text-wine/80 hover:bg-ivory-warm'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}

              {/* Individual Design Cards */}
              {filteredDesigns.length === 0 ? (
                <div className="riso-card rounded-2xl p-10 border border-gold/30 text-center space-y-2">
                  <p className="font-serif text-2xl text-wine">Designs Coming Soon</p>
                  <p className="text-sm text-wine/70">
                    Contact us on WhatsApp for custom {service.title} design references.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                  {filteredDesigns.map((design) => (
                    <article
                      key={design.id}
                      className="riso-card sheen-overlay rounded-2xl p-4 border border-gold/30 flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1"
                    >
                      <div>
                        <div className="aspect-[4/3] rounded-xl overflow-hidden bg-ivory-paper border border-gold/20">
                          <ServiceImage
                            src={design.image_url}
                            alt={design.design_name}
                            className="transition-transform duration-700 hover:scale-105"
                          />
                        </div>
                        <div className="pt-4">
                          <span className="text-[10px] uppercase tracking-[0.2em] text-magenta font-semibold">
                            {design.category}
                          </span>
                          <h3 className="font-serif text-2xl font-semibold text-wine mt-1">
                            {design.design_name}
                          </h3>
                          <p className="text-sm text-wine/75 mt-2 leading-relaxed">
                            {design.description}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-gold/20">
                        <a
                          href={buildDesignWhatsAppUrl(service.title, design.design_name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#25D366] hover:bg-[#20BD5A] text-white text-xs uppercase tracking-[0.15em] font-semibold transition-colors shadow-sm"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Enquire on WhatsApp
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
