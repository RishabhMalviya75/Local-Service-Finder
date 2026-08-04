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
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', padding: '32px 24px 60px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        
        {/* Top Header */}
        <div className="glass-panel animate-in" style={{ padding: '24px', marginBottom: '32px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ background: 'var(--accent-primary)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
              <LayoutDashboard color="white" size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: '600', color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0 }}>Dashboard</h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
                Overview of platform activity
              </p>
            </div>
          </div>
        </div>

        {/* Metric Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          <div className="glass-card animate-in stagger-1" style={{ padding: '20px', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
              <span style={{ fontSize: '12px', fontWeight: '500' }}>Revenue</span>
              <DollarSign size={18} color="var(--color-success)" />
            </div>
            <div style={{ fontSize: '28px', fontWeight: '700', marginTop: '8px', color: 'var(--text-primary)' }}>
              ${overview?.total_gmv || '4,850.00'}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-success)', marginTop: '4px' }}>↑ +18.4% vs last week</div>
          </div>

          <div className="glass-card animate-in stagger-2" style={{ padding: '20px', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
              <span style={{ fontSize: '12px', fontWeight: '500' }}>Total bookings</span>
              <TrendingUp size={18} color="var(--accent-primary)" />
            </div>
            <div style={{ fontSize: '28px', fontWeight: '700', marginTop: '8px', color: 'var(--text-primary)' }}>
              {overview?.total_bookings || 42}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Completion Rate: {overview?.completion_rate_pct || 96.5}%</div>
          </div>

          <div className="glass-card animate-in stagger-3" style={{ padding: '20px', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
              <span style={{ fontSize: '12px', fontWeight: '500' }}>Active partners</span>
              <Users size={18} color="var(--accent-primary)" />
            </div>
            <div style={{ fontSize: '28px', fontWeight: '700', marginTop: '8px', color: 'var(--text-primary)' }}>
              {overview?.active_providers || 3} / {overview?.total_providers || 5}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Online in service area</div>
          </div>

          <div className="glass-card animate-in stagger-4" style={{ padding: '20px', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
              <span style={{ fontSize: '12px', fontWeight: '500' }}>Pending verifications</span>
              <ShieldAlert size={18} color="var(--color-warning)" />
            </div>
            <div style={{ fontSize: '28px', fontWeight: '700', marginTop: '8px', color: 'var(--text-primary)' }}>
              {overview?.pending_verifications || 2}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Requires review</div>
          </div>
        </div>

        {/* Verifications Queue & Surge Pricing */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', flexWrap: 'wrap', marginBottom: '32px' }}>
          
          {/* Pending Verifications */}
          <div className="glass-card animate-in stagger-5" style={{ padding: '24px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '-0.02em', margin: '0 0 16px 0' }}>
              <FileText color="var(--accent-primary)" size={20} /> Pending verifications
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[
                { id: 'usr-prov-1', name: 'Mario Rossi', doc: 'Plumbing Master License #NY-8821', status: 'pending' },
                { id: 'usr-prov-2', name: 'Sarah Jenkins', doc: 'Electrician Safety Report #BG-4421', status: 'approved' }
              ].map(item => (
                <div key={item.id} style={{ background: 'var(--bg-primary)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: '500', fontSize: '14px', color: 'var(--text-primary)' }}>{item.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>{item.doc}</div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleApproveProvider(item.id, 'rejected')} className="btn-rose" style={{ padding: '6px 14px', fontSize: '12px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-primary)', color: 'var(--color-danger)', border: '1px solid var(--border-color)', cursor: 'pointer' }}>
                      Reject
                    </button>
                    <button onClick={() => handleApproveProvider(item.id, 'approved')} className="btn-primary" style={{ padding: '6px 14px', fontSize: '12px', borderRadius: 'var(--radius-sm)', background: 'var(--accent-primary)', color: 'white', border: 'none', cursor: 'pointer' }}>
                      Approve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Surge Pricing */}
          <div className="glass-card animate-in stagger-6" style={{ padding: '24px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '-0.02em', margin: '0 0 16px 0' }}>
              <Zap color="var(--color-warning)" size={20} /> Surge pricing
            </h3>

            <form onSubmit={handleCreateSurge} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Service category</label>
                <select value={surgeCategory} onChange={(e) => setSurgeCategory(Number(e.target.value))} style={{ width: '100%', padding: '10px', background: 'var(--bg-input)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontSize: '14px' }}>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '500', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Multiplier: {surgeMultiplier}x</label>
                <input
                  type="range"
                  min="1.1"
                  max="2.5"
                  step="0.05"
                  value={surgeMultiplier}
                  onChange={(e) => setSurgeMultiplier(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--accent-primary)', color: 'white', border: 'none', cursor: 'pointer', fontWeight: '500', fontSize: '14px', marginTop: '8px' }}>
                <Zap size={16} /> Apply surge
              </button>
            </form>
          </div>
        </div>

        {/* Disputes */}
        <div className="glass-card animate-in stagger-7" style={{ padding: '24px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '-0.02em', margin: '0 0 16px 0' }}>
            <ShieldAlert color="var(--color-danger)" size={20} /> Disputes
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {disputes.length > 0 ? (
              disputes.map(d => (
                <div key={d.id} style={{ background: 'var(--bg-primary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px' }}>
                  <div>
                    <strong style={{ color: 'var(--text-primary)', fontWeight: '500' }}>Booking #{d.id}</strong>
                    <span style={{ color: 'var(--text-secondary)', marginLeft: '8px' }}>
                      Reason: <span style={{ color: 'var(--text-primary)' }}>{d.cancellation_reason || 'Disputed'}</span>
                    </span>
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                    Status: {d.status}
                  </div>
                </div>
              ))
            ) : (
              <div style={{ fontSize: '14px', color: 'var(--text-muted)', textAlign: 'center', padding: '32px 20px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border-color)' }}>
                No open disputes.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
