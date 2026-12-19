import React, { useState } from 'react';
import { Phone, Mail, MapPin, Instagram, Clock, Send, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      await api.createEnquiry(form);
      setSent(true);
      setForm({ name: '', phone: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError(err.message || 'Unable to send enquiry');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="riso-paper py-12 sm:py-16 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.26em] text-magenta font-semibold">
            Visit &amp; Connect
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-wine mt-2">
            Contact Ninila Designs
          </h1>
          <p className="mt-3 text-wine/75">
            Walk in for fabric consultations, bridal blouse sketches, or saree pre-pleating at our
            Sivakasi boutique.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Studio Contact Info */}
          <div className="lg:col-span-2 space-y-5">
            <div className="rounded-2xl bg-wine text-ivory p-7 border border-gold/30 space-y-5">
              <h2 className="font-serif text-2xl text-gold-light">Atelier Details</h2>

              <div className="flex items-start gap-3 text-sm">
                <MapPin className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-ivory">Studio Address</strong>
                  <span className="text-ivory/80">
                    Ponnusamy Nadar Compound, opposite CUB, Sivakasi, Tamil Nadu, India
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Phone className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-ivory">Phone / WhatsApp</strong>
                  <a href="tel:9360808206" className="text-ivory/80 hover:text-gold-light">
                    +91 9360808206
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Mail className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-ivory">Email</strong>
                  <a
                    href="mailto:contactniniladesigns@gmail.com"
                    className="text-ivory/80 hover:text-gold-light break-all"
                  >
                    contactniniladesigns@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <Instagram className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-ivory">Instagram</strong>
                  <span className="text-ivory/80">@ninila designs</span>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm pt-2 border-t border-gold/20">
                <Clock className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-ivory">Studio Hours</strong>
                  <span className="text-ivory/80">Monday – Saturday: 10:00 AM – 8:00 PM</span>
                </div>
              </div>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-3 riso-card rounded-2xl p-6 sm:p-8 border border-gold/30">
            <h2 className="font-serif text-2xl font-semibold text-wine mb-4">
              Send an Enquiry
            </h2>

            {sent && (
              <div className="mb-5 p-4 rounded-xl bg-burgundy/10 border border-burgundy/30 text-burgundy text-sm flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                Thank you! Your enquiry has been received. Our Sivakasi studio will reach out soon.
              </div>
            )}

            {error && (
              <div className="mb-5 p-4 rounded-xl bg-burgundy/10 border border-burgundy/30 text-burgundy text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="e.g. Bridal Aari Quote"
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1">
                  Message *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us about your saree, event date, or tailoring requirements..."
                  className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-[0.18em] font-semibold hover:bg-wine transition-colors disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" />
                {sending ? 'Sending...' : 'Send Enquiry'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
