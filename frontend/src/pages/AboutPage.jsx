import React from 'react';
import { Link } from 'react-router-dom';
import { Scissors, Sparkles, HeartHandshake, MapPin, ArrowRight } from 'lucide-react';
import { WHATSAPP_URL } from '../components/WhatsAppButton';
import useSiteContent from '../hooks/useSiteContent';

export default function AboutPage() {
  const content = useSiteContent('about');
  return (
    <div className="riso-paper py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.26em] text-magenta font-semibold">
              {content.eyebrow || 'Our Heritage & Craft'}
            </p>
            <h1 className={content.heading ? 'hidden' : 'font-serif text-4xl sm:text-5xl font-semibold text-wine mt-2 leading-tight'}>
              Ninila Designs — Where Every Stitch Honours{' '}
              <span className="italic text-burgundy">Tradition &amp; Fit</span>
            </h1>
            {content.heading && <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-wine mt-2 leading-tight">{content.heading}</h1>}
            {content.introduction && <p className="mt-5 text-wine/80 leading-relaxed">{content.introduction}</p>}
            <div className={content.introduction ? 'hidden' : ''}>
            <p className="mt-5 text-wine/80 leading-relaxed">
              Nestled in Ponnusamy Nadar Compound opposite City Union Bank in Sivakasi, Ninila
              Designs is a dedicated ladies tailoring and bespoke embroidery boutique. We blend
              time-honoured South Indian bridal craftsmanship—Aari, Maggam, and Zardosi—with
              contemporary pattern drafting for effortless comfort.
            </p>
            <p className="mt-4 text-wine/80 leading-relaxed">
              Whether it is a once-in-a-lifetime bridal blouse, coordinated Mom &amp; Daughter
              ensembles, heirloom saree conversions, or crisp saree pre-pleating, every piece is
              individually measured, hand-finished, and inspected in our studio.
            </p>
            </div>
            {content.story && <div className="mt-5"><h2 className="font-serif text-2xl font-semibold text-wine">{content.story_heading || 'Our Story'}</h2><p className="mt-2 text-wine/80 leading-relaxed">{content.story}</p></div>}
            {content.owner_name && <p className="mt-4 text-sm font-medium text-burgundy">{content.owner_name}{content.owner_details ? ` · ${content.owner_details}` : ''}</p>}
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={content.whatsapp_number ? `https://wa.me/${content.whatsapp_number.replace(/\D/g, '')}` : WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-[0.18em] font-medium hover:bg-wine transition-colors"
              >
                Chat for a Studio Fitting <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-burgundy/35 text-burgundy text-xs uppercase tracking-[0.18em] font-medium hover:bg-ivory-warm transition-colors"
              >
                View All Services
              </Link>
            </div>
          </div>

          <div className="riso-card rounded-2xl p-4 border border-gold/30 rotate-1">
            <img
              src={content.image_url || '/images/tailoring-craft.jpg'}
              alt="Ninila Designs Sivakasi tailoring workbench"
              className="w-full aspect-[4/3] object-cover rounded-xl"
            />
            <div className="pt-3 flex items-center justify-between text-xs font-mono text-burgundy/80">
              <span>SIVAKASI ATELIER</span>
              <span>BESPOKE LADIES TAILORING</span>
            </div>
          </div>
        </div>

        {/* Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Sparkles,
              title: 'Heirloom Embroidery',
              text: 'Authentic khatla-frame Aari, zardosi, machine embroidery, hand needlework, and textile painting tailored to your saree motif.',
            },
            {
              icon: Scissors,
              title: 'Precision Pattern Drafting',
              text: 'Custom measurement profiling for bridal blouses, designer cuts, kids pattu pavadai, and saree-converted gowns.',
            },
            {
              icon: HeartHandshake,
              title: 'Personal Consultation',
              text: 'One-on-one fabric, neckline, and tassel guidance at our Sivakasi studio with transparent order tracking from stitch to delivery.',
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="riso-card rounded-2xl p-6 border border-gold/25 space-y-3"
              >
                <div className="w-10 h-10 rounded-full bg-burgundy/10 border border-gold/30 flex items-center justify-center text-burgundy">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-serif text-2xl font-semibold text-wine">{pillar.title}</h2>
                <p className="text-sm text-wine/75 leading-relaxed">{pillar.text}</p>
              </div>
            );
          })}
        </div>

        {/* Studio Banner */}
        <div className="rounded-2xl bg-wine text-ivory p-8 sm:p-10 border border-gold/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.24em] text-gold-light flex items-center gap-2">
              <MapPin className="w-4 h-4" /> Visit Ninila Designs
            </p>
            <h2 className="font-serif text-3xl text-ivory">
              Ponnusamy Nadar Compound, opposite CUB, Sivakasi
            </h2>
            <p className="text-sm text-ivory/75">
              Tamil Nadu, India • Phone: 9360808206 • Instagram: @ninila designs
            </p>
          </div>
          <Link
            to="/reviews"
            className="shrink-0 px-6 py-3 rounded-full bg-gold text-wine text-xs uppercase tracking-[0.18em] font-semibold hover:bg-gold-light transition-colors"
          >
            Read Customer Reviews
          </Link>
        </div>
      </div>
    </div>
  );
}
