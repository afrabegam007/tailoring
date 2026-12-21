import React, { useEffect, useState, useCallback } from 'react';
import { Sparkles, CheckCircle2, AlertCircle, MessageSquareQuote, Send } from 'lucide-react';
import { api } from '../services/api';
import StarRating from '../components/StarRating';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({
    averageRating: 0,
    totalReviews: 0,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [form, setForm] = useState({
    customer_name: '',
    rating: 0,
    review_title: '',
    review_text: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getReviews();
      setReviews(data.reviews || []);
      if (data.summary) setSummary(data.summary);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message || 'Unable to load customer reviews');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!form.customer_name.trim()) {
      setSubmitError('Please enter your name.');
      return;
    }
    if (!form.rating || form.rating < 1 || form.rating > 5) {
      setSubmitError('Please select a star rating between 1 and 5.');
      return;
    }
    if (!form.review_text.trim()) {
      setSubmitError('Please write your review.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createReview({
        customer_name: form.customer_name.trim(),
        rating: form.rating,
        review_title: form.review_title.trim(),
        review_text: form.review_text.trim(),
      });
      setSubmitSuccess(
        res.message || 'Thank you! Your review has been submitted and is awaiting approval.'
      );
      setForm({ customer_name: '', rating: 0, review_title: '', review_text: '' });
    } catch (err) {
      setSubmitError(err.message || 'Could not submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="riso-paper py-12 sm:py-16 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.26em] text-magenta font-semibold flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-gold-dark" />
            Client Testimonials
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-wine mt-2">
            Customer Reviews
          </h1>
          <p className="mt-3 text-wine/75 leading-relaxed">
            Reflections from brides and patrons who have trusted Ninila Designs with their bespoke
            blouses, Aari embroidery, and custom couture.
          </p>
        </div>

        {/* Review Summary */}
        <section
          aria-label="Customer rating summary"
          className="riso-card rounded-3xl p-6 sm:p-8 border border-gold/35 grid grid-cols-1 md:grid-cols-3 gap-8 items-center"
        >
          <div className="text-center md:text-left md:border-r md:border-gold/25 md:pr-6">
            <span className="text-[11px] uppercase tracking-[0.22em] text-wine/60 block">
              Average Rating
            </span>
            <div className="flex items-baseline justify-center md:justify-start gap-2 mt-1">
              <span className="font-serif text-5xl sm:text-6xl font-semibold text-burgundy">
                {summary.totalReviews > 0 ? summary.averageRating.toFixed(1) : '—'}
              </span>
              <span className="font-mono text-sm text-wine/60">/ 5.0</span>
            </div>
            <div className="mt-2 flex justify-center md:justify-start">
              <StarRating value={Math.round(summary.averageRating)} readOnly size="sm" />
            </div>
            <p className="text-xs font-mono text-wine/70 mt-2">
              Based on {summary.totalReviews} approved{' '}
              {summary.totalReviews === 1 ? 'review' : 'reviews'}
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = summary.distribution?.[star] || 0;
              const pct =
                summary.totalReviews > 0 ? Math.round((count / summary.totalReviews) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-3 text-xs">
                  <span className="w-12 font-mono text-wine/80 shrink-0">{star} ★</span>
                  <div className="flex-1 h-2.5 rounded-full bg-ivory-paper overflow-hidden border border-gold/20">
                    <div
                      className="h-full bg-gold rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-wine/65">{count}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Main Grid: Form + Approved Reviews */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Review Submission Form */}
          <section className="lg:col-span-5 riso-card rounded-3xl p-6 sm:p-8 border border-gold/35 space-y-5">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-wine">Share Your Experience</h2>
              <p className="text-xs text-wine/70 mt-1">
                Reviews are published after moderation by our Sivakasi studio.
              </p>
            </div>

            {submitSuccess && (
              <div className="p-4 rounded-xl bg-burgundy/10 border border-burgundy/30 text-burgundy text-sm flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{submitSuccess}</span>
              </div>
            )}

            {submitError && (
              <div className="p-4 rounded-xl bg-burgundy/10 border border-burgundy/30 text-burgundy text-sm flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="review-customer-name"
                  className="block text-xs uppercase tracking-wider text-wine/75 mb-1.5"
                >
                  Customer Name *
                </label>
                <input
                  id="review-customer-name"
                  type="text"
                  required
                  maxLength={120}
                  value={form.customer_name}
                  onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <span className="block text-xs uppercase tracking-wider text-wine/75 mb-1.5">
                  Star Rating *
                </span>
                <StarRating
                  value={form.rating}
                  onChange={(rating) => setForm({ ...form, rating })}
                />
              </div>

              <div>
                <label
                  htmlFor="review-title"
                  className="block text-xs uppercase tracking-wider text-wine/75 mb-1.5"
                >
                  Review Title (Optional)
                </label>
                <input
                  id="review-title"
                  type="text"
                  maxLength={180}
                  value={form.review_title}
                  onChange={(e) => setForm({ ...form, review_title: e.target.value })}
                  placeholder="e.g. Exquisite Bridal Aari Work"
                  className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <label
                  htmlFor="review-text"
                  className="block text-xs uppercase tracking-wider text-wine/75 mb-1.5"
                >
                  Written Review *
                </label>
                <textarea
                  id="review-text"
                  rows={4}
                  required
                  maxLength={2000}
                  value={form.review_text}
                  onChange={(e) => setForm({ ...form, review_text: e.target.value })}
                  placeholder="Tell us about the fit, embroidery detailing, and your experience..."
                  className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-[0.18em] font-semibold hover:bg-wine transition-colors disabled:opacity-60 shadow-sm"
              >
                <Send className="w-3.5 h-3.5 text-gold-light" />
                {submitting ? 'Submitting Review...' : 'Submit Review'}
              </button>
            </form>
          </section>

          {/* Approved Reviews List */}
          <section className="lg:col-span-7 space-y-5">
            {loadError && (
              <div className="p-4 rounded-xl bg-burgundy/10 border border-burgundy/30 text-burgundy text-sm">
                {loadError}
              </div>
            )}

            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div key={idx} className="riso-card rounded-2xl p-6 h-36 animate-pulse bg-ivory-warm" />
                ))}
              </div>
            ) : reviews.length === 0 ? (
              <div className="riso-card rounded-3xl p-10 border border-gold/30 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-burgundy/10 border border-gold/35 text-burgundy flex items-center justify-center mx-auto">
                  <MessageSquareQuote className="w-6 h-6" />
                </div>
                <h2 className="font-serif text-2xl font-semibold text-wine">
                  Be the First to Share a Review
                </h2>
                <p className="text-sm text-wine/70 max-w-md mx-auto">
                  We have not published any client reviews yet. If you have worn a Ninila Designs
                  creation, we would be honoured to hear your thoughts.
                </p>
              </div>
            ) : (
              reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="riso-card rounded-2xl p-6 border border-gold/30 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StarRating value={rev.rating} readOnly size="sm" />
                    <time
                      dateTime={rev.created_at}
                      className="text-[11px] font-mono text-wine/60"
                    >
                      {new Date(rev.created_at).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </time>
                  </div>

                  {rev.review_title && (
                    <h3 className="font-serif text-2xl font-semibold text-wine">
                      {rev.review_title}
                    </h3>
                  )}

                  <p className="text-sm text-wine/80 leading-relaxed">{rev.review_text}</p>

                  <div className="pt-2 border-t border-gold/20 flex items-center justify-between">
                    <span className="text-xs uppercase tracking-[0.16em] font-semibold text-burgundy">
                      {rev.customer_name}
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-gold-dark">
                      Verified Submission
                    </span>
                  </div>
                </article>
              ))
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
