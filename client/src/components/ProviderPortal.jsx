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
    <div style={{ background: '#F4F9F7', minHeight: '100vh', padding: '32px 24px 60px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        
        {/* Top Header Card */}
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', background: '#FFFFFF' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <img src={provider?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${provider?.full_name || 'Mario'}`} alt="Avatar" style={{ width: '64px', height: '64px', borderRadius: '50%', border: '3px solid #00CC96' }} />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#111827' }}>{provider?.full_name || 'Mario Rossi'}</h2>
                <span className={provider?.verification_status === 'approved' ? 'badge-pro' : 'badge-verified'}>
                  {provider?.verification_status || 'Approved'}
                </span>
              </div>
              <p style={{ fontSize: '13px', color: '#4B5563', marginTop: '2px' }}>{provider?.bio}</p>
              <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: '#6B7280', marginTop: '6px' }}>
                <span style={{ color: '#D97706', fontWeight: '700' }}>★ {provider?.avg_rating || 4.9} Rating</span>
                <span>•</span>
                <span style={{ color: '#059669', fontWeight: '700' }}>{provider?.total_jobs_completed || 142} Jobs Completed</span>
              </div>
            </div>
          </div>

          {/* Online Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', color: '#6B7280', fontWeight: '800' }}>DISPATCH STATUS</div>
              <div style={{ fontSize: '14px', fontWeight: '800', color: isOnline ? '#059669' : '#EF4444' }}>
                {isOnline ? 'AVAILABLE ONLINE' : 'OFFLINE'}
              </div>
            </div>
            <button onClick={handleToggleOnline} className={isOnline ? 'btn-emerald' : 'btn-rose'} style={{ padding: '10px 22px' }}>
              <Power size={18} /> {isOnline ? 'Go Offline' : 'Go Online'}
            </button>
          </div>
        </div>

        {/* Incoming Offer Popup Alert */}
        {activeJobOffer && (
          <div className="glass-panel pulse-anim" style={{ padding: '20px', marginBottom: '28px', border: '2px solid #F59E0B', background: '#FEF3C7' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <span className="badge-pro" style={{ background: '#F59E0B' }}>🔥 NEW DISPATCH OFFER</span>
                <h3 style={{ fontSize: '18px', fontWeight: '800', marginTop: '6px', color: '#111827' }}>
                  Service Request: {activeJobOffer.categoryName}
                </h3>
                <p style={{ fontSize: '13px', color: '#4B5563' }}>
                  Estimated Earnings: <strong style={{ color: '#059669' }}>${activeJobOffer.estimatedPrice}</strong> • Customer is ~1.5 km away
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
          <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px', border: '2px solid #00CC96', background: '#FFFFFF' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
              <div>
                <span className="badge-pro" style={{ background: '#00CC96' }}>ACTIVE JOB ASSIGNMENT</span>
                <h3 style={{ fontSize: '20px', fontWeight: '800', marginTop: '4px', color: '#111827' }}>
                  Job #{currentJob.id} — Status: <span style={{ color: '#059669' }}>{currentJob.status}</span>
                </h3>
                <p style={{ fontSize: '13px', color: '#4B5563' }}>
                  {currentJob.address_line || 'Customer Location'}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => toggleGpsSimulation(currentJob.id)}
                  className="btn-primary"
                  style={{ background: isSimulatingGps ? '#F59E0B' : undefined }}
                >
                  <Navigation size={16} /> {isSimulatingGps ? 'Broadcasting Live GPS...' : 'Simulate Live GPS Drive'}
                </button>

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
          <div className="glass-card" style={{ padding: '24px', background: '#FFFFFF' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '14px', color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar color="#8B5CF6" size={20} /> Open Calendar Time Slots
            </h3>

            <form onSubmit={handleAddSlot} style={{ display: 'grid', gap: '10px', marginBottom: '16px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '800', color: '#4B5563' }}>SLOT START</label>
                <input type="datetime-local" value={newSlotStart} onChange={(e) => setNewSlotStart(e.target.value)} required style={{ width: '100%', padding: '8px', background: '#F9FAFB', border: '1px solid #E5E7EB', color: '#111827', borderRadius: '8px' }} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '800', color: '#4B5563' }}>SLOT END</label>
                <input type="datetime-local" value={newSlotEnd} onChange={(e) => setNewSlotEnd(e.target.value)} required style={{ width: '100%', padding: '8px', background: '#F9FAFB', border: '1px solid #E5E7EB', color: '#111827', borderRadius: '8px' }} />
              </div>
              <button type="submit" className="btn-primary" style={{ justifyContent: 'center' }}>+ Add Time Slot</button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
              {slots.map(s => (
                <div key={s.id} style={{ background: '#F9FAFB', padding: '10px 14px', borderRadius: '8px', border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ fontWeight: '600', color: '#111827' }}>{new Date(s.slot_start).toLocaleString()}</span>
                  <span style={{ color: s.is_booked ? '#EF4444' : '#059669', fontWeight: '700' }}>
                    {s.is_booked ? 'Booked' : 'Available'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Document Verification Upload */}
          <div className="glass-card" style={{ padding: '24px', background: '#FFFFFF' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '14px', color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Upload color="#3B82F6" size={20} /> Verification Badges
            </h3>

            <form onSubmit={handleUploadDoc} style={{ display: 'grid', gap: '10px', marginBottom: '16px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '800', color: '#4B5563' }}>DOCUMENT TYPE</label>
                <select value={docType} onChange={(e) => setDocType(e.target.value)} style={{ width: '100%', padding: '8px', background: '#F9FAFB', border: '1px solid #E5E7EB', color: '#111827', borderRadius: '8px' }}>
                  <option value="license">Trade License / Certificate</option>
                  <option value="background_check">Background Check Report</option>
                  <option value="id_proof">Government Photo ID</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '800', color: '#4B5563' }}>DOCUMENT URL</label>
                <input type="text" value={docUrl} onChange={(e) => setDocUrl(e.target.value)} required style={{ width: '100%', padding: '8px', background: '#F9FAFB', border: '1px solid #E5E7EB', color: '#111827', borderRadius: '8px' }} />
              </div>
              <button type="submit" className="btn-secondary" style={{ justifyContent: 'center' }}>Upload Document</button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {documents.map(d => (
                <div key={d.id} style={{ background: '#F9FAFB', padding: '10px 14px', borderRadius: '8px', border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ textTransform: 'capitalize', fontWeight: '600', color: '#111827' }}>{d.doc_type.replace('_', ' ')}</span>
                  <span style={{ color: d.status === 'approved' ? '#059669' : '#D97706', fontWeight: '700', textTransform: 'uppercase' }}>
                    {d.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Earnings Overview */}
          <div className="glass-card" style={{ padding: '24px', background: '#FFFFFF' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '14px', color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <DollarSign color="#059669" size={20} /> Earnings & Payouts
            </h3>

            <div style={{ background: '#E6F7F2', border: '1px solid #A7F3D0', padding: '18px', borderRadius: '16px', marginBottom: '16px' }}>
              <div style={{ fontSize: '11px', color: '#059669', fontWeight: '800' }}>TOTAL EARNED THIS MONTH</div>
              <div style={{ fontSize: '28px', fontWeight: '800', color: '#111827', marginTop: '2px' }}>
                ${activeJobs.reduce((acc, j) => acc + (j.final_price || 49), 1420).toFixed(2)}
              </div>
              <div style={{ fontSize: '11px', color: '#4B5563', marginTop: '4px' }}>
                Directly connected to Stripe Account
              </div>
            </div>

            <div style={{ fontSize: '13px', fontWeight: '800', color: '#111827', marginBottom: '8px' }}>Recent Completed Jobs</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {activeJobs.slice(0, 3).map(j => (
                <div key={j.id} style={{ background: '#F9FAFB', padding: '10px 14px', borderRadius: '8px', border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ fontWeight: '600', color: '#111827' }}>Job #{j.id}</span>
                  <span style={{ color: '#059669', fontWeight: '800' }}>+${j.final_price || j.base_price}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
