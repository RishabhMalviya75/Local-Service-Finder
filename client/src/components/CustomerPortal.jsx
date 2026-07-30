import React, { useState, useEffect } from 'react';
import { Search, MapPin, Star, ShieldCheck, Clock, Download, CheckCircle, Car, Wrench, Sparkles, Navigation, XCircle, Heart, Stethoscope, Eye, Activity, Home, Zap, Flame, UserCheck } from 'lucide-react';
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

  // Icon & Pastel theme mapper for reference UI kit matching
  const categoryThemes = [
    { bg: '#E6F7F2', border: '#A7F3D0', color: '#00CC96', icon: Stethoscope },
    { bg: '#EFF6FF', border: '#BFDBFE', color: '#3B82F6', icon: Wrench },
    { bg: '#FEF3C7', border: '#FDE68A', color: '#D97706', icon: Zap },
    { bg: '#FCE7F3', border: '#FBCFE8', color: '#DB2777', icon: Heart },
    { bg: '#F3E8FF', border: '#E9D5FF', color: '#9333EA', icon: Home },
    { bg: '#CCFBF1', border: '#99F6E4', color: '#0D9488', icon: Activity },
  ];

  useEffect(() => {
    loadCategories();
    loadNearbyProviders();
    loadCustomerBookings();
  }, [radiusKm, selectedCategory]);

  const loadCategories = async () => {
    try {
      const cats = await api.getCategories();
      setCategories(cats);
    } catch (err) {
      console.error(err);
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
    <div style={{ background: '#F4F9F7', minHeight: '100vh', paddingBottom: '60px' }}>
      
      {/* Top Banner / Hero Header matching UI Kit Reference */}
      <div style={{
        background: 'linear-gradient(180deg, #E6F7F2 0%, #F4F9F7 100%)',
        padding: '32px 24px 24px',
        borderBottom: '1px solid #E2E8F0'
      }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
            <div>
              <span className="badge-verified" style={{ marginBottom: '6px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Sparkles size={12} /> ON-DEMAND SERVICE DIRECTORY
              </span>
              <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#111827', letterSpacing: '-0.5px' }}>
                Find Your Service Provider
              </h1>
              <p style={{ fontSize: '14px', color: '#4B5563', marginTop: '2px' }}>
                Verified local experts near you • Instant booking & real-time GPS tracking
              </p>
            </div>

            {/* Quick Live Provider Avatars Header Stack */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: '#FFFFFF', padding: '8px 16px', borderRadius: '9999px', boxShadow: '0 4px 16px rgba(0,204,150,0.08)' }}>
              <div style={{ display: 'flex', marginLeft: '6px' }}>
                {providers.slice(0, 3).map((p, idx) => (
                  <img
                    key={p.id || idx}
                    src={p.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.full_name}`}
                    alt="Provider"
                    style={{ width: '32px', height: '32px', borderRadius: '50%', border: '2px solid white', marginLeft: idx > 0 ? '-10px' : 0 }}
                  />
                ))}
              </div>
              <div>
                <div style={{ fontSize: '12px', fontWeight: '800', color: '#111827' }}>12+ Verified Live</div>
                <div style={{ fontSize: '10px', color: '#00CC96', fontWeight: '700' }}>● Ready to Dispatch</div>
              </div>
            </div>
          </div>

          {/* Search Bar Input Pill */}
          <div style={{
            background: '#FFFFFF',
            borderRadius: '9999px',
            padding: '8px 12px 8px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: '0 8px 24px rgba(0, 204, 150, 0.1)',
            border: '1px solid rgba(0, 204, 150, 0.2)',
            maxWidth: '720px'
          }}>
            <Search size={20} color="#00CC96" />
            <input
              type="text"
              placeholder="Search provider name, category or service..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                width: '100%',
                fontSize: '14px',
                color: '#111827',
                background: 'transparent'
              }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6B7280', fontSize: '12px', paddingLeft: '12px', borderLeft: '1px solid #E5E7EB' }}>
              <MapPin size={16} color="#00CC96" />
              <span>New York, NY</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1240px', margin: '24px auto 0', padding: '0 24px' }}>

        {/* Active Job Tracking Banner (If job in progress) */}
        {activeBooking && (
          <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px', border: '2px solid #00CC96', background: '#FFFFFF' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
              <div>
                <span className="badge-pro" style={{ background: '#00CC96' }}>⚡ LIVE DISPATCH TRACKING</span>
                <h2 style={{ fontSize: '20px', fontWeight: '800', marginTop: '6px', color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Car color="#00CC96" size={22} /> Booking #{activeBooking.id}
                </h2>
                <p style={{ fontSize: '13px', color: '#4B5563' }}>
                  {activeBooking.address_line || 'Service Location'}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ background: 'rgba(0, 204, 150, 0.12)', color: '#059669', padding: '8px 16px', borderRadius: '9999px', fontWeight: '700', fontSize: '14px', border: '1px solid rgba(0, 204, 150, 0.3)' }}>
                  Status: {activeBooking.status}
                </div>
                <button onClick={() => handleCancelBooking(activeBooking.id)} className="btn-rose" style={{ padding: '8px 16px', fontSize: '13px' }}>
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
                    background: isPastOrCurrent ? 'rgba(0, 204, 150, 0.12)' : '#F9FAFB',
                    border: `1.5px solid ${isPastOrCurrent ? '#00CC96' : '#E5E7EB'}`,
                    padding: '10px 14px',
                    borderRadius: '12px',
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '11px', color: isPastOrCurrent ? '#059669' : '#9CA3AF', fontWeight: '700' }}>
                      STEP {idx + 1}
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: isPastOrCurrent ? '#111827' : '#6B7280' }}>
                      {st}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Leaflet Map Container */}
            <LiveTrackingMap
              customerPos={{ lat: activeBooking.service_location?.lat || 40.7150, lng: activeBooking.service_location?.lng || -74.0020 }}
              providers={providers}
              activeProvider={activeProviderPos ? { ...providers[0], lat: activeProviderPos.lat, lng: activeProviderPos.lng } : (providers[0] || null)}
              activeBooking={activeBooking}
              height="320px"
            />
          </div>
        )}

        {/* Category Quick Action Grid Matching Reference UI Kit */}
        <div style={{ marginBottom: '36px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#111827' }}>Service Categories</h2>
              <p style={{ fontSize: '13px', color: '#6B7280' }}>Select a category to view available top-rated professionals</p>
            </div>
            {selectedCategory && (
              <button onClick={() => setSelectedCategory(null)} style={{ background: 'none', border: 'none', color: '#00CC96', fontWeight: '700', fontSize: '13px', cursor: 'pointer' }}>
                Show All Categories
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
            {categories.map((cat, index) => {
              const theme = categoryThemes[index % categoryThemes.length];
              const IconComp = theme.icon;
              const isSelected = selectedCategory?.id === cat.id;

              return (
                <div
                  key={cat.id}
                  onClick={() => setSelectedCategory(isSelected ? null : cat)}
                  className={`category-tile ${isSelected ? 'active' : ''}`}
                  style={{
                    background: isSelected ? '#E6F7F2' : theme.bg,
                    borderColor: isSelected ? '#00CC96' : theme.border,
                  }}
                >
                  <div style={{
                    background: '#FFFFFF',
                    width: '46px',
                    height: '46px',
                    borderRadius: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '14px',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
                  }}>
                    <IconComp color={theme.color} size={22} />
                  </div>
                  <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#111827' }}>{cat.name}</h3>
                  <p style={{ fontSize: '12px', color: '#6B7280', marginTop: '4px', height: '36px', overflow: 'hidden' }}>
                    {cat.description}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginTop: '16px', paddingTop: '12px', borderTop: `1px solid ${theme.border}` }}>
                    <span style={{ fontSize: '13px', color: '#059669', fontWeight: '800' }}>From ${cat.base_price}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); setSelectedCategory(cat); onOpenBooking(cat); }}
                      className="btn-primary"
                      style={{ padding: '6px 14px', fontSize: '12px' }}
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Map & Nearby Provider List */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', flexWrap: 'wrap' }}>
          
          {/* Left: Popular / Nearby Provider Cards List */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#111827' }}>
                Popular Verified Providers ({filteredProviders.length})
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#4B5563' }}>
                <span>Radius:</span>
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  style={{ width: '70px', accentColor: '#00CC96' }}
                />
                <span style={{ fontWeight: '800', color: '#00CC96' }}>{radiusKm} km</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '540px', overflowY: 'auto', paddingRight: '4px' }}>
              {filteredProviders.map((p) => (
                <div key={p.id} className="glass-card" style={{ padding: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                    <div style={{ position: 'relative' }}>
                      <img
                        src={p.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.full_name}`}
                        alt={p.full_name}
                        style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #00CC96' }}
                      />
                      <span style={{ position: 'absolute', bottom: '2px', right: '2px', width: '12px', height: '12px', backgroundColor: '#00CC96', borderRadius: '50%', border: '2px solid white' }} />
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: '800', fontSize: '16px', color: '#111827' }}>{p.full_name}</span>
                        <span className={p.subscription_tier === 'pro' ? 'badge-pro' : 'badge-verified'}>
                          {p.subscription_tier || 'Verified'}
                        </span>
                      </div>

                      <p style={{ fontSize: '12px', color: '#4B5563', margin: '3px 0' }}>{p.bio}</p>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: '#6B7280' }}>
                        <span style={{ color: '#D97706', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '3px', background: '#FEF3C7', padding: '2px 8px', borderRadius: '9999px' }}>
                          <Star size={12} fill="#D97706" color="#D97706" /> {p.avg_rating || 4.9}
                        </span>
                        <span>•</span>
                        <span>{p.total_jobs_completed || 120}+ Jobs</span>
                        <span>•</span>
                        <span style={{ color: '#059669', fontWeight: '700' }}>{p.distance_km || '1.2'} km away</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onOpenBooking(categories[0] || { id: 1, name: 'Service', base_price: 49 }, p)}
                    className="btn-emerald"
                    style={{ padding: '8px 18px', fontSize: '13px' }}
                  >
                    Book Now
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Live Interactive Map preview */}
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '16px', color: '#111827' }}>
              Geospatial Provider Coverage
            </h3>
            <div className="glass-panel" style={{ padding: '8px' }}>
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
        <div style={{ marginTop: '48px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '16px', color: '#111827' }}>
            Your Booking Appointments & Receipts
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {bookingsHistory.map((bk) => (
              <div key={bk.id} className="glass-card" style={{ padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontWeight: '800', fontSize: '15px', color: '#111827' }}>Booking #{bk.id}</span>
                    <span style={{
                      fontSize: '11px',
                      fontWeight: '800',
                      padding: '3px 10px',
                      borderRadius: '9999px',
                      background: bk.status === 'COMPLETED' || bk.status === 'PAID' ? '#E6F7F2' : '#EFF6FF',
                      color: bk.status === 'COMPLETED' || bk.status === 'PAID' ? '#059669' : '#2563EB'
                    }}>
                      {bk.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#6B7280', marginTop: '4px' }}>
                    {bk.address_line || 'Service Address'} • Amount Total: <strong style={{ color: '#111827' }}>${bk.final_price || bk.base_price}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <a
                    href={api.getInvoiceUrl(bk.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary"
                    style={{ textDecoration: 'none', fontSize: '12px', padding: '8px 14px' }}
                  >
                    <Download size={14} /> Tax Invoice PDF
                  </a>

                  {(bk.status === 'COMPLETED' || bk.status === 'PAID') && !bk.review && (
                    <button onClick={() => setReviewModalBooking(bk)} className="btn-emerald" style={{ fontSize: '12px', padding: '8px 14px' }}>
                      <Star size={14} /> Leave Review
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Review Modal */}
        {reviewModalBooking && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(17, 24, 39, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
            <div className="glass-panel" style={{ padding: '28px', width: '100%', maxWidth: '460px', background: '#FFFFFF' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '14px', color: '#111827' }}>Rate Your Provider Experience</h3>
              <form onSubmit={handleSubmitReview}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '800', color: '#4B5563' }}>RATING (1 TO 5 STARS)</label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    style={{ width: '100%', padding: '10px', background: '#F9FAFB', color: '#111827', border: '1px solid #E5E7EB', borderRadius: '10px', marginTop: '6px', fontSize: '14px' }}
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (5/5) Excellent</option>
                    <option value={4}>⭐⭐⭐⭐ (4/5) Great</option>
                    <option value={3}>⭐⭐⭐ (3/5) Average</option>
                    <option value={2}>⭐⭐ (2/5) Poor</option>
                    <option value={1}>⭐ (1/5) Terrible</option>
                  </select>
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '800', color: '#4B5563' }}>YOUR REVIEW COMMENT</label>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={3}
                    placeholder="Share feedback about the provider's service quality..."
                    style={{ width: '100%', padding: '10px', background: '#F9FAFB', color: '#111827', border: '1px solid #E5E7EB', borderRadius: '10px', marginTop: '6px', fontSize: '14px' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setReviewModalBooking(null)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-emerald">Submit Rating</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
