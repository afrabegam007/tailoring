import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Upload,
  Ruler,
  Calendar,
  Search,
  Sparkles,
  AlertCircle,
  X,
} from 'lucide-react';
import { api } from '../services/api';

const INITIAL_MEASUREMENTS = {
  unit: 'inches',
  blouse_length: '',
  shoulder: '',
  chest: '',
  waist: '',
  hip: '',
  sleeve_length: '',
  sleeve_round: '',
  armhole: '',
  neck_front: '',
  neck_back: '',
  dress_length: '',
  custom_notes: '',
};

const STATUS_STEPS = ['Pending', 'Confirmed', 'In Progress', 'Ready', 'Delivered'];

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const preselectedService = searchParams.get('service') || '';

  const [tab, setTab] = useState('book'); // 'book' | 'track'
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);

  const [form, setForm] = useState({
    customer_name: '',
    phone: '',
    email: '',
    address: '',
    service_id: preselectedService,
    dress_type: '',
    appointment_date: '',
    delivery_date: '',
    instructions: '',
  });
  const [measurements, setMeasurements] = useState(INITIAL_MEASUREMENTS);
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Order tracker state
  const [trackRef, setTrackRef] = useState('');
  const [trackPhone, setTrackPhone] = useState('');
  const [tracking, setTracking] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);

  useEffect(() => {
    api
      .getServices()
      .then((data) => {
        const list = data.services || [];
        setServices(list);
        if (!preselectedService && list.length > 0) {
          setForm((prev) => ({ ...prev, service_id: String(list[0].id) }));
        }
      })
      .catch(() => {})
      .finally(() => setLoadingServices(false));
  }, [preselectedService]);

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    const combined = [...files, ...selected].slice(0, 5);
    setFiles(combined);
  };

  const removeFile = (idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (form.delivery_date && form.appointment_date && form.delivery_date < form.appointment_date) {
      setFormError('Preferred delivery date must be on or after the appointment date.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '') fd.append(k, v);
      });
      fd.append('measurements', JSON.stringify(measurements));
      files.forEach((file) => fd.append('reference_images', file));

      const data = await api.createBooking(fd);
      setConfirmedBooking(data.booking);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setFormError(err.message || 'Could not submit booking. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!trackRef.trim()) return;
    setTracking(true);
    setTrackError('');
    setTrackedOrder(null);
    try {
      const data = await api.trackBooking(trackRef.trim(), trackPhone.trim());
      setTrackedOrder(data.booking);
    } catch (err) {
      setTrackError(err.message || 'Booking reference not found');
    } finally {
      setTracking(false);
    }
  };

  return (
    <div className="riso-paper py-12 sm:py-16 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.26em] text-magenta font-semibold flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-gold-dark" />
              Sivakasi Atelier Appointments
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-wine mt-2">
              Bespoke Booking &amp; Order Status
            </h1>
          </div>

          <div className="inline-flex rounded-full bg-ivory-warm p-1 border border-gold/30 self-start">
            <button
              type="button"
              onClick={() => setTab('book')}
              className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.14em] font-medium transition-colors ${
                tab === 'book' ? 'bg-burgundy text-ivory' : 'text-wine/75 hover:text-wine'
              }`}
            >
              New Booking
            </button>
            <button
              type="button"
              onClick={() => setTab('track')}
              className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.14em] font-medium transition-colors ${
                tab === 'track' ? 'bg-burgundy text-ivory' : 'text-wine/75 hover:text-wine'
              }`}
            >
              Track Order
            </button>
          </div>
        </div>

        {/* CONFIRMATION SCREEN */}
        {tab === 'book' && confirmedBooking && (
          <div className="mt-10 riso-card rounded-3xl p-8 sm:p-10 border border-gold/40 space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-burgundy text-gold-light flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-magenta font-semibold">
                  Booking Confirmed
                </p>
                <h2 className="font-serif text-3xl font-semibold text-wine mt-1">
                  Thank you, {confirmedBooking.customer_name}
                </h2>
                <p className="text-sm text-wine/75 mt-1">
                  Your bespoke tailoring appointment has been recorded. Please keep your reference
                  number below to track progress.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-wine text-ivory p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-[0.24em] text-gold-light">
                  Booking Reference Number
                </span>
                <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-wider mt-1">
                  {confirmedBooking.reference_number}
                </p>
              </div>
              <span className="px-4 py-1.5 rounded-full bg-gold text-wine text-xs uppercase tracking-[0.16em] font-semibold self-start sm:self-center">
                Status: {confirmedBooking.status}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-ivory border border-gold/25">
                <span className="text-[11px] uppercase tracking-wider text-wine/60 block">
                  Service
                </span>
                <strong className="text-wine">{confirmedBooking.service_title}</strong>
              </div>
              <div className="p-4 rounded-xl bg-ivory border border-gold/25">
                <span className="text-[11px] uppercase tracking-wider text-wine/60 block">
                  Dress Type
                </span>
                <strong className="text-wine">{confirmedBooking.dress_type}</strong>
              </div>
              <div className="p-4 rounded-xl bg-ivory border border-gold/25">
                <span className="text-[11px] uppercase tracking-wider text-wine/60 block">
                  Appointment Date
                </span>
                <strong className="text-wine">
                  {String(confirmedBooking.appointment_date).slice(0, 10)}
                </strong>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setTrackRef(confirmedBooking.reference_number);
                  setTrackPhone(confirmedBooking.phone);
                  setTab('track');
                }}
                className="px-5 py-2.5 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-[0.16em] font-medium"
              >
                Track This Order
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmedBooking(null);
                  setFiles([]);
                  setMeasurements(INITIAL_MEASUREMENTS);
                }}
                className="px-5 py-2.5 rounded-full border border-burgundy/30 text-burgundy text-xs uppercase tracking-[0.16em] font-medium"
              >
                Book Another Appointment
              </button>
            </div>
          </div>
        )}

        {/* BOOKING FORM */}
        {tab === 'book' && !confirmedBooking && (
          <form onSubmit={handleSubmit} className="mt-8 space-y-8">
            {formError && (
              <div className="p-4 rounded-xl bg-burgundy/10 border border-burgundy/35 text-burgundy text-sm flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {formError}
              </div>
            )}

            {/* 1. Customer & Service Details */}
            <div className="riso-card rounded-2xl p-6 sm:p-8 border border-gold/30 space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-wine flex items-center gap-2">
                <Calendar className="w-5 h-5 text-burgundy" />
                1. Client &amp; Appointment Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1.5">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.customer_name}
                    onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                    placeholder="Your full name"
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="e.g. 9360808206"
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1.5">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1.5">
                    City / Address (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Sivakasi / Neighbourhood"
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1.5">
                    Select Service *
                  </label>
                  <select
                    required
                    disabled={loadingServices}
                    value={form.service_id}
                    onChange={(e) => setForm({ ...form, service_id: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                  >
                    <option value="">Choose a tailoring or embroidery service</option>
                    {services.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1.5">
                    Dress / Garment Type *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.dress_type}
                    onChange={(e) => setForm({ ...form, dress_type: e.target.value })}
                    placeholder="e.g. Kanjivaram Bridal Blouse, Pattu Pavadai"
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1.5">
                    Studio Appointment Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.appointment_date}
                    onChange={(e) => setForm({ ...form, appointment_date: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1.5">
                    Preferred Delivery Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={form.delivery_date}
                    onChange={(e) => setForm({ ...form, delivery_date: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                  />
                </div>
              </div>
            </div>

            {/* 2. Measurements */}
            <div className="riso-card rounded-2xl p-6 sm:p-8 border border-gold/30 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl font-semibold text-wine flex items-center gap-2">
                  <Ruler className="w-5 h-5 text-burgundy" />
                  2. Measurements (Optional — can also be taken at studio)
                </h2>
                <div className="inline-flex rounded-full bg-ivory p-1 border border-gold/30">
                  {['inches', 'cm'].map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => setMeasurements({ ...measurements, unit })}
                      className={`px-3 py-1 rounded-full text-xs uppercase font-mono ${
                        measurements.unit === unit ? 'bg-burgundy text-ivory' : 'text-wine/70'
                      }`}
                    >
                      {unit}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {[
                  ['blouse_length', 'Blouse Length'],
                  ['shoulder', 'Shoulder'],
                  ['chest', 'Chest / Bust'],
                  ['waist', 'Waist'],
                  ['hip', 'Hip'],
                  ['sleeve_length', 'Sleeve Length'],
                  ['sleeve_round', 'Sleeve Round'],
                  ['armhole', 'Armhole'],
                  ['neck_front', 'Front Neck Depth'],
                  ['neck_back', 'Back Neck Depth'],
                  ['dress_length', 'Full Dress Length'],
                ].map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-[11px] uppercase tracking-wider text-wine/70 mb-1">
                      {label} ({measurements.unit})
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      min="0"
                      value={measurements[key]}
                      onChange={(e) =>
                        setMeasurements({ ...measurements, [key]: e.target.value })
                      }
                      placeholder="—"
                      className="w-full px-3 py-2 rounded-lg bg-ivory border border-gold/35 text-sm font-mono focus:outline-none focus:border-burgundy"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Reference Images & Tailoring Instructions */}
            <div className="riso-card rounded-2xl p-6 sm:p-8 border border-gold/30 space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-wine flex items-center gap-2">
                <Upload className="w-5 h-5 text-burgundy" />
                3. Reference Designs &amp; Instructions
              </h2>

              <div>
                <label className="block text-xs uppercase tracking-wider text-wine/75 mb-2">
                  Upload Saree / Neckline Reference Photos (Up to 5 images, JPG/PNG/WEBP)
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="block w-full text-xs text-wine file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:uppercase file:tracking-wider file:bg-burgundy file:text-ivory hover:file:bg-wine"
                />
                {files.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {files.map((file, idx) => (
                      <div
                        key={idx}
                        className="relative w-20 h-20 rounded-lg overflow-hidden border border-gold/40 bg-ivory"
                      >
                        <img
                          src={URL.createObjectURL(file)}
                          alt={file.name}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeFile(idx)}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-wine/85 text-ivory flex items-center justify-center"
                          aria-label="Remove image"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-wine/75 mb-1.5">
                  Special Tailoring / Embroidery Instructions
                </label>
                <textarea
                  rows={3}
                  value={form.instructions}
                  onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                  placeholder="Share neckline preferences, zari colour, lining requests, or occasion date..."
                  className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-[0.2em] font-semibold hover:bg-wine transition-colors disabled:opacity-60 shadow-md"
              >
                {submitting ? 'Saving Booking...' : 'Confirm & Save Booking'}
              </button>
            </div>
          </form>
        )}

        {/* TRACK ORDER TAB */}
        {tab === 'track' && (
          <div className="mt-8 space-y-6">
            <form
              onSubmit={handleTrack}
              className="riso-card rounded-2xl p-6 sm:p-8 border border-gold/30 flex flex-col sm:flex-row gap-4"
            >
              <input
                type="text"
                required
                value={trackRef}
                onChange={(e) => setTrackRef(e.target.value)}
                placeholder="Booking Reference (e.g. ND-2026-A1B2C3)"
                className="flex-1 px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm font-mono focus:outline-none focus:border-burgundy"
              />
              <input
                type="tel"
                value={trackPhone}
                onChange={(e) => setTrackPhone(e.target.value)}
                placeholder="Phone (optional verification)"
                className="sm:w-56 px-4 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm focus:outline-none focus:border-burgundy"
              />
              <button
                type="submit"
                disabled={tracking}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-[0.18em] font-medium hover:bg-wine"
              >
                <Search className="w-4 h-4" />
                {tracking ? 'Checking...' : 'Track'}
              </button>
            </form>

            {trackError && (
              <div className="p-4 rounded-xl bg-burgundy/10 border border-burgundy/30 text-burgundy text-sm">
                {trackError}
              </div>
            )}

            {trackedOrder && (
              <div className="riso-card rounded-2xl p-6 sm:p-8 border border-gold/30 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/20 pb-4">
                  <div>
                    <span className="font-mono text-xs text-burgundy uppercase tracking-widest">
                      {trackedOrder.reference_number}
                    </span>
                    <h2 className="font-serif text-3xl font-semibold text-wine">
                      {trackedOrder.service_title} — {trackedOrder.dress_type}
                    </h2>
                    <p className="text-sm text-wine/70 mt-1">
                      Client: {trackedOrder.customer_name} • Appointment:{' '}
                      {String(trackedOrder.appointment_date).slice(0, 10)}
                    </p>
                  </div>
                  <span className="px-4 py-1.5 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-[0.16em] font-semibold">
                    {trackedOrder.status}
                  </span>
                </div>

                {/* Progress Timeline */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {STATUS_STEPS.map((step, idx) => {
                    const currentIdx = STATUS_STEPS.indexOf(trackedOrder.status);
                    const reached = currentIdx >= idx;
                    return (
                      <div
                        key={step}
                        className={`p-3 rounded-xl border text-center ${
                          reached
                            ? 'bg-burgundy text-ivory border-burgundy'
                            : 'bg-ivory border-gold/30 text-wine/50'
                        }`}
                      >
                        <span className="block font-mono text-[10px]">0{idx + 1}</span>
                        <span className="text-xs font-medium">{step}</span>
                      </div>
                    );
                  })}
                </div>

                {trackedOrder.history?.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <h3 className="text-xs uppercase tracking-widest text-wine/65 font-semibold">
                      Status Updates
                    </h3>
                    {trackedOrder.history.map((h, i) => (
                      <div
                        key={i}
                        className="flex flex-wrap items-center justify-between text-xs py-2 border-b border-gold/15"
                      >
                        <span className="font-medium text-wine">
                          {h.new_status} — <span className="text-wine/70 font-normal">{h.note}</span>
                        </span>
                        <span className="font-mono text-wine/55">
                          {new Date(h.created_at).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
