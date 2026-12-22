import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Calendar, Clock, Sparkles } from 'lucide-react';
import { WHATSAPP_URL } from '../components/WhatsAppButton';
import { api } from '../services/api';

export default function HomePage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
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

  return (
    <div className="riso-paper min-h-[calc(100vh-4.5rem)]">
      {/* Top Editorial Intro Strip */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-magenta font-semibold flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-gold-dark" />
            Risograph Editorial Lookbook â€¢ Sivakasi
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-wine mt-1 leading-tight">
            Heirloom Craft, <span className="italic text-burgundy">Tailored to You</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-[0.18em] font-medium hover:bg-wine transition-colors shadow-sm"
          >
            <Calendar className="w-3.5 h-3.5 text-gold-light" />
            Enquire on WhatsApp
          </a>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-burgundy/35 text-burgundy text-xs uppercase tracking-[0.18em] font-medium hover:bg-ivory-warm transition-colors"
          >
            Explore 12 Services
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Vertically scrolling Services Grid */}
      <section aria-label="Tailoring and embroidery services" className="py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 auto-rows-fr gap-7">
              {Array.from({ length: 12 }).map((_, index) => (
                <div key={index} className="riso-card rounded-2xl p-4 h-[28rem] animate-pulse bg-ivory-warm" />
              ))}
            </div>
          )}

          {error && !loading && (
            <div className="max-w-2xl mx-auto p-5 rounded-2xl bg-burgundy/10 border border-burgundy/30 text-burgundy flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {!loading && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 auto-rows-fr gap-7">
              {services.map((service, index) => (
                <article
                  key={service.id}
                  className="riso-card sheen-overlay rounded-2xl p-4 border border-gold/30 flex flex-col h-full transition-transform duration-500 hover:-translate-y-1.5"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.22em] text-burgundy/75 mb-3">
                    <span>Service {String(index + 1).padStart(2, '0')}</span>
                    <span>Ninila Atelier</span>
                  </div>

                  <Link to={`/services/${service.slug}`} className="block group focus:outline-none flex-1">
                    <div className="aspect-[4/5] rounded-xl overflow-hidden bg-ivory-paper border border-gold/20">
                      <img
                        src={service.image_url || '/images/tailoring-craft.jpg'}
                        alt={service.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>

                    <div className="pt-4 pb-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] uppercase tracking-[0.22em] text-magenta font-semibold">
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
                      <p className="text-xs text-wine/75 mt-1.5 leading-relaxed">
                        {service.description}
                      </p>
                    </div>
                  </Link>

                  <div className="mt-4 pt-3 border-t border-gold/20 flex items-center justify-between gap-3">
                    <Link
                      to={`/services/${service.slug}`}
                      className="text-[11px] uppercase tracking-[0.18em] font-semibold text-burgundy hover:text-magenta inline-flex items-center gap-1.5"
                    >
                      View Craft <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] uppercase tracking-[0.16em] text-gold-dark hover:text-wine font-medium"
                    >
                      Enquire
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
