import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Calendar, Clock, Sparkles } from 'lucide-react';
import { WHATSAPP_URL } from '../components/WhatsAppButton';
import { api } from '../services/api';

export default function HomePage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [content, setContent] = useState({});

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

  useEffect(() => {
    let mounted = true;
    api.getSiteContent('homepage').then((result) => {
      if (mounted) setContent(result.content || {});
    }).catch(() => {});
    return () => { mounted = false; };
  }, []);

  return (
    <div className="riso-paper min-h-[calc(100vh-4.5rem)]">
      {/* Premium editorial hero */}
      {content.hero_visible !== false && <section className="mx-auto w-full max-w-7xl px-4 pb-5 pt-8 sm:px-6 sm:pb-7 sm:pt-12 lg:px-8">
        <div className="max-w-5xl">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-magenta">
            <Sparkles className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
            {content.hero_eyebrow || 'Bespoke Ladies Tailoring · Sivakasi'}
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.04] text-wine sm:text-6xl lg:text-7xl">
            {content.heading || 'Every Stitch Tells'}{' '}
            <span className="italic text-burgundy">{content.heading_accent || 'Your Story.'}</span>
          </h1>
          <h2 className="mt-3 font-serif text-xl font-medium text-burgundy sm:text-2xl lg:text-3xl">
            {content.subheading || 'Crafted with Passion. Tailored with Precision.'}
          </h2>
          <p className="mt-4 max-w-4xl text-sm leading-relaxed text-wine/75 sm:text-base">
            {content.description || 'Discover exquisite blouse designs, intricate Aari embroidery, elegant handwork and bespoke tailoring — thoughtfully created to make every occasion unforgettable.'}
          </p>
          <div className="mt-4 grid max-w-4xl gap-2 text-xs leading-relaxed text-wine/70 sm:grid-cols-2 sm:gap-x-8 sm:text-sm">
            <p>
              {content.keyword_line_one || 'From Bridal Blouse Designs and Premium Aari Embroidery to Handcrafted Embroidery, Designer Blouse Stitching and Machine Embroidery.'}
            </p>
            <p>
              {content.keyword_line_two || 'Explore Custom Couture, Saree Tassel & Pre-Pleating and Fabric Painting, finished for Perfect Fit, Personal Style.'}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to={content.primary_link || '/services'}
              className="inline-flex items-center gap-2 rounded-full bg-burgundy px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory shadow-sm transition-colors hover:bg-wine sm:px-6"
            >
              {content.primary_label || 'Explore Our Services'}
              <ArrowRight className="h-3.5 w-3.5 text-gold-light" aria-hidden="true" />
            </Link>
            <a
              href={content.secondary_link || content.whatsapp_url || WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-burgundy/35 bg-ivory/75 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-burgundy transition-colors hover:bg-ivory-warm sm:px-6"
            >
              <Calendar className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
              {content.secondary_label || 'Enquire on WhatsApp'}
            </a>
          </div>
        </div>
      </section>}

      {/* Vertically scrolling Services Grid */}
      {content.services_visible !== false && <section aria-label="Tailoring and embroidery services" className="py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="mb-5 font-serif text-3xl font-semibold text-wine">{content.services_heading || 'Tailoring & Embroidery Services'}</h2>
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
              {services.filter((service) => !Array.isArray(content.featured_service_slugs) || content.featured_service_slugs.length === 0 || content.featured_service_slugs.includes(service.slug)).map((service) => (
                <article
                  key={service.id}
                  className="riso-card sheen-overlay rounded-2xl p-4 border border-gold/30 flex flex-col h-full transition-transform duration-500 hover:-translate-y-1.5"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.22em] text-burgundy/75 mb-3">
                    <span>NINILA DESIGNS</span>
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
      </section>}
      {(Array.isArray(content.custom_sections) ? content.custom_sections : []).filter((section) => section.visible !== false).map((section, index) => (
        <section key={`${section.title || 'custom'}-${index}`} className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="riso-card rounded-2xl border border-gold/30 p-6 sm:p-9">
            {section.eyebrow && <p className="text-xs uppercase tracking-[0.2em] text-magenta">{section.eyebrow}</p>}
            <h2 className="mt-2 font-serif text-3xl font-semibold text-wine">{section.title || 'Atelier update'}</h2>
            {section.description && <p className="mt-3 max-w-3xl text-sm leading-relaxed text-wine/75">{section.description}</p>}
          </div>
        </section>
      ))}
    </div>
  );
}
