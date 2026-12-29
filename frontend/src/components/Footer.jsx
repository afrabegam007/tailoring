import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Instagram } from 'lucide-react';
import NinilaLogo from './NinilaLogo';
import useSiteContent from '../hooks/useSiteContent';

export default function Footer() {
  const branding = useSiteContent('branding');
  const address = branding.address || 'Ponnusamy Nadar Compound, opposite CUB, Sivakasi, Tamil Nadu, India';
  const phone = branding.phone || '+91 9360808206';
  const email = branding.email || 'contactniniladesigns@gmail.com';
  return (
    <footer className="bg-wine text-ivory border-t border-gold/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <NinilaLogo light brandName={branding.brand_name || undefined} tagline={branding.tagline || undefined} logoUrl={branding.logo_url || undefined} />
          <p className="mt-4 text-sm text-ivory/75 leading-relaxed max-w-sm">
            {branding.footer_description || 'Bespoke ladies tailoring, bridal Aari embroidery, handcrafted saree tassels, and custom ethnic couture in the heart of Sivakasi.'}
          </p>
        </div>

        <div>
          <h3 className="font-serif text-xl text-gold-light mb-4">Atelier &amp; Navigation</h3>
          <ul className="grid grid-cols-2 gap-2 text-sm text-ivory/80">
            <li>
              <Link to="/" className="hover:text-gold-light transition-colors">
                Home Gallery
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-gold-light transition-colors">
                Our Story
              </Link>
            </li>
            <li>
              <Link to="/services" className="hover:text-gold-light transition-colors">
                Services
              </Link>
            </li>
            <li>
              <Link to="/gallery" className="hover:text-gold-light transition-colors">
                Lookbook
              </Link>
            </li>
            <li>
              <Link to="/reviews" className="hover:text-gold-light transition-colors">
                Customer Reviews
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-xl text-gold-light mb-4">Visit Our Studio</h3>
          <ul className="space-y-2.5 text-sm text-ivory/80">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span>{address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-gold shrink-0" />
              <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="hover:text-gold-light">
                {phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-gold shrink-0" />
              <a href={`mailto:${email}`} className="hover:text-gold-light">
                {email}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Instagram className="w-4 h-4 text-gold shrink-0" />
              <span>@ninila designs</span>
            </li>
          </ul>
        </div>
      </div>

      <div className={branding.copyright_text ? 'hidden' : 'border-t border-gold/15 py-4 px-4 text-center text-xs text-ivory/60 tracking-wider'}>
        © {new Date().getFullYear()} Ninila Designs • Ladies Tailoring &amp; Designs, Sivakasi
      </div>
      {branding.copyright_text && <div className="border-t border-gold/15 py-4 px-4 text-center text-xs text-ivory/60 tracking-wider">{branding.copyright_text}</div>}
    </footer>
  );
}
