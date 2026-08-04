import React, { useState, useEffect } from 'react';
import { Search, MapPin, Star, ShieldCheck, Clock, Download, CheckCircle2, Car, Wrench, Sparkles, Navigation, XCircle, Zap, Shield, Award, ThumbsUp, Flame, ChevronRight, Wind, Droplets, Paintbrush, Hammer, Scissors, Check } from 'lucide-react';
import LiveTrackingMap from './LiveTrackingMap';
import { api, socket } from '../services/api';

export default function CustomerPortal({ onOpenBooking, customerUser }) {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [providers, setProviders] = useState([]);
  const [radiusKm, setRadiusKm] = useState(15);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBooking, setActiveBooking] = useState(null);
  const [bookingsHistory, setBookingsHistory] = useState([]);
  const [activeProviderPos, setActiveProviderPos] = useState(null);
  const [reviewModalBooking, setReviewModalBooking] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // 8 Curated Categories mapping
  const ucCategories = [
    { id: 1, name: 'AC & Appliance Repair', icon: Wind, color: 'var(--accent-primary)', bg: 'var(--bg-card)', desc: 'Servicing, repair & installation', price: 49 },
    { id: 2, name: 'Plumbing & Sanitary', icon: Wrench, color: 'var(--accent-primary)', bg: 'var(--bg-card)', desc: 'Leakage repair & tap fitting', price: 39 },
    { id: 3, name: 'Electrician & Smart Home', icon: Zap, color: 'var(--accent-primary)', bg: 'var(--bg-card)', desc: 'Wiring & light installation', price: 35 },
    { id: 4, name: 'Full House Deep Cleaning', icon: Droplets, color: 'var(--accent-primary)', bg: 'var(--bg-card)', desc: 'Full home & sofa deep cleaning', price: 79 },
    { id: 5, name: 'Home Painting & Waterproof', icon: Paintbrush, color: 'var(--accent-primary)', bg: 'var(--bg-card)', desc: 'Wall painting & damp proofing', price: 99 },
    { id: 6, name: 'Carpentry & Furniture', icon: Hammer, color: 'var(--accent-primary)', bg: 'var(--bg-card)', desc: 'Furniture assembly & repairs', price: 45 },
    { id: 7, name: 'Salon & Spa at Home', icon: Scissors, color: 'var(--accent-primary)', bg: 'var(--bg-card)', desc: 'Grooming, massage & facial', price: 59 },
    { id: 8, name: 'Car Detailing & Wash', icon: Car, color: 'var(--accent-primary)', bg: 'var(--bg-card)', desc: 'Wash, interior cleaning & polish', price: 69 }
  ];

  // Trending Service Packages
  const trendingPackages = [
    {
      id: 'pkg-1',
      title: 'AC Power Saver Servicing',
      category: 'AC & Appliance Repair',
      rating: 4.86,
      reviewsCount: '24k',
      duration: '45 mins',
      price: 49,
      originalPrice: 65,
      features: ['Deep jet cleaning of indoor coils', 'Includes $0 diagnostic fee', '30-day warranty included']
    },
    {
      id: 'pkg-2',
      title: 'Tap & Flush Tank Leak Repair',
      category: 'Plumbing & Sanitary',
      rating: 4.91,
      reviewsCount: '18k',
      duration: '30 mins',
      price: 39,
      originalPrice: 50,
      features: ['High-precision leak detection', 'Genuine spare parts fitting', 'Post-repair cleanup']
    },
    {
      id: 'pkg-3',
      title: 'Full Apartment Deep Cleaning',
      category: 'Full House Deep Cleaning',
      rating: 4.88,
      reviewsCount: '32k',
      duration: '3 hrs',
      price: 99,
      originalPrice: 130,
      features: ['Machine sanitization for floors', 'Kitchen grease removal', 'Eco-friendly non-toxic agents']
    }
  ];

  useEffect(() => {
    loadCategories();
    loadNearbyProviders();
    loadCustomerBookings();
  }, [radiusKm, selectedCategory]);

  const loadCategories = async () => {
    try {
      const cats = await api.getCategories();
      if (cats && cats.length > 0) setCategories(cats);
      else setCategories(ucCategories);
    } catch (err) {
      setCategories(ucCategories);
    }
  };

  const loadNearbyProviders = async () => {
    try {
      const data = await api.getNearbyProviders({
        lat: 40.7128,
        lng: -74.0060,
        radius_km: radiusKm,
        category_id: selectedCategory ? selectedCategory.id : ''
      });
      setProviders(data.providers || []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadCustomerBookings = async () => {
    try {
      const customerId = customerUser ? customerUser.id : 'usr-cust-1';
      const history = await api.getBookings({ customer_id: customerId });
      setBookingsHistory(history);

      const active = history.find(b => ['REQUESTED', 'ACCEPTED', 'EN_ROUTE', 'IN_PROGRESS'].includes(b.status));
      if (active) {
        setActiveBooking(active);
        socket.emit('join_booking_room', { bookingId: active.id });
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    socket.on('provider_location_broadcast', (data) => {
      if (activeBooking && data.bookingId === activeBooking.id) {
        setActiveProviderPos({ lat: data.lat, lng: data.lng, etaMinutes: data.etaMinutes });
      }
    });

    socket.on('job_status_change', (data) => {
      if (activeBooking && data.bookingId === activeBooking.id) {
        setActiveBooking(prev => ({ ...prev, status: data.status }));
        loadCustomerBookings();
      }
    });

    return () => {
      socket.off('provider_location_broadcast');
      socket.off('job_status_change');
    };
  }, [activeBooking]);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking? Refund policy applies based on status.')) return;
    try {
      const res = await api.cancelBooking(bookingId, 'Customer cancelled via app', customerUser?.id);
      alert(res.message);
      setActiveBooking(null);
      loadCustomerBookings();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewModalBooking) return;
    try {
      await api.submitReview({
        booking_id: reviewModalBooking.id,
        customer_id: customerUser?.id || 'usr-cust-1',
        provider_id: reviewModalBooking.provider_id || 'usr-prov-1',
        rating: reviewRating,
        comment: reviewComment
      });
      alert('Thank you for rating your service provider!');
      setReviewModalBooking(null);
      loadCustomerBookings();
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredProviders = providers.filter(p =>
    !searchQuery || p.full_name.toLowerCase().includes(searchQuery.toLowerCase()) || (p.bio && p.bio.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', paddingBottom: '80px' }}>
      
      {/* HERO BANNER */}
      <div style={{
        background: 'linear-gradient(180deg, #111827 0%, #1E1B4B 100%)',
        color: 'white',
        padding: '52px 24px 44px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
          
          <div style={{ maxWidth: '780px', marginBottom: '32px' }}>
            <h1 className="animate-in" style={{ fontSize: '38px', fontWeight: '700', letterSpacing: '-0.02em', lineHeight: '1.2', marginBottom: '12px' }}>
              Home services, simplified.
            </h1>
            
            <p style={{ fontSize: '16px', color: '#94A3B8', fontWeight: '400', lineHeight: '1.6' }}>
              Background verified experts • Fixed upfront pricing
            </p>
          </div>

          {/* Hero Search & Location Bar */}
          <div style={{
            background: 'var(--bg-card)',
            borderRadius: 'var(--radius-pill)',
            padding: '8px 12px 8px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            boxShadow: 'var(--shadow-md)',
            maxWidth: '780px'
          }}>
            <Search size={22} color="var(--text-secondary)" />
            <input
              type="text"
              placeholder="Search for 'AC Repair', 'Plumber', 'Electrician', 'House Cleaning'..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                width: '100%',
                fontSize: '15px',
                color: 'var(--text-primary)',
                fontWeight: '400',
                background: 'transparent'
              }}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '13px', fontWeight: '500', paddingLeft: '16px', borderLeft: '1px solid var(--border-color)', whiteSpace: 'nowrap' }}>
              <MapPin size={18} color="var(--text-secondary)" />
              <span>Manhattan, NY</span>
            </div>
          </div>

          {/* Social Proof Counter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginTop: '28px', fontSize: '13px', color: '#CBD5E1', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: '#F59E0B', fontWeight: '600', fontSize: '14px' }}>★ 4.8 rating</span>
            </div>
            <span>•</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>50k+ customers</span>
            </div>
            <span>•</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>Money-back guarantee</span>
            </div>
          </div>

        </div>
      </div>

      <div style={{ maxWidth: '1240px', margin: '36px auto 0', padding: '0 24px' }}>

        {/* Active Job Tracking Banner (If job in progress) */}
        {activeBooking && (
          <div style={{ padding: '24px', marginBottom: '36px', border: '1px solid var(--border-color)', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
              <div>
                <span style={{ background: 'var(--accent-primary)', color: 'white', padding: '4px 8px', borderRadius: 'var(--radius-sm)', fontSize: '12px', fontWeight: '600' }}>LIVE TRACKING</span>
                <h2 style={{ fontSize: '20px', fontWeight: '600', marginTop: '6px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Car color="var(--accent-primary)" size={22} /> Booking #{activeBooking.id}
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  {activeBooking.address_line || 'Service Location'}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', padding: '8px 16px', borderRadius: 'var(--radius-pill)', fontWeight: '600', fontSize: '14px', border: '1px solid var(--border-color)' }}>
                  Status: {activeBooking.status}
                </div>
                <button onClick={() => handleCancelBooking(activeBooking.id)} style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px', background: 'var(--bg-card)', border: '1px solid var(--color-danger)', color: 'var(--color-danger)', borderRadius: 'var(--radius-pill)', cursor: 'pointer' }}>
                  <XCircle size={15} /> Cancel Booking
                </button>
              </div>
            </div>

            {/* Stepper Pipeline */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
              {['ACCEPTED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED'].map((st, idx) => {
                const order = ['REQUESTED', 'ACCEPTED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'PAID'];
                const isPastOrCurrent = order.indexOf(activeBooking.status) >= order.indexOf(st);
                return (
                  <div key={st} style={{
                    background: isPastOrCurrent ? 'var(--bg-primary)' : 'var(--bg-card)',
                    border: `1px solid ${isPastOrCurrent ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '11px', color: isPastOrCurrent ? 'var(--accent-primary)' : 'var(--text-muted)', fontWeight: '600' }}>
                      STEP {idx + 1}
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: '500', color: isPastOrCurrent ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                      {st}
                    </div>
                  </div>
                );
              })}
            </div>

            <LiveTrackingMap
              customerPos={{ lat: activeBooking.service_location?.lat || 40.7150, lng: activeBooking.service_location?.lng || -74.0020 }}
              providers={providers}
              activeProvider={activeProviderPos ? { ...providers[0], lat: activeProviderPos.lat, lng: activeProviderPos.lng } : (providers[0] || null)}
              activeBooking={activeBooking}
              height="320px"
            />
          </div>
        )}

        {/* CATEGORY GRID */}
        <div style={{ marginBottom: '44px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h2 className="animate-in" style={{ fontSize: '24px', fontWeight: '600', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>What service do you need?</h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '400' }}>Select a category to view instant fixed pricing & verified experts</p>
            </div>
            {selectedCategory && (
              <button onClick={() => setSelectedCategory(null)} style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontWeight: '500', fontSize: '14px', cursor: 'pointer' }}>
                Show all categories
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '18px' }}>
            {ucCategories.map((cat, index) => {
              const IconComp = cat.icon;
              const isSelected = selectedCategory?.id === cat.id;
              const staggerClass = index < 8 ? `stagger-${index + 1}` : '';

              return (
                <div
                  key={cat.id}
                  onClick={() => setSelectedCategory(isSelected ? null : cat)}
                  className={`animate-in ${staggerClass} ${isSelected ? 'active' : ''}`}
                  style={{
                    background: 'var(--bg-card)',
                    border: `1px solid ${isSelected ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                    borderRadius: 'var(--radius-lg)',
                    padding: '20px',
                    cursor: 'pointer',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <div style={{
                    background: 'var(--bg-primary)',
                    width: '48px',
                    height: '48px',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '16px'
                  }}>
                    <IconComp color="var(--accent-primary)" size={24} />
                  </div>
                  
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px' }}>{cat.name}</h3>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.4', height: '36px', overflow: 'hidden', marginBottom: '14px' }}>
                    {cat.desc}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', paddingTop: '12px', borderTop: '1px solid var(--border-color)' }}>
                    <span style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: '600' }}>From ${cat.price}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); setSelectedCategory(cat); onOpenBooking(cat); }}
                      style={{ padding: '6px 12px', fontSize: '13px', background: 'var(--accent-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', fontWeight: '500', cursor: 'pointer' }}
                    >
                      Book
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* TRENDING SERVICE PACKAGES SECTION */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <h2 className="animate-in" style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Trending packages</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
            {trendingPackages.map((pkg, index) => {
              const staggerClass = index < 8 ? `stagger-${index + 1}` : '';
              return (
                <div key={pkg.id} className={`animate-in ${staggerClass}`} style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '24px',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <span style={{ fontSize: '12px', background: 'var(--bg-primary)', color: 'var(--text-secondary)', padding: '4px 8px', borderRadius: 'var(--radius-sm)', fontWeight: '500' }}>
                        {pkg.category}
                      </span>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={14} /> {pkg.duration}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '8px' }}>{pkg.title}</h3>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                      <span style={{ color: 'var(--text-primary)', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Star size={14} fill="var(--color-warning)" color="var(--color-warning)" /> {pkg.rating} ({pkg.reviewsCount})
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
                      {pkg.features.map((feat, idx) => (
                        <div key={idx} style={{ fontSize: '14px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Check size={16} color="var(--color-success)" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                    <div>
                      <span style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-primary)' }}>${pkg.price}</span>
                      <span style={{ fontSize: '14px', color: 'var(--text-muted)', textDecoration: 'line-through', marginLeft: '8px' }}>${pkg.originalPrice}</span>
                    </div>

                    <button
                      onClick={() => onOpenBooking(ucCategories[0], null)}
                      style={{ padding: '8px 16px', fontSize: '14px', background: 'var(--accent-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', fontWeight: '500', cursor: 'pointer' }}
                    >
                      Book
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* WHY CHOOSE SECTION */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-xl)', padding: '36px 32px', marginBottom: '48px', boxShadow: 'var(--shadow-sm)' }}>
          <h2 className="animate-in" style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-primary)', textAlign: 'center', marginBottom: '32px', letterSpacing: '-0.02em' }}>
            Why choose us?
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '32px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ background: 'var(--bg-primary)', width: '48px', height: '48px', borderRadius: 'var(--radius-pill)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Shield color="var(--text-primary)" size={24} />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '8px' }}>Service guarantee</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Free re-work or money back if you are not satisfied with the job.
              </p>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ background: 'var(--bg-primary)', width: '48px', height: '48px', borderRadius: 'var(--radius-pill)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Award color="var(--text-primary)" size={24} />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '8px' }}>Verified technicians</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Background-checked professionals with standardized rate cards.
              </p>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ background: 'var(--bg-primary)', width: '48px', height: '48px', borderRadius: 'var(--radius-pill)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Zap color="var(--text-primary)" size={24} />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '8px' }}>Transparent rates</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Fixed itemized quotes before work begins. No hidden charges.
              </p>
            </div>
          </div>
        </div>

        {/* Map & Provider List */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', flexWrap: 'wrap' }}>
          
          {/* Left: Nearby providers */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 className="animate-in" style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                Nearby providers ({filteredProviders.length})
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                <span>Radius:</span>
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  style={{ width: '80px', accentColor: 'var(--accent-primary)' }}
                />
                <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{radiusKm} km</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '540px', overflowY: 'auto', paddingRight: '8px' }}>
              {filteredProviders.map((p) => (
                <div key={p.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', boxShadow: 'var(--shadow-sm)' }}>
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ position: 'relative' }}>
                      <img
                        src={p.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.full_name}`}
                        alt={p.full_name}
                        style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-pill)', objectFit: 'cover' }}
                      />
                      <span style={{ position: 'absolute', bottom: '0', right: '0', width: '12px', height: '12px', backgroundColor: 'var(--color-success)', borderRadius: 'var(--radius-pill)', border: '2px solid var(--bg-card)' }} />
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontWeight: '600', fontSize: '16px', color: 'var(--text-primary)' }}>{p.full_name}</span>
                        <span style={{ fontSize: '11px', background: 'var(--bg-primary)', color: 'var(--text-secondary)', padding: '2px 8px', borderRadius: 'var(--radius-sm)', fontWeight: '500' }}>
                          {p.subscription_tier || 'Verified'}
                        </span>
                      </div>

                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 8px 0' }}>{p.bio}</p>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
                        <span style={{ color: 'var(--text-primary)', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Star size={14} fill="var(--color-warning)" color="var(--color-warning)" /> {p.avg_rating || 4.9}
                        </span>
                        <span>•</span>
                        <span>{p.total_jobs_completed || 142}+ jobs</span>
                        <span>•</span>
                        <span>{p.distance_km || '1.2'} km away</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onOpenBooking(ucCategories[0], p)}
                    style={{ padding: '8px 16px', fontSize: '14px', background: 'var(--bg-primary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontWeight: '500', cursor: 'pointer' }}
                  >
                    Book
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Service area map */}
          <div>
            <h3 className="animate-in" style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              Service area map
            </h3>
            <div style={{ padding: '8px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)' }}>
              <LiveTrackingMap
                customerPos={{ lat: 40.7150, lng: -74.0020 }}
                providers={providers}
                radiusKm={radiusKm}
                height="500px"
              />
            </div>
          </div>

        </div>

        {/* Booking History & Tax Invoice Downloads */}
        <div style={{ marginTop: '64px' }}>
          <h3 className="animate-in" style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            Past bookings
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {bookingsHistory.map((bk) => (
              <div key={bk.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', boxShadow: 'var(--shadow-sm)' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                    <span style={{ fontWeight: '600', fontSize: '16px', color: 'var(--text-primary)' }}>Booking #{bk.id}</span>
                    <span style={{
                      fontSize: '12px',
                      fontWeight: '500',
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: bk.status === 'COMPLETED' || bk.status === 'PAID' ? 'var(--color-success)' : 'var(--bg-primary)',
                      color: bk.status === 'COMPLETED' || bk.status === 'PAID' ? 'white' : 'var(--text-primary)',
                      border: bk.status === 'COMPLETED' || bk.status === 'PAID' ? 'none' : '1px solid var(--border-color)'
                    }}>
                      {bk.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                    {bk.address_line || 'Service Address'} • Amount Paid: <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>${bk.final_price || bk.base_price}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <a
                    href={api.getInvoiceUrl(bk.id)}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'flex', alignItems: 'center', gap: '6px', textDecoration: 'none', fontSize: '14px', padding: '8px 16px', background: 'var(--bg-primary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontWeight: '500' }}
                  >
                    <Download size={16} /> Invoice
                  </a>

                  {(bk.status === 'COMPLETED' || bk.status === 'PAID') && !bk.review && (
                    <button onClick={() => setReviewModalBooking(bk)} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', padding: '8px 16px', background: 'var(--accent-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', fontWeight: '500', cursor: 'pointer' }}>
                      <Star size={16} /> Review
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Review Modal */}
        {reviewModalBooking && (
          <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(17, 24, 39, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
            <div className="modal-content" style={{ padding: '32px', width: '100%', maxWidth: '480px', background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-xl)' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '24px', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Rate your experience</h3>
              <form onSubmit={handleSubmitReview}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)', marginBottom: '8px' }}>Rating (1 to 5 stars)</label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    style={{ width: '100%', padding: '12px', background: 'var(--bg-input)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontSize: '14px', outline: 'none' }}
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (5/5) Excellent</option>
                    <option value={4}>⭐⭐⭐⭐ (4/5) Great</option>
                    <option value={3}>⭐⭐⭐ (3/5) Average</option>
                    <option value={2}>⭐⭐ (2/5) Poor</option>
                    <option value={1}>⭐ (1/5) Terrible</option>
                  </select>
                </div>

                <div style={{ marginBottom: '32px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)', marginBottom: '8px' }}>Your review</label>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={4}
                    placeholder="Share feedback on the service quality..."
                    style={{ width: '100%', padding: '12px', background: 'var(--bg-input)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontSize: '14px', outline: 'none', resize: 'vertical' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setReviewModalBooking(null)} style={{ padding: '10px 20px', background: 'var(--bg-primary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontSize: '14px', fontWeight: '500', cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" style={{ padding: '10px 20px', background: 'var(--accent-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', fontSize: '14px', fontWeight: '500', cursor: 'pointer' }}>Submit</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
