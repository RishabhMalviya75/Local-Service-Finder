import React, { useState, useEffect } from 'react';
import { Briefcase, Power, CheckCircle, Navigation, ShieldCheck, DollarSign, Calendar, Upload, Star, Clock, AlertTriangle, Car } from 'lucide-react';
import LiveTrackingMap from './LiveTrackingMap';
import { api, socket } from '../services/api';

export default function ProviderPortal({ providerUser }) {
  const providerId = providerUser?.id || 'usr-prov-1';
  const [provider, setProvider] = useState(null);
  const [isOnline, setIsOnline] = useState(true);
  const [activeJobOffer, setActiveJobOffer] = useState(null);
  const [activeJobs, setActiveJobs] = useState([]);
  const [slots, setSlots] = useState([]);
  const [newSlotStart, setNewSlotStart] = useState('');
  const [newSlotEnd, setNewSlotEnd] = useState('');
  const [docType, setDocType] = useState('license');
  const [docUrl, setDocUrl] = useState('https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=400&q=80');
  const [documents, setDocuments] = useState([]);
  const [isSimulatingGps, setIsSimulatingGps] = useState(false);
  const [simPos, setSimPos] = useState({ lat: 40.7128, lng: -74.0060 });

  useEffect(() => {
    loadProviderData();
    loadProviderJobs();

    socket.emit('join_provider_room', { providerId });

    socket.on('new_job_offer', (offer) => {
      setActiveJobOffer(offer);
    });

    return () => {
      socket.off('new_job_offer');
    };
  }, [providerId]);

  const loadProviderData = async () => {
    try {
      const data = await api.getProviderDetails(providerId);
      setProvider(data);
      setIsOnline(data.is_online);
      setSlots(data.available_slots || []);
      setDocuments(data.documents || []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadProviderJobs = async () => {
    try {
      const jobs = await api.getBookings({ provider_id: providerId });
      setActiveJobs(jobs);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleOnline = async () => {
    try {
      const res = await api.toggleOnline(providerId, !isOnline);
      setIsOnline(res.is_online);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAcceptOffer = async (bookingId) => {
    try {
      await api.acceptBooking(bookingId, providerId);
      setActiveJobOffer(null);
      loadProviderJobs();
      alert('Job offer accepted! Status updated to ACCEPTED.');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAdvanceStatus = async (bookingId, currentStatus) => {
    let nextStatus = '';
    if (currentStatus === 'ACCEPTED') nextStatus = 'EN_ROUTE';
    else if (currentStatus === 'EN_ROUTE') nextStatus = 'IN_PROGRESS';
    else if (currentStatus === 'IN_PROGRESS') nextStatus = 'COMPLETED';

    if (!nextStatus) return;

    try {
      await api.updateBookingStatus(bookingId, nextStatus, providerId);
      loadProviderJobs();
    } catch (err) {
      alert(err.message);
    }
  };

  const toggleGpsSimulation = (bookingId) => {
    if (isSimulatingGps) {
      setIsSimulatingGps(false);
      return;
    }

    setIsSimulatingGps(true);
    let step = 0;
    const targetLat = 40.7150;
    const targetLng = -74.0020;
    let currLat = 40.7128;
    let currLng = -74.0060;

    const interval = setInterval(() => {
      step++;
      currLat += (targetLat - currLat) * 0.1;
      currLng += (targetLng - currLng) * 0.1;

      setSimPos({ lat: currLat, lng: currLng });

      socket.emit('provider_location_update', {
        bookingId,
        providerId,
        lat: currLat,
        lng: currLng,
        heading: 45,
        speedKmh: 35
      });

      if (step > 25) {
        clearInterval(interval);
        setIsSimulatingGps(false);
      }
    }, 1500);
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    if (!newSlotStart || !newSlotEnd) return;
    try {
      await api.addSlot(providerId, { slot_start: newSlotStart, slot_end: newSlotEnd });
      alert('Availability slot added!');
      loadProviderData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUploadDoc = async (e) => {
    e.preventDefault();
    try {
      await api.uploadDocument(providerId, { doc_type: docType, file_url: docUrl });
      alert('Verification document uploaded! Submitted to admin for review.');
      loadProviderData();
    } catch (err) {
      alert(err.message);
    }
  };

  const currentJob = activeJobs.find(j => ['ACCEPTED', 'EN_ROUTE', 'IN_PROGRESS'].includes(j.status));

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', padding: '32px 24px 60px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        
        {/* Top Header Card */}
        <div className="glass-panel animate-in stagger-1" style={{ padding: '24px', marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <img src={provider?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${provider?.full_name || 'Mario'}`} alt="Avatar" style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-pill)', border: '1px solid var(--border-color)' }} />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0 }}>{provider?.full_name || 'Mario Rossi'}</h2>
                <span style={{ fontSize: '12px', padding: '2px 8px', borderRadius: 'var(--radius-pill)', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                  {provider?.verification_status === 'approved' ? 'Verified' : 'Unverified'}
                </span>
              </div>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px', marginBottom: 0 }}>{provider?.bio}</p>
              <div style={{ display: 'flex', gap: '16px', fontSize: '14px', color: 'var(--text-muted)', marginTop: '6px' }}>
                <span style={{ color: 'var(--color-warning)', fontWeight: '500' }}>★ {provider?.avg_rating || 4.9}</span>
                <span>•</span>
                <span style={{ fontWeight: '500' }}>{provider?.total_jobs_completed || 142} jobs</span>
              </div>
            </div>
          </div>

          {/* Online Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '14px', fontWeight: '500', color: isOnline ? 'var(--color-success)' : 'var(--text-muted)' }}>
                {isOnline ? 'Online' : 'Offline'}
              </div>
            </div>
            <button onClick={handleToggleOnline} style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: isOnline ? 'var(--bg-primary)' : 'var(--accent-primary)', color: isOnline ? 'var(--text-primary)' : '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '500' }}>
              <Power size={16} /> {isOnline ? 'Go offline' : 'Go online'}
            </button>
          </div>
        </div>

        {/* Incoming Offer Popup Alert */}
        {activeJobOffer && (
          <div className="glass-panel animate-in stagger-2" style={{ padding: '20px', marginBottom: '28px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-warning)', background: '#FEF3C7' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-warning)', textTransform: 'uppercase' }}>New service request</span>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginTop: '4px', marginBottom: '4px', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                  {activeJobOffer.categoryName}
                </h3>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>
                  Estimated earnings: <strong style={{ color: 'var(--color-success)', fontWeight: '600' }}>${activeJobOffer.estimatedPrice}</strong> • ~1.5 km away
                </p>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={() => setActiveJobOffer(null)} style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', background: 'transparent', border: '1px solid var(--color-warning)', cursor: 'pointer', color: 'var(--text-primary)' }}>Decline</button>
                <button onClick={() => handleAcceptOffer(activeJobOffer.bookingId)} style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', background: 'var(--accent-primary)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: '500' }}>
                  Accept request
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Active Job Workflow Stepper & GPS Simulator */}
        {currentJob && (
          <div className="glass-panel animate-in stagger-3" style={{ padding: '24px', marginBottom: '32px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', background: 'var(--bg-card)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
              <div>
                <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Active job</span>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginTop: '4px', marginBottom: '4px', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                  Job #{currentJob.id} <span style={{ color: 'var(--text-muted)', fontWeight: '400', fontSize: '16px' }}>• {currentJob.status}</span>
                </h3>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>
                  {currentJob.address_line || 'Customer location'}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => toggleGpsSimulation(currentJob.id)}
                  style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', background: isSimulatingGps ? 'var(--color-warning)' : 'var(--bg-primary)', border: '1px solid var(--border-color)', color: isSimulatingGps ? '#fff' : 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '500' }}
                >
                  <Navigation size={16} /> {isSimulatingGps ? 'Broadcasting location' : 'Simulate GPS drive'}
                </button>

                {currentJob.status === 'ACCEPTED' && (
                  <button onClick={() => handleAdvanceStatus(currentJob.id, 'ACCEPTED')} style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', background: 'var(--accent-primary)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: '500' }}>
                    Start travel
                  </button>
                )}
                {currentJob.status === 'EN_ROUTE' && (
                  <button onClick={() => handleAdvanceStatus(currentJob.id, 'EN_ROUTE')} style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', background: 'var(--accent-primary)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: '500' }}>
                    Arrived
                  </button>
                )}
                {currentJob.status === 'IN_PROGRESS' && (
                  <button onClick={() => handleAdvanceStatus(currentJob.id, 'IN_PROGRESS')} style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', background: 'var(--color-success)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: '500' }}>
                    Complete job
                  </button>
                )}
              </div>
            </div>

            <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
              <LiveTrackingMap
                customerPos={{ lat: currentJob.service_location?.lat || 40.7150, lng: currentJob.service_location?.lng || -74.0020 }}
                activeProvider={{ lat: simPos.lat, lng: simPos.lng, full_name: 'You' }}
                height="300px"
              />
            </div>
          </div>
        )}

        {/* Grid Layout for Slots, Documents & Earnings */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
          
          {/* Availability Slot Manager */}
          <div className="glass-card animate-in stagger-4" style={{ padding: '24px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px', marginTop: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '-0.02em' }}>
              <Calendar color="var(--text-secondary)" size={20} /> Availability
            </h3>

            <form onSubmit={handleAddSlot} style={{ display: 'grid', gap: '12px', marginBottom: '24px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Start time</label>
                <input type="datetime-local" value={newSlotStart} onChange={(e) => setNewSlotStart(e.target.value)} required style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', borderRadius: 'var(--radius-md)' }} />
              </div>
              <div>
                <label style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>End time</label>
                <input type="datetime-local" value={newSlotEnd} onChange={(e) => setNewSlotEnd(e.target.value)} required style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', borderRadius: 'var(--radius-md)' }} />
              </div>
              <button type="submit" style={{ padding: '10px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', cursor: 'pointer', fontWeight: '500', marginTop: '8px' }}>Add time slot</button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
              {slots.map(s => (
                <div key={s.id} style={{ background: 'var(--bg-primary)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                  <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{new Date(s.slot_start).toLocaleString()}</span>
                  <span style={{ color: s.is_booked ? 'var(--color-danger)' : 'var(--color-success)', fontWeight: '500' }}>
                    {s.is_booked ? 'Booked' : 'Available'}
                  </span>
                </div>
              ))}
              {slots.length === 0 && <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>No availability slots set.</div>}
            </div>
          </div>

          {/* Document Verification Upload */}
          <div className="glass-card animate-in stagger-5" style={{ padding: '24px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px', marginTop: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '-0.02em' }}>
              <Upload color="var(--text-secondary)" size={20} /> Documents
            </h3>

            <form onSubmit={handleUploadDoc} style={{ display: 'grid', gap: '12px', marginBottom: '24px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Document type</label>
                <select value={docType} onChange={(e) => setDocType(e.target.value)} style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', borderRadius: 'var(--radius-md)' }}>
                  <option value="license">Trade License</option>
                  <option value="background_check">Background Check</option>
                  <option value="id_proof">Photo ID</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>File URL</label>
                <input type="text" value={docUrl} onChange={(e) => setDocUrl(e.target.value)} required style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', borderRadius: 'var(--radius-md)' }} />
              </div>
              <button type="submit" style={{ padding: '10px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', cursor: 'pointer', fontWeight: '500', marginTop: '8px' }}>Upload document</button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {documents.map(d => (
                <div key={d.id} style={{ background: 'var(--bg-primary)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                  <span style={{ textTransform: 'capitalize', fontWeight: '500', color: 'var(--text-primary)' }}>{d.doc_type.replace('_', ' ')}</span>
                  <span style={{ color: d.status === 'approved' ? 'var(--color-success)' : 'var(--color-warning)', fontWeight: '500', textTransform: 'capitalize' }}>
                    {d.status}
                  </span>
                </div>
              ))}
              {documents.length === 0 && <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>No documents uploaded.</div>}
            </div>
          </div>

          {/* Earnings Overview */}
          <div className="glass-card animate-in stagger-6" style={{ padding: '24px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px', marginTop: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '-0.02em' }}>
              <DollarSign color="var(--text-secondary)" size={20} /> Earnings
            </h3>

            <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', padding: '20px', borderRadius: 'var(--radius-md)', marginBottom: '24px' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '500', textTransform: 'uppercase' }}>This month</div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '8px' }}>
                ${activeJobs.reduce((acc, j) => acc + (j.final_price || 49), 1420).toFixed(2)}
              </div>
            </div>

            <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '12px' }}>Recent jobs</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {activeJobs.slice(0, 3).map(j => (
                <div key={j.id} style={{ background: 'var(--bg-primary)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                  <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>Job #{j.id}</span>
                  <span style={{ color: 'var(--color-success)', fontWeight: '600' }}>+${j.final_price || j.base_price}</span>
                </div>
              ))}
              {activeJobs.length === 0 && <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>No recent jobs.</div>}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
