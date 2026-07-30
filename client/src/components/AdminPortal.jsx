import React, { useState, useEffect } from 'react';
import { LayoutDashboard, TrendingUp, Users, ShieldAlert, Zap, CheckCircle, XCircle, DollarSign, FileText } from 'lucide-react';
import { api } from '../services/api';

export default function AdminPortal() {
  const [overview, setOverview] = useState(null);
  const [disputes, setDisputes] = useState([]);
  const [surgeCategory, setSurgeCategory] = useState(1);
  const [surgeMultiplier, setSurgeMultiplier] = useState(1.25);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      const stats = await api.getAdminOverview();
      setOverview(stats);

      const disp = await api.getDisputes();
      setDisputes(disp);

      const cats = await api.getCategories();
      setCategories(cats);
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveProvider = async (providerId, status) => {
    try {
      await api.updateProviderVerification(providerId, status);
      alert(`Provider verification status set to ${status.toUpperCase()}`);
      loadAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateSurge = async (e) => {
    e.preventDefault();
    try {
      await api.createSurgeWindow({ category_id: surgeCategory, multiplier: surgeMultiplier, hours: 2 });
      alert(`Dynamic surge window of ${surgeMultiplier}x activated for 2 hours!`);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={{ background: '#F4F9F7', minHeight: '100vh', padding: '32px 24px 60px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        
        {/* Top Header */}
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px', background: '#FFFFFF' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ background: 'linear-gradient(135deg, #00CC96 0%, #059669 100%)', padding: '12px', borderRadius: '14px', boxShadow: '0 4px 14px rgba(0,204,150,0.3)' }}>
              <LayoutDashboard color="white" size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#111827' }}>Platform Admin Console</h2>
              <p style={{ fontSize: '13px', color: '#4B5563' }}>
                Monitor Gross Merchandise Value (GMV), provider onboarding queue & dynamic surge pricing.
              </p>
            </div>
          </div>
        </div>

        {/* Metric Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          <div className="glass-card" style={{ padding: '20px', background: '#FFFFFF' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280' }}>
              <span style={{ fontSize: '11px', fontWeight: '800' }}>TOTAL PLATFORM GMV</span>
              <DollarSign size={18} color="#059669" />
            </div>
            <div style={{ fontSize: '28px', fontWeight: '800', marginTop: '6px', color: '#059669' }}>
              ${overview?.total_gmv || '4,850.00'}
            </div>
            <span style={{ fontSize: '11px', color: '#059669', fontWeight: '700' }}>↑ +18.4% vs last week</span>
          </div>

          <div className="glass-card" style={{ padding: '20px', background: '#FFFFFF' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280' }}>
              <span style={{ fontSize: '11px', fontWeight: '800' }}>TOTAL BOOKINGS</span>
              <TrendingUp size={18} color="#3B82F6" />
            </div>
            <div style={{ fontSize: '28px', fontWeight: '800', marginTop: '6px', color: '#111827' }}>
              {overview?.total_bookings || 42}
            </div>
            <span style={{ fontSize: '11px', color: '#4B5563' }}>Completion Rate: {overview?.completion_rate_pct || 96.5}%</span>
          </div>

          <div className="glass-card" style={{ padding: '20px', background: '#FFFFFF' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280' }}>
              <span style={{ fontSize: '11px', fontWeight: '800' }}>ACTIVE PROVIDERS</span>
              <Users size={18} color="#8B5CF6" />
            </div>
            <div style={{ fontSize: '28px', fontWeight: '800', marginTop: '6px', color: '#8B5CF6' }}>
              {overview?.active_providers || 3} / {overview?.total_providers || 5}
            </div>
            <span style={{ fontSize: '11px', color: '#4B5563' }}>Online on dispatch network</span>
          </div>

          <div className="glass-card" style={{ padding: '20px', background: '#FFFFFF' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280' }}>
              <span style={{ fontSize: '11px', fontWeight: '800' }}>PENDING VERIFICATIONS</span>
              <ShieldAlert size={18} color="#D97706" />
            </div>
            <div style={{ fontSize: '28px', fontWeight: '800', marginTop: '6px', color: '#D97706' }}>
              {overview?.pending_verifications || 2}
            </div>
            <span style={{ fontSize: '11px', color: '#D97706', fontWeight: '700' }}>Requires license review</span>
          </div>
        </div>

        {/* Verifications Queue & Dynamic Surge */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', flexWrap: 'wrap', marginBottom: '32px' }}>
          
          {/* Provider Verification Queue */}
          <div className="glass-card" style={{ padding: '24px', background: '#FFFFFF' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px', color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText color="#3B82F6" size={20} /> Provider Onboarding Verification Queue
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[
                { id: 'usr-prov-1', name: 'Mario Rossi', doc: 'Plumbing Master License #NY-8821', status: 'pending' },
                { id: 'usr-prov-2', name: 'Sarah Jenkins', doc: 'Electrician Safety Report #BG-4421', status: 'approved' }
              ].map(item => (
                <div key={item.id} style={{ background: '#F9FAFB', padding: '14px', borderRadius: '12px', border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: '800', fontSize: '15px', color: '#111827' }}>{item.name}</div>
                    <div style={{ fontSize: '12px', color: '#4B5563', marginTop: '2px' }}>{item.doc}</div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleApproveProvider(item.id, 'rejected')} className="btn-rose" style={{ padding: '6px 14px', fontSize: '12px' }}>
                      Reject
                    </button>
                    <button onClick={() => handleApproveProvider(item.id, 'approved')} className="btn-emerald" style={{ padding: '6px 14px', fontSize: '12px' }}>
                      Approve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Surge Pricing Window Manager */}
          <div className="glass-card" style={{ padding: '24px', background: '#FFFFFF' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px', color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap color="#D97706" size={20} /> Geofenced Surge Pricing Engine
            </h3>

            <form onSubmit={handleCreateSurge} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '800', color: '#4B5563' }}>SELECT SERVICE CATEGORY</label>
                <select value={surgeCategory} onChange={(e) => setSurgeCategory(Number(e.target.value))} style={{ width: '100%', padding: '10px', background: '#F9FAFB', color: '#111827', border: '1px solid #E5E7EB', borderRadius: '10px', marginTop: '6px', fontSize: '14px' }}>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '800', color: '#4B5563' }}>SURGE MULTIPLIER ({surgeMultiplier}x)</label>
                <input
                  type="range"
                  min="1.1"
                  max="2.5"
                  step="0.05"
                  value={surgeMultiplier}
                  onChange={(e) => setSurgeMultiplier(Number(e.target.value))}
                  style={{ width: '100%', marginTop: '6px', accentColor: '#00CC96' }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ justifyContent: 'center', padding: '12px' }}>
                <Zap size={16} /> Broadcast Surge Multiplier Window
              </button>
            </form>
          </div>
        </div>

        {/* Disputes & Audits */}
        <div className="glass-card" style={{ padding: '24px', background: '#FFFFFF' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px', color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldAlert color="#EF4444" size={20} /> Disputes & Platform Audit Trail
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {disputes.length > 0 ? (
              disputes.map(d => (
                <div key={d.id} style={{ background: '#F9FAFB', padding: '14px', borderRadius: '10px', border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                  <div>
                    <strong style={{ color: '#111827' }}>Booking #{d.id}</strong> — Reason: <span style={{ color: '#EF4444', fontWeight: '700' }}>{d.cancellation_reason || 'Disputed'}</span>
                  </div>
                  <div style={{ color: '#6B7280' }}>
                    Status: {d.status}
                  </div>
                </div>
              ))
            ) : (
              <div style={{ fontSize: '13px', color: '#6B7280', textAlign: 'center', padding: '20px' }}>
                No open disputes requiring manual resolution. Platform operating nominally.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
