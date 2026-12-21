import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Clock, Sparkles, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { WHATSAPP_URL } from '../components/WhatsAppButton';

export default function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [services, setServices] = useState([]);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .getServices()
      .then((data) => {
        if (mounted) {
          setServices(data.services || []);
          setError('');
        }
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Unable to load services');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const categories = ['All', ...Array.from(new Set(services.map((s) => s.category)))];
  const filtered =
    activeCategory === 'All'
      ? services
      : services.filter((s) => s.category === activeCategory);

  const selectCategory = (cat) => {
    setActiveCategory(cat);
    if (cat === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat });
    }
  };

  return (
    <div className="riso-paper py-12 sm:py-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.26em] text-magenta font-semibold flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-gold-dark" />
            Atelier Offerings
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-wine mt-2">
            Tailoring &amp; Embroidery Services
          </h1>
          <p className="mt-3 text-wine/75 leading-relaxed">
            Every garment is custom-drafted to your measurements at our Sivakasi studio. Pricing is
            confirmed during consultation based on fabric, motif complexity, and zari work.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => selectCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.16em] font-medium transition-colors ${
                activeCategory === cat
                  ? 'bg-burgundy text-ivory shadow-sm'
                  : 'bg-ivory border border-gold/35 text-wine/80 hover:bg-ivory-warm'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading && (
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="riso-card rounded-2xl p-4 h-96 animate-pulse bg-ivory-warm" />
            ))}
          </div>
        )}

        {error && !loading && (
          <div className="mt-10 p-5 rounded-2xl bg-burgundy/10 border border-burgundy/30 text-burgundy flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {!loading && !error && (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((service) => (
              <article
                key={service.id}
                className="riso-card sheen-overlay rounded-2xl p-4 border border-gold/30 flex flex-col justify-between"
              >
                <div>
                  <Link to={`/services/${service.slug}`} className="block group focus:outline-none">
                    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-ivory-paper border border-gold/20">
                      <img
                        src={service.image_url || '/images/tailoring-craft.jpg'}
                        alt={service.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="pt-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] uppercase tracking-[0.2em] text-magenta font-semibold">
                          {service.category}
                        </span>
                        {service.estimated_days && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-wine/65">
                            <Clock className="w-3 h-3 text-gold-dark" />~{service.estimated_days}d
                          </span>
                        )}
                      </div>
                      <h2 className="font-serif text-2xl font-semibold text-wine mt-1 group-hover:text-burgundy transition-colors">
                        {service.title}
                      </h2>
                      <p className="text-sm text-wine/75 mt-2 leading-relaxed">
                        {service.description}
                      </p>
                    </div>
                  </Link>
                </div>

                <div className="mt-5 pt-4 border-t border-gold/20 flex items-center justify-between gap-3">
                  <Link
                    to={`/services/${service.slug}`}
                    className="text-xs uppercase tracking-[0.16em] font-semibold text-burgundy hover:text-magenta inline-flex items-center gap-1"
                  >
                    View Designs <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-[0.16em] font-medium hover:bg-wine transition-colors"
                  >
                    Enquire
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
