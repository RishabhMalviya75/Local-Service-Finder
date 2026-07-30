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

    // Socket listeners for provider room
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

  // GPS Simulation Trigger (Move provider live on map & broadcast via Socket.io)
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

      // Emit real-time location via Socket.io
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
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 24px 60px' }}>
      {/* Top Header Card */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <img src={provider?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${provider?.full_name || 'Mario'}`} alt="Avatar" style={{ width: '64px', height: '64px', borderRadius: '50%', border: '3px solid #10b981' }} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: '800' }}>{provider?.full_name || 'Mario Rossi'}</h2>
              <span className={provider?.verification_status === 'approved' ? 'badge-pro' : 'badge-verified'}>
                {provider?.verification_status || 'Approved'}
              </span>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>{provider?.bio}</p>
            <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--text-muted)', marginTop: '6px' }}>
              <span style={{ color: '#f59e0b', fontWeight: '700' }}>★ {provider?.avg_rating || 4.9} Rating</span>
              <span>•</span>
              <span style={{ color: '#10b981', fontWeight: '700' }}>{provider?.total_jobs_completed || 142} Jobs Completed</span>
            </div>
          </div>
        </div>

        {/* Online / Offline Toggle Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '700' }}>ON-DEMAND STATUS</div>
            <div style={{ fontSize: '14px', fontWeight: '800', color: isOnline ? '#10b981' : '#f43f5e' }}>
              {isOnline ? 'AVAILABLE FOR DISPATCH' : 'OFFLINE (INACTIVE)'}
            </div>
          </div>
          <button onClick={handleToggleOnline} className={isOnline ? 'btn-emerald' : 'btn-rose'} style={{ padding: '12px 20px', borderRadius: '12px' }}>
            <Power size={18} /> {isOnline ? 'Go Offline' : 'Go Online'}
          </button>
        </div>
      </div>

      {/* Incoming Job Dispatch Popup Alert */}
      {activeJobOffer && (
        <div className="glass-panel pulse-anim" style={{ padding: '20px', marginBottom: '28px', border: '2px solid #f59e0b', background: 'rgba(245, 158, 11, 0.15)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span className="badge-pro" style={{ background: '#f59e0b' }}>🔥 NEW DISPATCH OFFER</span>
              <h3 style={{ fontSize: '18px', fontWeight: '800', marginTop: '6px' }}>
                Service Request: {activeJobOffer.categoryName}
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Estimated Earnings: <strong style={{ color: '#10b981' }}>${activeJobOffer.estimatedPrice}</strong> • Customer is ~1.5 km away
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => setActiveJobOffer(null)} className="btn-secondary">Decline</button>
              <button onClick={() => handleAcceptOffer(activeJobOffer.bookingId)} className="btn-emerald">
                Accept Job (${activeJobOffer.estimatedPrice})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Job Workflow Stepper & GPS Simulator */}
      {currentJob && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px', border: '1px solid #3b82f6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
            <div>
              <span className="badge-pro">ACTIVE JOB ASSIGNMENT</span>
              <h3 style={{ fontSize: '20px', fontWeight: '800', marginTop: '4px' }}>
                Job #{currentJob.id} — Current Status: <span style={{ color: '#3b82f6' }}>{currentJob.status}</span>
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                {currentJob.address_line || 'Customer Location'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              {/* GPS Live Movement Simulator Button */}
              <button
                onClick={() => toggleGpsSimulation(currentJob.id)}
                className="btn-primary"
                style={{ background: isSimulatingGps ? '#f59e0b' : undefined }}
              >
                <Navigation size={16} /> {isSimulatingGps ? 'Broadcasting Live GPS...' : 'Simulate Live GPS Drive'}
              </button>

              {/* Advance Status Stepper Button */}
              {currentJob.status === 'ACCEPTED' && (
                <button onClick={() => handleAdvanceStatus(currentJob.id, 'ACCEPTED')} className="btn-emerald">
                  Start Travel (EN_ROUTE)
                </button>
              )}
              {currentJob.status === 'EN_ROUTE' && (
                <button onClick={() => handleAdvanceStatus(currentJob.id, 'EN_ROUTE')} className="btn-emerald">
                  Arrived & Start Work (IN_PROGRESS)
                </button>
              )}
              {currentJob.status === 'IN_PROGRESS' && (
                <button onClick={() => handleAdvanceStatus(currentJob.id, 'IN_PROGRESS')} className="btn-emerald">
                  Complete Job & Capture Balance
                </button>
              )}
            </div>
          </div>

          <LiveTrackingMap
            customerPos={{ lat: currentJob.service_location?.lat || 40.7150, lng: currentJob.service_location?.lng || -74.0020 }}
            activeProvider={{ lat: simPos.lat, lng: simPos.lng, full_name: 'You (Provider)' }}
            height="300px"
          />
        </div>
      )}

      {/* Grid Layout for Slots, Documents & Earnings */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px' }}>
        {/* Availability Slot Manager */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar color="#8b5cf6" size={20} /> Availability Calendar Slots
          </h3>

          <form onSubmit={handleAddSlot} style={{ display: 'grid', gap: '10px', marginBottom: '16px' }}>
            <div>
              <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)' }}>SLOT START</label>
              <input type="datetime-local" value={newSlotStart} onChange={(e) => setNewSlotStart(e.target.value)} required style={{ width: '100%', padding: '8px', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '6px' }} />
            </div>
            <div>
              <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)' }}>SLOT END</label>
              <input type="datetime-local" value={newSlotEnd} onChange={(e) => setNewSlotEnd(e.target.value)} required style={{ width: '100%', padding: '8px', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '6px' }} />
            </div>
            <button type="submit" className="btn-primary" style={{ justifyContent: 'center' }}>+ Add Open Time Slot</button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
            {slots.map(s => (
              <div key={s.id} style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span>{new Date(s.slot_start).toLocaleString()}</span>
                <span style={{ color: s.is_booked ? '#f43f5e' : '#10b981', fontWeight: '700' }}>
                  {s.is_booked ? 'Booked' : 'Available'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Document Verification Upload */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Upload color="#3b82f6" size={20} /> Verification & Badges
          </h3>

          <form onSubmit={handleUploadDoc} style={{ display: 'grid', gap: '10px', marginBottom: '16px' }}>
            <div>
              <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)' }}>DOCUMENT TYPE</label>
              <select value={docType} onChange={(e) => setDocType(e.target.value)} style={{ width: '100%', padding: '8px', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '6px' }}>
                <option value="license">Trade License / Certificate</option>
                <option value="background_check">Background Check Report</option>
                <option value="id_proof">Government Photo ID</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)' }}>DOCUMENT URL</label>
              <input type="text" value={docUrl} onChange={(e) => setDocUrl(e.target.value)} required style={{ width: '100%', padding: '8px', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', color: 'white', borderRadius: '6px' }} />
            </div>
            <button type="submit" className="btn-secondary" style={{ justifyContent: 'center' }}>Upload Document</button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {documents.map(d => (
              <div key={d.id} style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ textTransform: 'capitalize' }}>{d.doc_type.replace('_', ' ')}</span>
                <span style={{ color: d.status === 'approved' ? '#10b981' : '#f59e0b', fontWeight: '700', textTransform: 'uppercase' }}>
                  {d.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Earnings & Completed Jobs Overview */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <DollarSign color="#10b981" size={20} /> Earnings & Payouts
          </h3>

          <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '16px', borderRadius: '12px', marginBottom: '16px' }}>
            <div style={{ fontSize: '12px', color: '#10b981', fontWeight: '700' }}>TOTAL EARNED THIS MONTH</div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: 'white', marginTop: '2px' }}>
              ${activeJobs.reduce((acc, j) => acc + (j.final_price || 49), 1420).toFixed(2)}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Pushed automatically to connected Stripe Connect Account
            </div>
          </div>

          <div style={{ fontSize: '13px', fontWeight: '700', marginBottom: '8px' }}>Recent Completed Jobs</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {activeJobs.slice(0, 3).map(j => (
              <div key={j.id} style={{ background: 'rgba(255,255,255,0.03)', padding: '8px 12px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span>Job #{j.id}</span>
                <span style={{ color: '#10b981', fontWeight: '700' }}>+${j.final_price || j.base_price}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
