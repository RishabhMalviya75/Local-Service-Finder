import React, { useState, useEffect } from 'react';
import { Search, MapPin, Star, ShieldCheck, Clock, Download, CheckCircle, Car, Wrench, Sparkles, Navigation, XCircle } from 'lucide-react';
import LiveTrackingMap from './LiveTrackingMap';
import { api, socket } from '../services/api';

export default function CustomerPortal({ onOpenBooking, customerUser }) {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [providers, setProviders] = useState([]);
  const [radiusKm, setRadiusKm] = useState(15);
  const [activeBooking, setActiveBooking] = useState(null);
  const [bookingsHistory, setBookingsHistory] = useState([]);
  const [activeProviderPos, setActiveProviderPos] = useState(null);
  const [reviewModalBooking, setReviewModalBooking] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Fetch categories and initial providers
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
        // Connect to real-time socket room for this booking
        socket.emit('join_booking_room', { bookingId: active.id });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Listen to Socket.io events for live job tracking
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

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 24px 60px' }}>
      {/* Active Job Tracking Banner (If job in progress) */}
      {activeBooking && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px', border: '1px solid rgba(245, 158, 11, 0.4)', background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
            <div>
              <span className="badge-pro" style={{ background: '#f59e0b' }}>⚡ LIVE JOB TRACKING</span>
              <h2 style={{ fontSize: '20px', fontWeight: '800', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Car color="#f59e0b" size={22} /> Booking #{activeBooking.id}
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                {activeBooking.address_line || 'Service Location'}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', padding: '8px 16px', borderRadius: '12px', fontWeight: '700', fontSize: '14px', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                Status: {activeBooking.status}
              </div>
              <button onClick={() => handleCancelBooking(activeBooking.id)} className="btn-rose" style={{ padding: '8px 14px', fontSize: '13px' }}>
                <XCircle size={15} /> Cancel Job
              </button>
            </div>
          </div>

          {/* Status Stepper Pipeline */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
            {['ACCEPTED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED'].map((st, idx) => {
              const order = ['REQUESTED', 'ACCEPTED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'PAID'];
              const isPastOrCurrent = order.indexOf(activeBooking.status) >= order.indexOf(st);
              return (
                <div key={st} style={{
                  background: isPastOrCurrent ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${isPastOrCurrent ? '#3b82f6' : 'var(--border-color)'}`,
                  padding: '10px 14px',
                  borderRadius: '10px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '11px', color: isPastOrCurrent ? '#3b82f6' : 'var(--text-muted)', fontWeight: '700' }}>
                    STEP {idx + 1}
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: '700', color: isPastOrCurrent ? 'white' : 'var(--text-secondary)' }}>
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

      {/* Main Service Discovery Grid */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '6px' }}>What service do you need today?</h2>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
          Browse verified local professionals near you with instant booking & live GPS tracking.
        </p>

        {/* Category Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px', marginTop: '20px' }}>
          {categories.map((cat) => {
            const isSelected = selectedCategory?.id === cat.id;
            return (
              <div
                key={cat.id}
                onClick={() => setSelectedCategory(isSelected ? null : cat)}
                className="glass-card"
                style={{
                  padding: '20px',
                  cursor: 'pointer',
                  borderColor: isSelected ? '#3b82f6' : 'var(--border-color)',
                  background: isSelected ? 'rgba(59, 130, 246, 0.15)' : undefined
                }}
              >
                <div style={{ background: 'var(--accent-gradient)', width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                  <Wrench color="white" size={20} />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: '700' }}>{cat.name}</h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', height: '36px', overflow: 'hidden' }}>
                  {cat.description}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', paddingTop: '12px', borderTop: '1px dashed var(--border-color)' }}>
                  <span style={{ fontSize: '13px', color: '#10b981', fontWeight: '700' }}>From ${cat.base_price}</span>
                  <button onClick={(e) => { e.stopPropagation(); setSelectedCategory(cat); onOpenBooking(cat); }} className="btn-primary" style={{ padding: '6px 12px', fontSize: '12px' }}>
                    Book Now
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Map & Provider Search Split Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', flexWrap: 'wrap' }}>
        {/* Left: Nearby Provider List */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800' }}>
              Nearby Verified Professionals ({providers.length})
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>
              Radius:
              <input
                type="range"
                min="1"
                max="30"
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                style={{ width: '80px' }}
              />
              <span style={{ fontWeight: '700', color: '#3b82f6' }}>{radiusKm} km</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '500px', overflowY: 'auto' }}>
            {providers.map((p) => (
              <div key={p.id} className="glass-card" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  <img src={p.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.full_name}`} alt={p.full_name} style={{ width: '52px', height: '52px', borderRadius: '50%', border: '2px solid #3b82f6' }} />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: '800', fontSize: '16px' }}>{p.full_name}</span>
                      <span className={p.subscription_tier === 'pro' ? 'badge-pro' : 'badge-verified'}>
                        {p.subscription_tier}
                      </span>
                      <span className="badge-online">ONLINE</span>
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '3px 0' }}>{p.bio}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '12px', color: 'var(--text-muted)' }}>
                      <span style={{ color: '#f59e0b', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Star size={13} fill="#f59e0b" /> {p.avg_rating} ({p.total_jobs_completed} jobs)
                      </span>
                      <span>•</span>
                      <span>{p.distance_km || '1.2'} km away</span>
                      <span>•</span>
                      <span style={{ color: '#3b82f6', fontWeight: '700' }}>Rank Score: {p.rank_score || '0.88'}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onOpenBooking(categories[0] || { id: 1, name: 'Service', base_price: 49 }, p)}
                  className="btn-emerald"
                  style={{ padding: '8px 14px', fontSize: '13px' }}
                >
                  Book Provider
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Live Interactive Map preview */}
        <div>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px' }}>Hyperlocal Geospatial View</h3>
          <LiveTrackingMap
            customerPos={{ lat: 40.7150, lng: -74.0020 }}
            providers={providers}
            radiusKm={radiusKm}
            height="500px"
          />
        </div>
      </div>

      {/* Booking History & Tax Invoice Downloads */}
      <div style={{ marginTop: '48px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '16px' }}>Your Booking History & Tax Invoices</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {bookingsHistory.map((bk) => (
            <div key={bk.id} className="glass-card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontWeight: '800', fontSize: '15px' }}>Booking #{bk.id}</span>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    padding: '3px 8px',
                    borderRadius: '12px',
                    background: bk.status === 'COMPLETED' || bk.status === 'PAID' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                    color: bk.status === 'COMPLETED' || bk.status === 'PAID' ? '#10b981' : '#3b82f6'
                  }}>
                    {bk.status}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  {bk.address_line || 'Service Location'} • Total: ${bk.final_price || bk.base_price}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <a
                  href={api.getInvoiceUrl(bk.id)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary"
                  style={{ textDecoration: 'none', fontSize: '12px', padding: '6px 12px' }}
                >
                  <Download size={14} /> Download Tax Invoice (PDF)
                </a>

                {(bk.status === 'COMPLETED' || bk.status === 'PAID') && !bk.review && (
                  <button onClick={() => setReviewModalBooking(bk)} className="btn-primary" style={{ fontSize: '12px', padding: '6px 12px' }}>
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
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
          <div className="glass-panel" style={{ padding: '24px', width: '100%', maxWidth: '440px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '12px' }}>Rate Your Provider</h3>
            <form onSubmit={handleSubmitReview}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)' }}>RATING (1 TO 5 STARS)</label>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  style={{ width: '100%', padding: '10px', background: 'rgba(15, 23, 42, 0.6)', color: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', marginTop: '6px' }}
                >
                  <option value={5}>⭐⭐⭐⭐⭐ (5/5) Excellent</option>
                  <option value={4}>⭐⭐⭐⭐ (4/5) Great</option>
                  <option value={3}>⭐⭐⭐ (3/5) Average</option>
                  <option value={2}>⭐⭐ (2/5) Poor</option>
                  <option value={1}>⭐ (1/5) Terrible</option>
                </select>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)' }}>YOUR REVIEW COMMENT</label>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={3}
                  placeholder="Share details of your experience..."
                  style={{ width: '100%', padding: '10px', background: 'rgba(15, 23, 42, 0.6)', color: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', marginTop: '6px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setReviewModalBooking(null)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-emerald">Submit Review</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
