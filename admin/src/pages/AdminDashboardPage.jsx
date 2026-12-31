import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  LayoutDashboard,
  Home,
  Info,
  ClipboardList,
  Users,
  Scissors,
  Image as ImageIcon,
  Tags,
  MessageSquare,
  FileText,
  Settings,
  Menu,
  ArrowUpRight,
  Upload,
  Plus,
  Pencil,
  Trash2,
  Eye,
  X,
  Star,
  Check,
} from 'lucide-react';
import { api, getAuthToken, setAuthToken } from '../services/api';
import StarRating from '../components/StarRating';
import AdminContentEditor from '../components/AdminContentEditor';
import AdminSettingsPanel from '../components/AdminSettingsPanel';
import NinilaLogo from '../components/NinilaLogo';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'In Progress', 'Ready', 'Delivered', 'Cancelled'];
const ENQUIRY_STATUSES = ['New', 'Contacted', 'Resolved', 'Archived'];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [activeNav, setActiveNav] = useState('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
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
    slug: '',
    category: 'Bridal & Blouses',
    description: '',
    starting_price: '',
    estimated_days: '7',
  });
  const [editingServiceId, setEditingServiceId] = useState(null);

  const [gallery, setGallery] = useState([]);
  const [editingGalleryId, setEditingGalleryId] = useState(null);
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
  const [designCategories, setDesignCategories] = useState([]);
  const [categoryServiceId, setCategoryServiceId] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryOrder, setNewCategoryOrder] = useState('0');
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [editingCategoryOrder, setEditingCategoryOrder] = useState('0');
  const [editingDesignId, setEditingDesignId] = useState(null);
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
        categoriesRes,
      ] = await Promise.all([
        api.getAdminStats(),
        api.getBookings(),
        api.getCustomers(),
        api.getServices({ includeInactive: 'true' }),
        api.getGallery(),
        api.getEnquiries(),
        api.getAdminReviews(),
        api.getAdminServiceDesigns(),
        api.getAdminDesignCategories(),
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
      setDesignCategories(categoriesRes.categories || []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setAuthToken(null);
        navigate('/login');
      } else {
        setError(err.message || 'Failed to load admin data');
      }
    }
  }, [navigate]);

  useEffect(() => {
    if (!getAuthToken()) {
      navigate('/login');
      return undefined;
    }
    // Do not return loadAll()'s Promise: React treats any non-undefined
    // useEffect return value as a cleanup function and calls it on cleanup,
    // causing "TypeError: n is not a function" in the production bundle.
    loadAll();
    return undefined;
  }, [navigate, loadAll]);

  const handleLogout = () => {
    setAuthToken(null);
    navigate('/login');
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
        if (k === 'file') {
          if (v) fd.append('image', v);
        } else if (v !== '') fd.append(k, v);
      });
      if (editingServiceId) await api.updateService(editingServiceId, fd);
      else await api.createService(fd);
      setEditingServiceId(null);
      setNewService({
        title: '',
        slug: '',
        category: 'Bridal & Blouses',
        description: '',
        starting_price: '',
        estimated_days: '7',
        file: null,
      });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const editService = (service) => {
    setEditingServiceId(service.id);
    setNewService({
      title: service.title,
      slug: service.slug,
      category: service.category,
      description: service.description,
      starting_price: service.starting_price ?? '',
      estimated_days: service.estimated_days ?? '',
      price_unit: service.price_unit || 'onwards',
      is_featured: service.is_featured,
      is_active: service.is_active,
      sort_order: service.sort_order,
      file: null,
    });
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm('Remove this service? Services with bookings will be archived.')) return;
    try {
      await api.deleteService(id);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateGallery = async (e) => {
    e.preventDefault();
    if (!newGallery.file && !editingGalleryId) {
      setError('Select an image file to upload');
      return;
    }
    try {
      const fd = new FormData();
      fd.append('title', newGallery.title);
      fd.append('category', newGallery.category);
      fd.append('description', newGallery.description);
      if (newGallery.file) fd.append('image', newGallery.file);
      if (editingGalleryId) await api.updateGalleryItem(editingGalleryId, fd);
      else await api.createGalleryItem(fd);
      setEditingGalleryId(null);
      setNewGallery({ title: '', category: 'Bridal Blouse', description: '', file: null });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteGallery = async (id) => {
    if (!window.confirm('Delete this gallery image? This also removes its Cloudinary asset.')) return;
    try {
      await api.deleteGalleryItem(id);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const editGallery = (item) => {
    setEditingGalleryId(item.id);
    setNewGallery({ title: item.title, category: item.category, description: item.description || '', file: null });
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

  const handleReviewFeatured = async (review) => {
    try {
      await api.updateReviewStatus(review.id, { is_featured: !review.is_featured });
      await loadAll();
    } catch (err) { setError(err.message); }
  };

  const handleDeleteReview = async (id) => {
    if (!window.confirm('Delete this customer review?')) return;
    try {
      await api.deleteReview(id);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateServiceDesign = async (e) => {
    e.preventDefault();
      if (!newDesign.file && !editingDesignId) {
      setError('Select an image file to upload for the design');
      return;
    }
    try {
      const fd = new FormData();
      fd.append('service_id', newDesign.service_id);
      fd.append('design_name', newDesign.design_name);
      fd.append('category', newDesign.category);
      fd.append('description', newDesign.description);
      if (newDesign.file) fd.append('image', newDesign.file);
      if (editingDesignId) await api.updateServiceDesign(editingDesignId, fd);
      else await api.createServiceDesign(fd);
      setEditingDesignId(null);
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
    if (!window.confirm('Delete this service design and its Cloudinary image?')) return;
    try {
      await api.deleteServiceDesign(id);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const editDesign = (design) => {
    setEditingDesignId(design.id);
    setNewDesign({ service_id: String(design.service_id), design_name: design.design_name, category: design.category, description: design.description || '', file: null });
  };

  const selectedCategoryService = categoryServiceId || String(services[0]?.id || '');
  const handleCreateDesignCategory = async (event) => {
    event.preventDefault();
    if (!selectedCategoryService || !newCategoryName.trim()) return;
    try {
      await api.createDesignCategory({ service_id: Number(selectedCategoryService), name: newCategoryName.trim(), sort_order: Number(newCategoryOrder) || 0 });
      setNewCategoryName('');
      await loadAll();
    } catch (err) { setError(err.message); }
  };

  const startEditCategory = (category) => {
    setEditingCategoryId(category.id);
    setEditingCategoryName(category.name);
    setEditingCategoryOrder(String(category.sort_order));
  };

  const saveDesignCategory = async (id) => {
    try {
      await api.updateDesignCategory(id, { name: editingCategoryName.trim(), sort_order: Number(editingCategoryOrder) || 0 });
      setEditingCategoryId(null);
      await loadAll();
    } catch (err) { setError(err.message); }
  };

  const removeDesignCategory = async (category) => {
    if (!window.confirm(`Delete the “${category.name}” filter? Reassign its designs first if it is in use.`)) return;
    try {
      await api.deleteDesignCategory(category.id);
      await loadAll();
    } catch (err) { setError(err.message); }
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

  const changeTab = (tab, navId = tab) => {
    setActiveTab(tab);
    setActiveNav(navId);
    setMobileNavOpen(false);
    if (navId === 'filters') {
      window.setTimeout(() => document.getElementById('service-filter-manager')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    }
  };

  const navGroups = [
    [
      { id: 'overview', tab: 'overview', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'homepage', tab: 'homepage', label: 'Manage Home Page', icon: Home, adminOnly: true },
      { id: 'about', tab: 'about', label: 'Manage About Page', icon: Info, adminOnly: true },
      { id: 'services', tab: 'services', label: 'Manage Services', icon: Scissors, adminOnly: true },
      { id: 'gallery', tab: 'gallery', label: 'Manage Gallery', icon: ImageIcon },
      { id: 'designs', tab: 'designs', label: 'Manage Service Designs', icon: ImageIcon },
      { id: 'filters', tab: 'designs', label: 'Manage Filters and Categories', icon: Tags },
      { id: 'reviews', tab: 'reviews', label: 'Manage Reviews', icon: Star },
      { id: 'branding', tab: 'branding', label: 'Website Content and Placeholders', icon: FileText, adminOnly: true },
      { id: 'settings', tab: 'settings', label: 'Settings', icon: Settings, adminOnly: true },
    ],
    [
      { id: 'bookings', tab: 'bookings', label: 'Bookings', icon: ClipboardList },
      { id: 'customers', tab: 'customers', label: 'Customers', icon: Users },
      { id: 'enquiries', tab: 'enquiries', label: 'Enquiries', icon: MessageSquare },
    ],
  ];
  const pageTitle = navGroups.flat().find((item) => item.id === activeNav)?.label || 'Dashboard';
  const recentGallery = [...gallery].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)).slice(0, 4);
  const recentServices = [...services].sort((a, b) => new Date(b.updated_at || b.created_at || 0) - new Date(a.updated_at || a.created_at || 0)).slice(0, 4);
  const recentReviews = [...reviews].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)).slice(0, 3);

  return (
    <div className="admin-workspace min-h-screen lg:flex">
      {mobileNavOpen && <button type="button" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} className="fixed inset-0 z-30 bg-charcoal/50 backdrop-blur-sm lg:hidden" />}
      <aside className={`admin-sidebar fixed inset-y-0 left-0 z-40 flex w-[282px] flex-col border-r border-white/10 bg-charcoal text-ivory shadow-2xl transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shadow-none ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="border-b border-white/10 px-5 py-5"><NinilaLogo size="sm" light /></div>
        <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-5">
          {navGroups.map((group, groupIndex) => {
            const items = group.filter((item) => !item.adminOnly || user?.role === 'admin');
            return <div key={groupIndex} className={groupIndex ? 'mt-7 border-t border-white/10 pt-5' : ''}>
              {groupIndex > 0 && <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-light/65">Studio operations</p>}
              <div className="space-y-1">{items.map((item) => {
                const Icon = item.icon;
                const selected = activeNav === item.id;
                return <button key={item.id} type="button" onClick={() => changeTab(item.tab, item.id)} className={`admin-nav-item group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] font-medium transition-all duration-200 ${selected ? 'bg-burgundy text-ivory shadow-lg shadow-black/15' : 'text-ivory/68 hover:bg-white/7 hover:text-ivory'}`}>
                  <Icon className={`h-[17px] w-[17px] shrink-0 ${selected ? 'text-gold-light' : 'text-ivory/50 group-hover:text-gold-light'}`} strokeWidth={1.8} />
                  <span className="min-w-0 flex-1 leading-snug">{item.label}</span>
                  {selected && <span className="h-1.5 w-1.5 rounded-full bg-gold-light" />}
                </button>;
              })}</div>
            </div>;
          })}
        </nav>
        <div className="border-t border-white/10 p-3">
          <div className="mb-2 flex items-center gap-3 rounded-xl bg-white/5 px-3 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/35 bg-burgundy font-serif text-lg text-gold-light">{user?.name?.[0]?.toUpperCase() || 'N'}</span>
            <span className="min-w-0"><span className="block truncate text-xs font-semibold text-ivory">{user?.name || 'Atelier Admin'}</span><span className="mt-0.5 block text-[10px] capitalize tracking-wide text-ivory/50">{user?.role || 'Administrator'}</span></span>
          </div>
          <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-semibold uppercase tracking-[0.14em] text-ivory/65 transition-colors hover:bg-burgundy/30 hover:text-ivory"><LogOut className="h-4 w-4" />Logout</button>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="admin-topbar sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-wine/8 bg-ivory/90 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)} className="rounded-xl border border-gold/30 bg-white p-2.5 text-wine lg:hidden"><Menu className="h-5 w-5" /></button>
            <NinilaLogo size="sm" showWordmark={false} />
            <div className="min-w-0"><p className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-burgundy/65 sm:block">Ninila Designs · Atelier workspace</p><h1 className="truncate font-serif text-xl font-semibold text-charcoal sm:text-2xl">{pageTitle}</h1></div>
          </div>
          <div className="flex items-center gap-3 sm:gap-5"><div className="hidden text-right sm:block"><p className="text-xs font-semibold text-charcoal">{user?.name || 'Atelier Admin'}</p><p className="mt-0.5 text-[10px] capitalize text-wine/55">{user?.role || 'Administrator'}</p></div><span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-burgundy font-serif text-lg text-gold-light shadow-sm">{user?.name?.[0]?.toUpperCase() || 'N'}</span></div>
        </header>

        <div className="mx-auto max-w-[1500px] space-y-6 px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
          {error && <div role="alert" className="flex items-center justify-between rounded-2xl border border-burgundy/15 bg-burgundy/[0.06] px-4 py-3.5 text-sm text-burgundy shadow-sm"><span>{error}</span><button type="button" onClick={() => setError('')} className="rounded-lg p-1 hover:bg-burgundy/10"><X className="h-4 w-4" /></button></div>}

          {activeTab === 'overview' && <div className="admin-dashboard-enter space-y-6">
            <section className="flex flex-col justify-between gap-4 rounded-[26px] bg-charcoal px-5 py-6 text-ivory shadow-xl shadow-wine/10 sm:flex-row sm:items-center sm:px-7 lg:px-8">
              <div><p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-light/75">Atelier overview</p><h2 className="mt-1 font-serif text-3xl font-semibold sm:text-4xl">Welcome back, {user?.name?.split(' ')[0] || 'Admin'}</h2><p className="mt-1.5 text-sm text-ivory/60">Here’s what’s happening across your studio today.</p></div>
              <div className="flex flex-wrap gap-2.5">{user?.role === 'admin' && <button type="button" onClick={() => changeTab('services')} className="inline-flex items-center gap-2 rounded-full bg-gold-light px-4 py-2.5 text-xs font-bold text-charcoal shadow-md transition hover:-translate-y-0.5 hover:bg-[#f2d98e]"><Plus className="h-4 w-4" />Add service</button>}<button type="button" onClick={() => changeTab('gallery')} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-xs font-semibold text-ivory transition hover:-translate-y-0.5 hover:border-gold-light/70 hover:bg-white/5"><Upload className="h-4 w-4 text-gold-light" />Upload images</button></div>
            </section>
            <section aria-label="Collection summary" className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
              {[
                { label: 'Total Services', value: services.length, note: 'Services in your catalog', icon: Scissors, tone: 'burgundy' },
                { label: 'Total Gallery Images', value: gallery.length, note: 'Published lookbook images', icon: ImageIcon, tone: 'gold' },
                { label: 'Total Customer Reviews', value: reviews.length, note: 'Reviews in moderation', icon: Star, tone: 'rose' },
                { label: 'Total Service Designs', value: serviceDesigns.length, note: 'Designs across services', icon: Tags, tone: 'charcoal' },
              ].map((card) => { const Icon = card.icon; return <article key={card.label} className="admin-summary-card group rounded-[22px] border border-wine/[0.07] bg-white p-5 shadow-[0_8px_24px_rgba(38,24,23,0.045)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_15px_34px_rgba(38,24,23,0.09)]"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold text-wine/60">{card.label}</p><p className="mt-3 font-serif text-4xl font-semibold tracking-tight text-charcoal">{card.value}</p></div><span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${card.tone === 'gold' ? 'bg-[#f5ecd4] text-[#9d742d]' : card.tone === 'rose' ? 'bg-[#f7e8e9] text-burgundy' : card.tone === 'charcoal' ? 'bg-[#ebebea] text-charcoal' : 'bg-[#f2e5e7] text-burgundy'}`}><Icon className="h-5 w-5" strokeWidth={1.8} /></span></div><p className="mt-3 border-t border-charcoal/[0.06] pt-3 text-[11px] text-wine/48">{card.note}</p></article>; })}
            </section>
            <section className="grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
              <article className="rounded-[22px] border border-wine/[0.07] bg-white p-5 shadow-[0_8px_24px_rgba(38,24,23,0.045)] sm:p-6">
                <div className="mb-4 flex items-center justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-[0.19em] text-burgundy/60">Latest additions</p><h2 className="mt-1 font-serif text-2xl font-semibold text-charcoal">Recently added gallery images</h2></div><button type="button" onClick={() => changeTab('gallery')} className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy hover:text-charcoal">View gallery<ArrowUpRight className="h-3.5 w-3.5" /></button></div>
                {recentGallery.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{recentGallery.map((item) => <button key={item.id} type="button" onClick={() => changeTab('gallery')} className="group min-w-0 text-left"><span className="block overflow-hidden rounded-2xl bg-[#f1ede6]"><img src={item.image_url} alt={item.title} className="aspect-[4/4.6] w-full object-cover transition duration-500 group-hover:scale-105" /></span><span className="mt-2 block truncate text-xs font-semibold text-charcoal">{item.title}</span><span className="mt-0.5 block truncate text-[10px] text-wine/50">{item.category}</span></button>)}</div> : <p className="rounded-2xl bg-[#f8f6f2] px-4 py-8 text-center text-sm text-wine/55">No gallery images yet. Upload the first lookbook image to get started.</p>}
              </article>
              <article className="rounded-[22px] border border-wine/[0.07] bg-white p-5 shadow-[0_8px_24px_rgba(38,24,23,0.045)] sm:p-6">
                <div className="mb-4 flex items-center justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-[0.19em] text-burgundy/60">Catalog activity</p><h2 className="mt-1 font-serif text-2xl font-semibold text-charcoal">Recently updated services</h2></div>{user?.role === 'admin' && <button type="button" onClick={() => changeTab('services')} className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy hover:text-charcoal">Manage<ArrowUpRight className="h-3.5 w-3.5" /></button>}</div>
                <div className="divide-y divide-charcoal/[0.07]">{recentServices.length ? recentServices.map((service) => <div key={service.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"><span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f2ece3]">{service.image_url ? <img src={service.image_url} alt="" className="h-full w-full object-cover" /> : <Scissors className="h-4 w-4 text-burgundy/60" />}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-charcoal">{service.title}</span><span className="mt-0.5 block truncate text-[11px] text-wine/50">{service.category}</span></span><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${service.is_active ? 'bg-emerald-50 text-emerald-800' : 'bg-[#f1eee8] text-wine/55'}`}>{service.is_active ? 'Active' : 'Hidden'}</span></div>) : <p className="py-7 text-center text-sm text-wine/55">No services available yet.</p>}</div>
              </article>
            </section>
            <section className="rounded-[22px] border border-wine/[0.07] bg-white p-5 shadow-[0_8px_24px_rgba(38,24,23,0.045)] sm:p-6">
              <div className="mb-4 flex items-center justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-[0.19em] text-burgundy/60">Customer voice</p><h2 className="mt-1 font-serif text-2xl font-semibold text-charcoal">Recent customer reviews</h2></div><button type="button" onClick={() => changeTab('reviews')} className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy hover:text-charcoal">Review all<ArrowUpRight className="h-3.5 w-3.5" /></button></div>
              {recentReviews.length ? <div className="grid gap-3 lg:grid-cols-3">{recentReviews.map((review) => <article key={review.id} className="rounded-2xl border border-charcoal/[0.07] bg-[#fbfaf8] p-4"><div className="flex items-center justify-between gap-2"><span className="truncate text-sm font-semibold text-charcoal">{review.customer_name}</span><span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold uppercase tracking-wide ${review.status === 'approved' ? 'bg-emerald-50 text-emerald-800' : review.status === 'rejected' ? 'bg-rose-50 text-rose-800' : 'bg-[#f6edda] text-[#886724]'}`}>{review.status}</span></div><div className="mt-2"><StarRating value={review.rating} readOnly size="sm" /></div>{review.review_title && <p className="mt-2 text-xs font-semibold text-burgundy">{review.review_title}</p>}<p className="mt-1 line-clamp-2 text-xs leading-relaxed text-wine/65">{review.review_text}</p><p className="mt-3 text-[10px] text-wine/40">{review.created_at ? new Date(review.created_at).toLocaleDateString('en-IN') : ''}</p></article>)}</div> : <p className="rounded-2xl bg-[#f8f6f2] px-4 py-7 text-center text-sm text-wine/55">Customer reviews will appear here when they are submitted.</p>}
            </section>
          </div>}
          {['homepage', 'about', 'branding'].includes(activeTab) && <AdminContentEditor section={activeTab} />}
          {activeTab === 'settings' && <AdminSettingsPanel />}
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
                <Plus className="w-5 h-5 text-burgundy" /> {editingServiceId ? 'Edit Service' : 'Add New Service'}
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
                  type="text"
                  placeholder="URL slug (optional)"
                  value={newService.slug || ''}
                  onChange={(e) => setNewService({ ...newService, slug: e.target.value })}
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
              <div className="flex flex-wrap items-center gap-4">
                <label className="text-xs text-wine/70">Cover image <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setNewService({ ...newService, file: e.target.files?.[0] || null })} className="ml-2 max-w-56 text-xs" /></label>
                <label className="flex items-center gap-2 text-xs text-wine/75"><input type="checkbox" checked={Boolean(newService.is_featured)} onChange={(e) => setNewService({ ...newService, is_featured: e.target.checked })} />Featured</label>
                {editingServiceId && <label className="flex items-center gap-2 text-xs text-wine/75"><input type="checkbox" checked={newService.is_active !== false} onChange={(e) => setNewService({ ...newService, is_active: e.target.checked })} />Active</label>}
              </div>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-wider font-medium"
              >
                {editingServiceId ? 'Save Service' : 'Create Service'}
              </button>
              {editingServiceId && <button type="button" onClick={() => { setEditingServiceId(null); setNewService({ title: '', slug: '', category: 'Bridal & Blouses', description: '', starting_price: '', estimated_days: '7', file: null }); }} className="ml-2 px-4 py-2 text-xs text-wine/70">Cancel</button>}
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
                          onClick={() => editService(s)}
                          className="mr-3 text-xs text-wine/75 hover:text-burgundy"
                        >
                          Edit
                        </button>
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
            <section id="service-filter-manager" className="riso-card scroll-mt-24 rounded-2xl border border-gold/30 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h2 className="font-serif text-2xl font-semibold text-wine">Service Filters</h2><p className="mt-1 text-xs text-wine/65">Manage the categories shown on each service design page.</p></div>
                <select value={selectedCategoryService} onChange={(event) => setCategoryServiceId(event.target.value)} className="rounded-lg border border-gold/35 bg-ivory px-3 py-2 text-sm">
                  {services.map((service) => <option key={service.id} value={service.id}>{service.title}</option>)}
                </select>
              </div>
              <form onSubmit={handleCreateDesignCategory} className="grid gap-2 sm:grid-cols-[1fr_9rem_auto]">
                <input required value={newCategoryName} onChange={(event) => setNewCategoryName(event.target.value)} placeholder="New filter name" className="rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm" />
                <input type="number" min="0" value={newCategoryOrder} onChange={(event) => setNewCategoryOrder(event.target.value)} aria-label="Filter display order" className="rounded-xl border border-gold/35 bg-ivory px-3 py-2 text-sm" />
                <button className="rounded-full bg-burgundy px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ivory">Add filter</button>
              </form>
              <div className="divide-y divide-gold/20">
                {designCategories.filter((category) => String(category.service_id) === selectedCategoryService).map((category) => (
                  <div key={category.id} className="flex flex-wrap items-center gap-2 py-2.5">
                    {editingCategoryId === category.id ? <>
                      <input value={editingCategoryName} onChange={(event) => setEditingCategoryName(event.target.value)} className="min-w-40 flex-1 rounded-lg border border-gold/35 bg-ivory px-3 py-1.5 text-sm" />
                      <input type="number" min="0" value={editingCategoryOrder} onChange={(event) => setEditingCategoryOrder(event.target.value)} aria-label="Filter display order" className="w-24 rounded-lg border border-gold/35 bg-ivory px-2 py-1.5 text-sm" />
                      <button type="button" onClick={() => saveDesignCategory(category.id)} className="text-xs font-medium text-emerald-800">Save</button>
                      <button type="button" onClick={() => setEditingCategoryId(null)} className="text-xs text-wine/60">Cancel</button>
                    </> : <>
                      <span className="flex-1 text-sm font-medium text-wine">{category.name}</span>
                      <span className="text-xs text-wine/55">{category.design_count} designs · order {category.sort_order}</span>
                      <button type="button" onClick={() => startEditCategory(category)} className="text-xs text-burgundy hover:underline">Edit</button>
                      <button type="button" onClick={() => removeDesignCategory(category)} className="text-xs text-rose-700 hover:underline">Delete</button>
                    </>}
                  </div>
                ))}
                {!designCategories.some((category) => String(category.service_id) === selectedCategoryService) && <p className="py-2 text-sm text-wine/60">No filters configured for this service.</p>}
              </div>
            </section>
            <form
              onSubmit={handleCreateServiceDesign}
              className="riso-card rounded-2xl p-6 border border-gold/30 space-y-4"
            >
              <h2 className="font-serif text-2xl font-semibold text-wine">
                {editingDesignId ? 'Edit Service Design' : 'Add Service Design (Cloudinary Upload)'}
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
                {editingDesignId ? 'Save Design' : 'Upload Design to Collection'}
              </button>
              {editingDesignId && <button type="button" onClick={() => { setEditingDesignId(null); setNewDesign({ service_id: '', design_name: '', category: '', description: '', file: null }); }} className="ml-2 px-4 py-2 text-xs text-wine/70">Cancel</button>}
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
                        <button type="button" onClick={() => editDesign(d)} className="text-xs text-wine/70 hover:text-burgundy inline-flex items-center gap-1"><Pencil className="h-3.5 w-3.5" />Edit</button>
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
              <h2 className="font-serif text-2xl font-semibold text-wine">{editingGalleryId ? 'Edit Lookbook Item' : 'Upload Lookbook Item'}</h2>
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
                {editingGalleryId ? 'Save Gallery Item' : 'Upload to Gallery'}
              </button>
              {editingGalleryId && <button type="button" onClick={() => { setEditingGalleryId(null); setNewGallery({ title: '', category: 'Bridal Blouse', description: '', file: null }); }} className="ml-2 px-4 py-2 text-xs text-wine/70">Cancel</button>}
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
                      onClick={() => editGallery(g)}
                      className="p-1.5 text-wine/70 hover:text-burgundy"
                      aria-label="Edit gallery item"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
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
                          {rev.is_featured && <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[11px] font-medium text-burgundy">Featured</span>}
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
                        <button type="button" onClick={() => handleReviewFeatured(rev)} className="inline-flex items-center gap-1 rounded-full border border-gold/40 px-3 py-1.5 text-xs text-burgundy hover:bg-gold/10"><Star className="h-3.5 w-3.5" />{rev.is_featured ? 'Unfeature' : 'Feature'}</button>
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
      </main>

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
