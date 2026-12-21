import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  BarChart3,
  ClipboardList,
  Users,
  Scissors,
  Image as ImageIcon,
  MessageSquare,
  Plus,
  Trash2,
  Eye,
  X,
  Star,
  Check,
} from 'lucide-react';
import { api, getAuthToken, setAuthToken } from '../services/api';
import StarRating from '../components/StarRating';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'In Progress', 'Ready', 'Delivered', 'Cancelled'];
const ENQUIRY_STATUSES = ['New', 'Contacted', 'Resolved', 'Archived'];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);

  const [bookings, setBookings] = useState([]);
  const [bookingFilter, setBookingFilter] = useState('All');
  const [bookingSearch, setBookingSearch] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);

  const [customers, setCustomers] = useState([]);
  const [customerSearch, setCustomerSearch] = useState('');

  const [services, setServices] = useState([]);
  const [newService, setNewService] = useState({
    title: '',
    category: 'Bridal & Blouses',
    description: '',
    starting_price: '',
    estimated_days: '7',
  });

  const [gallery, setGallery] = useState([]);
  const [newGallery, setNewGallery] = useState({
    title: '',
    category: 'Bridal Blouse',
    description: '',
    file: null,
  });

  const [enquiries, setEnquiries] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewFilter, setReviewFilter] = useState('All');
  const [serviceDesigns, setServiceDesigns] = useState([]);
  const [designServiceFilter, setDesignServiceFilter] = useState('All');
  const [newDesign, setNewDesign] = useState({
    service_id: '',
    design_name: '',
    category: '',
    description: '',
    file: null,
  });
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    try {
      const meRes = await api.getMe();
      setUser(meRes.user);
      const [
        statsRes,
        bookingsRes,
        customersRes,
        servicesRes,
        galleryRes,
        enquiriesRes,
        reviewsRes,
        designsRes,
      ] = await Promise.all([
        api.getAdminStats(),
        api.getBookings(),
        api.getCustomers(),
        api.getServices({ includeInactive: 'true' }),
        api.getGallery(),
        api.getEnquiries(),
        api.getAdminReviews(),
        api.getAdminServiceDesigns(),
      ]);

      setStats(statsRes.stats);
      setRecentBookings(statsRes.recentBookings || []);
      setBookings(bookingsRes.bookings || []);
      setCustomers(customersRes.customers || []);
      setServices(servicesRes.services || []);
      setGallery(galleryRes.items || []);
      setEnquiries(enquiriesRes.enquiries || []);
      setReviews(reviewsRes.reviews || []);
      setServiceDesigns(designsRes.designs || []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setAuthToken(null);
        navigate('/admin/login');
      } else {
        setError(err.message || 'Failed to load admin data');
      }
    }
  }, [navigate]);

  useEffect(() => {
    if (!getAuthToken()) {
      navigate('/admin/login');
      return;
    }
    loadAll();
  }, [navigate, loadAll]);

  const handleLogout = () => {
    setAuthToken(null);
    navigate('/admin/login');
  };

  const openBookingDetail = async (id) => {
    try {
      const data = await api.getBookingDetail(id);
      setSelectedBooking(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (bookingId, status) => {
    try {
      await api.updateBookingStatus(bookingId, { status });
      await loadAll();
      if (selectedBooking?.booking?.id === bookingId) {
        await openBookingDetail(bookingId);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePriceQuickUpdate = async (serviceId, priceValue) => {
    try {
      await api.updateServicePricing(serviceId, {
        starting_price: priceValue === '' ? null : Number(priceValue),
      });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateService = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(newService).forEach(([k, v]) => {
        if (v !== '') fd.append(k, v);
      });
      await api.createService(fd);
      setNewService({
        title: '',
        category: 'Bridal & Blouses',
        description: '',
        starting_price: '',
        estimated_days: '7',
      });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteService = async (id) => {
    try {
      await api.deleteService(id);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateGallery = async (e) => {
    e.preventDefault();
    if (!newGallery.file) {
      setError('Select an image file to upload');
      return;
    }
    try {
      const fd = new FormData();
      fd.append('title', newGallery.title);
      fd.append('category', newGallery.category);
      fd.append('description', newGallery.description);
      fd.append('image', newGallery.file);
      await api.createGalleryItem(fd);
      setNewGallery({ title: '', category: 'Bridal Blouse', description: '', file: null });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteGallery = async (id) => {
    try {
      await api.deleteGalleryItem(id);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEnquiryStatus = async (id, status) => {
    try {
      await api.updateEnquiry(id, { status });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReviewStatus = async (id, status) => {
    try {
      await api.updateReviewStatus(id, status);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteReview = async (id) => {
    try {
      await api.deleteReview(id);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateServiceDesign = async (e) => {
    e.preventDefault();
    if (!newDesign.file) {
      setError('Select an image file to upload for the design');
      return;
    }
    try {
      const fd = new FormData();
      fd.append('service_id', newDesign.service_id);
      fd.append('design_name', newDesign.design_name);
      fd.append('category', newDesign.category);
      fd.append('description', newDesign.description);
      fd.append('image', newDesign.file);
      await api.createServiceDesign(fd);
      setNewDesign({
        service_id: newDesign.service_id,
        design_name: '',
        category: '',
        description: '',
        file: null,
      });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleDesignActive = async (design) => {
    try {
      const fd = new FormData();
      fd.append('is_active', String(!design.is_active));
      await api.updateServiceDesign(design.id, fd);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteServiceDesign = async (id) => {
    try {
      await api.deleteServiceDesign(id);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = bookingFilter === 'All' || b.status === bookingFilter;
    const q = bookingSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.reference_number.toLowerCase().includes(q) ||
      b.customer_name.toLowerCase().includes(q) ||
      b.customer_phone.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const filteredCustomers = customers.filter((c) => {
    const q = customerSearch.trim().toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="riso-paper min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/30 pb-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-magenta font-semibold">
              Ninila Designs • Management Console
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-wine">
              Welcome, {user?.name || 'Atelier Admin'}
            </h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-burgundy/35 text-burgundy text-xs uppercase tracking-[0.16em] hover:bg-burgundy hover:text-ivory transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-burgundy/10 border border-burgundy/30 text-burgundy text-sm flex items-center justify-between">
            <span>{error}</span>
            <button type="button" onClick={() => setError('')}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'bookings', label: 'Bookings & Orders', icon: ClipboardList },
            { id: 'customers', label: 'Customers', icon: Users },
            { id: 'services', label: 'Services & Pricing', icon: Scissors },
            { id: 'designs', label: 'Service Designs', icon: ImageIcon },
            { id: 'gallery', label: 'Gallery CRUD', icon: ImageIcon },
            { id: 'enquiries', label: 'Enquiries', icon: MessageSquare },
            { id: 'reviews', label: 'Reviews', icon: Star },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs uppercase tracking-[0.14em] font-medium transition-colors ${
                  activeTab === t.id
                    ? 'bg-burgundy text-ivory'
                    : 'bg-ivory border border-gold/30 text-wine/80 hover:bg-ivory-warm'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'Total Bookings', value: stats.totalBookings },
                { label: 'Pending', value: stats.statusCounts?.Pending || 0 },
                { label: 'In Progress', value: stats.statusCounts?.['In Progress'] || 0 },
                { label: 'Ready', value: stats.statusCounts?.Ready || 0 },
                { label: 'Customers', value: stats.totalCustomers },
                { label: 'New Enquiries', value: stats.newEnquiries },
              ].map((card) => (
                <div
                  key={card.label}
                  className="riso-card rounded-2xl p-4 border border-gold/30"
                >
                  <span className="text-[10px] uppercase tracking-[0.18em] text-wine/65 block">
                    {card.label}
                  </span>
                  <span className="font-serif text-3xl font-semibold text-burgundy mt-1 block">
                    {card.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="riso-card rounded-2xl p-6 border border-gold/30">
              <h2 className="font-serif text-2xl font-semibold text-wine mb-4">Recent Bookings</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gold/25 text-[11px] uppercase tracking-wider text-wine/60">
                      <th className="py-2 pr-4">Ref</th>
                      <th className="py-2 pr-4">Customer</th>
                      <th className="py-2 pr-4">Service</th>
                      <th className="py-2 pr-4">Appointment</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentBookings.map((b) => (
                      <tr key={b.id} className="border-b border-gold/15">
                        <td className="py-2.5 pr-4 font-mono text-xs text-burgundy">
                          {b.reference_number}
                        </td>
                        <td className="py-2.5 pr-4 font-medium">{b.customer_name}</td>
                        <td className="py-2.5 pr-4">{b.service_title}</td>
                        <td className="py-2.5 pr-4 font-mono text-xs">
                          {String(b.appointment_date).slice(0, 10)}
                        </td>
                        <td className="py-2.5">
                          <span className="px-2.5 py-0.5 rounded-full text-xs bg-burgundy/10 text-burgundy">
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* BOOKINGS TAB */}
        {activeTab === 'bookings' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <input
                type="text"
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Search by ref, name, or phone..."
                className="px-4 py-2 rounded-xl bg-ivory border border-gold/35 text-sm w-full sm:w-72"
              />
              <div className="flex flex-wrap gap-1.5">
                {['All', ...ORDER_STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setBookingFilter(st)}
                    className={`px-3 py-1 rounded-full text-xs ${
                      bookingFilter === st
                        ? 'bg-burgundy text-ivory'
                        : 'bg-ivory border border-gold/30 text-wine/75'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="riso-card rounded-2xl p-5 border border-gold/30 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gold/25 text-[11px] uppercase tracking-wider text-wine/60">
                    <th className="py-2 pr-4">Reference</th>
                    <th className="py-2 pr-4">Customer</th>
                    <th className="py-2 pr-4">Service / Dress</th>
                    <th className="py-2 pr-4">Appt Date</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="border-b border-gold/15">
                      <td className="py-3 pr-4 font-mono text-xs text-burgundy">
                        {b.reference_number}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-medium">{b.customer_name}</div>
                        <div className="text-xs text-wine/60">{b.customer_phone}</div>
                      </td>
                      <td className="py-3 pr-4">
                        <div>{b.service_title}</div>
                        <div className="text-xs text-wine/60">{b.dress_type}</div>
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs">
                        {String(b.appointment_date).slice(0, 10)}
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          value={b.status}
                          onChange={(e) => handleStatusChange(b.id, e.target.value)}
                          className="px-2.5 py-1 rounded-lg bg-ivory border border-gold/35 text-xs"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => openBookingDetail(b.id)}
                          className="inline-flex items-center gap-1 text-xs text-burgundy hover:text-magenta font-medium"
                        >
                          <Eye className="w-3.5 h-3.5" /> Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CUSTOMERS TAB */}
        {activeTab === 'customers' && (
          <div className="space-y-4">
            <input
              type="text"
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              placeholder="Search customers by name, phone, or email..."
              className="px-4 py-2 rounded-xl bg-ivory border border-gold/35 text-sm w-full sm:w-80"
            />
            <div className="riso-card rounded-2xl p-5 border border-gold/30 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gold/25 text-[11px] uppercase tracking-wider text-wine/60">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Phone</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Address</th>
                    <th className="py-2">Bookings</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((c) => (
                    <tr key={c.id} className="border-b border-gold/15">
                      <td className="py-3 pr-4 font-medium">{c.name}</td>
                      <td className="py-3 pr-4 font-mono text-xs">{c.phone}</td>
                      <td className="py-3 pr-4 text-xs">{c.email || '—'}</td>
                      <td className="py-3 pr-4 text-xs">{c.address || '—'}</td>
                      <td className="py-3 font-mono text-xs">{c.total_bookings}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SERVICES & PRICING TAB */}
        {activeTab === 'services' && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateService}
              className="riso-card rounded-2xl p-6 border border-gold/30 space-y-4"
            >
              <h2 className="font-serif text-2xl font-semibold text-wine flex items-center gap-2">
                <Plus className="w-5 h-5 text-burgundy" /> Add New Service
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Service Title"
                  value={newService.title}
                  onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-ivory border border-gold/35 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Category"
                  value={newService.category}
                  onChange={(e) => setNewService({ ...newService, category: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-ivory border border-gold/35 text-sm"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Starting Price ₹ (optional)"
                  value={newService.starting_price}
                  onChange={(e) =>
                    setNewService({ ...newService, starting_price: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-ivory border border-gold/35 text-sm"
                />
                <input
                  type="number"
                  min="1"
                  placeholder="Est. Days"
                  value={newService.estimated_days}
                  onChange={(e) =>
                    setNewService({ ...newService, estimated_days: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl bg-ivory border border-gold/35 text-sm"
                />
              </div>
              <textarea
                rows={2}
                required
                placeholder="Service description..."
                value={newService.description}
                onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-ivory border border-gold/35 text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-wider font-medium"
              >
                Create Service
              </button>
            </form>

            <div className="riso-card rounded-2xl p-5 border border-gold/30 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gold/25 text-[11px] uppercase tracking-wider text-wine/60">
                    <th className="py-2 pr-4">Service</th>
                    <th className="py-2 pr-4">Category</th>
                    <th className="py-2 pr-4">Starting Price (₹)</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s) => (
                    <tr key={s.id} className="border-b border-gold/15">
                      <td className="py-3 pr-4 font-medium">{s.title}</td>
                      <td className="py-3 pr-4 text-xs">{s.category}</td>
                      <td className="py-3 pr-4">
                        <input
                          type="number"
                          min="0"
                          defaultValue={s.starting_price ?? ''}
                          placeholder="Consultation"
                          onBlur={(e) => handlePriceQuickUpdate(s.id, e.target.value)}
                          className="w-32 px-2.5 py-1 rounded-lg bg-ivory border border-gold/35 text-xs font-mono"
                        />
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => handleDeleteService(s.id)}
                          className="text-xs text-burgundy hover:text-magenta inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SERVICE DESIGNS TAB */}
        {activeTab === 'designs' && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateServiceDesign}
              className="riso-card rounded-2xl p-6 border border-gold/30 space-y-4"
            >
              <h2 className="font-serif text-2xl font-semibold text-wine">
                Add Service Design (Cloudinary Upload)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <select
                  required
                  value={newDesign.service_id}
                  onChange={(e) => setNewDesign({ ...newDesign, service_id: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-ivory border border-gold/35 text-sm"
                >
                  <option value="">Select Service</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Design Name"
                  value={newDesign.design_name}
                  onChange={(e) => setNewDesign({ ...newDesign, design_name: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-ivory border border-gold/35 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Category (e.g., Floral Aari Designs)"
                  value={newDesign.category}
                  onChange={(e) => setNewDesign({ ...newDesign, category: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-ivory border border-gold/35 text-sm"
                />
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    setNewDesign({ ...newDesign, file: e.target.files?.[0] || null })
                  }
                  className="text-xs text-wine"
                />
              </div>
              <textarea
                rows={2}
                required
                placeholder="Design description..."
                value={newDesign.description}
                onChange={(e) => setNewDesign({ ...newDesign, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-ivory border border-gold/35 text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-wider font-medium"
              >
                Upload Design to Collection
              </button>
            </form>

            <div className="riso-card rounded-2xl p-5 border border-gold/30 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl font-semibold text-wine">
                  Existing Service Designs
                </h2>
                <select
                  value={designServiceFilter}
                  onChange={(e) => setDesignServiceFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-ivory border border-gold/35 text-xs"
                >
                  <option value="All">All Services</option>
                  {services.map((s) => (
                    <option key={s.id} value={String(s.id)}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {serviceDesigns
                  .filter(
                    (d) =>
                      designServiceFilter === 'All' ||
                      String(d.service_id) === designServiceFilter
                  )
                  .map((d) => (
                    <div
                      key={d.id}
                      className="p-3 rounded-xl bg-ivory border border-gold/25 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <img
                          src={d.image_url}
                          alt={d.design_name}
                          className="w-full aspect-[4/3] object-cover rounded-lg"
                        />
                        <span className="block text-[10px] uppercase tracking-wider text-magenta font-semibold mt-2">
                          {d.service_title} • {d.category}
                        </span>
                        <h3 className="font-serif text-lg font-semibold text-wine">
                          {d.design_name}
                        </h3>
                        <p className="text-xs text-wine/70 mt-1 line-clamp-2">{d.description}</p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-gold/20">
                        <button
                          type="button"
                          onClick={() => handleToggleDesignActive(d)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-mono ${
                            d.is_active
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {d.is_active ? 'Active' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteServiceDesign(d.id)}
                          className="text-xs text-rose-700 hover:text-rose-900 inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* GALLERY CRUD TAB */}
        {activeTab === 'gallery' && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateGallery}
              className="riso-card rounded-2xl p-6 border border-gold/30 space-y-4"
            >
              <h2 className="font-serif text-2xl font-semibold text-wine">Upload Lookbook Item</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Title"
                  value={newGallery.title}
                  onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-ivory border border-gold/35 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Category"
                  value={newGallery.category}
                  onChange={(e) => setNewGallery({ ...newGallery, category: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-ivory border border-gold/35 text-sm"
                />
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    setNewGallery({ ...newGallery, file: e.target.files?.[0] || null })
                  }
                  className="text-xs text-wine"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-wider font-medium"
              >
                Upload to Gallery
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {gallery.map((g) => (
                <div key={g.id} className="riso-card rounded-2xl p-3 border border-gold/30">
                  <img
                    src={g.image_url}
                    alt={g.title}
                    className="w-full aspect-[4/5] object-cover rounded-xl"
                  />
                  <div className="pt-2.5 flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase text-magenta font-semibold">
                        {g.category}
                      </span>
                      <h3 className="font-serif text-lg font-semibold text-wine leading-tight">
                        {g.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteGallery(g.id)}
                      className="p-1.5 text-burgundy hover:text-magenta"
                      aria-label="Delete gallery item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ENQUIRIES TAB */}
        {activeTab === 'enquiries' && (
          <div className="riso-card rounded-2xl p-5 border border-gold/30 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-wine">Customer Enquiries</h2>
            {enquiries.length === 0 ? (
              <p className="text-sm text-wine/65">No enquiries yet.</p>
            ) : (
              <div className="space-y-3">
                {enquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="p-4 rounded-xl bg-ivory border border-gold/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-wine">{enq.name}</strong>
                        <span className="font-mono text-xs text-burgundy">{enq.phone}</span>
                        {enq.email && <span className="text-xs text-wine/60">{enq.email}</span>}
                      </div>
                      {enq.subject && (
                        <p className="text-xs font-semibold text-magenta mt-0.5">{enq.subject}</p>
                      )}
                      <p className="text-sm text-wine/80 mt-1">{enq.message}</p>
                    </div>
                    <select
                      value={enq.status}
                      onChange={(e) => handleEnquiryStatus(enq.id, e.target.value)}
                      className="px-3 py-1.5 rounded-lg bg-ivory-warm border border-gold/35 text-xs self-start"
                    >
                      {ENQUIRY_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* REVIEWS MODERATION TAB */}
        {activeTab === 'reviews' && (
          <div className="riso-card rounded-2xl p-5 border border-gold/30 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-semibold text-wine">
                Customer Reviews Moderation
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {['All', 'pending', 'approved', 'rejected'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setReviewFilter(st)}
                    className={`px-3 py-1 rounded-full text-xs capitalize ${
                      reviewFilter === st
                        ? 'bg-burgundy text-ivory'
                        : 'bg-ivory border border-gold/30 text-wine/75'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {reviews.filter((r) => reviewFilter === 'All' || r.status === reviewFilter).length ===
            0 ? (
              <p className="text-sm text-wine/65">No reviews found for this filter.</p>
            ) : (
              <div className="space-y-3">
                {reviews
                  .filter((r) => reviewFilter === 'All' || r.status === reviewFilter)
                  .map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 rounded-xl bg-ivory border border-gold/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <strong className="text-wine">{rev.customer_name}</strong>
                          <StarRating value={rev.rating} readOnly size="sm" />
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-mono uppercase ${
                              rev.status === 'approved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : rev.status === 'rejected'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {rev.status}
                          </span>
                        </div>
                        {rev.review_title && (
                          <p className="text-sm font-semibold text-burgundy">{rev.review_title}</p>
                        )}
                        <p className="text-sm text-wine/80">{rev.review_text}</p>
                        <span className="block text-[11px] font-mono text-wine/50">
                          {new Date(rev.created_at).toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {rev.status !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => handleReviewStatus(rev.id, 'approved')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve
                          </button>
                        )}
                        {rev.status !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => handleReviewStatus(rev.id, 'rejected')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-burgundy/35 text-burgundy text-xs font-medium hover:bg-burgundy/10"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs text-rose-700 hover:bg-rose-50"
                          aria-label="Delete review"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* BOOKING DETAIL MODAL */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-wine/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="riso-card w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl p-6 sm:p-8 border border-gold/40 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-xs text-burgundy">
                  {selectedBooking.booking.reference_number}
                </span>
                <h2 className="font-serif text-3xl font-semibold text-wine">
                  {selectedBooking.booking.customer_name}
                </h2>
                <p className="text-sm text-wine/75">
                  {selectedBooking.booking.service_title} • {selectedBooking.booking.dress_type}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="p-2 rounded-full hover:bg-ivory-warm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedBooking.booking.instructions && (
              <div className="p-3.5 rounded-xl bg-ivory border border-gold/25 text-sm">
                <strong className="block text-xs uppercase tracking-wider text-wine/60 mb-1">
                  Tailoring Instructions
                </strong>
                {selectedBooking.booking.instructions}
              </div>
            )}

            {selectedBooking.measurements && (
              <div className="p-4 rounded-xl bg-ivory border border-gold/25">
                <strong className="block text-xs uppercase tracking-wider text-wine/60 mb-2">
                  Measurements ({selectedBooking.measurements.unit})
                </strong>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 text-xs font-mono">
                  {Object.entries(selectedBooking.measurements)
                    .filter(
                      ([k, v]) =>
                        v !== null &&
                        ![
                          'id',
                          'booking_id',
                          'customer_id',
                          'unit',
                          'created_at',
                          'updated_at',
                        ].includes(k)
                    )
                    .map(([k, v]) => (
                      <div key={k} className="p-2 rounded bg-ivory-warm">
                        <span className="block text-[10px] text-wine/60">{k}</span>
                        <span>{v}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {selectedBooking.images?.length > 0 && (
              <div>
                <strong className="block text-xs uppercase tracking-wider text-wine/60 mb-2">
                  Reference Images
                </strong>
                <div className="flex flex-wrap gap-3">
                  {selectedBooking.images.map((img) => (
                    <a
                      key={img.id}
                      href={img.image_url}
                      target="_blank"
                      rel="noreferrer"
                      className="w-24 h-24 rounded-xl overflow-hidden border border-gold/30"
                    >
                      <img
                        src={img.image_url}
                        alt={img.original_name || 'Reference'}
                        className="w-full h-full object-cover"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
