import React, { useState, useEffect } from 'react';
import { LayoutDashboard, TrendingUp, Users, ShieldAlert, Zap, CheckCircle2, XCircle, DollarSign, FileText } from 'lucide-react';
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
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 24px 60px' }}>
      {/* Top Banner */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: 'var(--accent-gradient)', padding: '12px', borderRadius: '12px' }}>
            <LayoutDashboard color="white" size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: '800' }}>Platform Executive Dashboard</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Real-time monitoring of Gross Merchandise Value (GMV), provider verification queue, disputes & surge pricing.
            </p>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '12px', fontWeight: '700' }}>TOTAL PLATFORM GMV</span>
            <DollarSign size={18} color="#10b981" />
          </div>
          <div style={{ fontSize: '28px', fontWeight: '800', marginTop: '6px', color: '#10b981' }}>
            ${overview?.total_gmv || '4,850.00'}
          </div>
          <span style={{ fontSize: '11px', color: '#10b981', fontWeight: '600' }}>↑ +18.4% vs last week</span>
        </div>

        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '12px', fontWeight: '700' }}>TOTAL BOOKINGS</span>
            <TrendingUp size={18} color="#3b82f6" />
          </div>
          <div style={{ fontSize: '28px', fontWeight: '800', marginTop: '6px' }}>
            {overview?.total_bookings || 42}
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Completion Rate: {overview?.completion_rate_pct || 96.5}%</span>
        </div>

        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '12px', fontWeight: '700' }}>ACTIVE PROVIDERS</span>
            <Users size={18} color="#8b5cf6" />
          </div>
          <div style={{ fontSize: '28px', fontWeight: '800', marginTop: '6px', color: '#8b5cf6' }}>
            {overview?.active_providers || 3} / {overview?.total_providers || 5}
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>On-demand online now</span>
        </div>

        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '12px', fontWeight: '700' }}>PENDING VERIFICATIONS</span>
            <ShieldAlert size={18} color="#f59e0b" />
          </div>
          <div style={{ fontSize: '28px', fontWeight: '800', marginTop: '6px', color: '#f59e0b' }}>
            {overview?.pending_verifications || 2}
          </div>
          <span style={{ fontSize: '11px', color: '#f59e0b', fontWeight: '600' }}>Requires license review</span>
        </div>
      </div>

      {/* Main Grid: Verifications & Surge Control */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', flexWrap: 'wrap', marginBottom: '32px' }}>
        {/* Provider Verification Queue */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText color="#3b82f6" size={20} /> Provider Onboarding Verification Queue
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { id: 'usr-prov-1', name: 'Mario Rossi', doc: 'Plumbing Master License #NY-8821', status: 'pending' },
              { id: 'usr-prov-2', name: 'Sarah Jenkins', doc: 'Electrician Safety Report #BG-4421', status: 'approved' }
            ].map(item => (
              <div key={item.id} style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '14px', borderRadius: '10px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: '800', fontSize: '15px' }}>{item.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{item.doc}</div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => handleApproveProvider(item.id, 'rejected')} className="btn-rose" style={{ padding: '6px 12px', fontSize: '12px' }}>
                    Reject
                  </button>
                  <button onClick={() => handleApproveProvider(item.id, 'approved')} className="btn-emerald" style={{ padding: '6px 12px', fontSize: '12px' }}>
                    Approve Badge
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Surge Pricing Window Manager */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap color="#f59e0b" size={20} /> Geofenced Surge Pricing Engine
          </h3>

          <form onSubmit={handleCreateSurge} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)' }}>SELECT SERVICE CATEGORY</label>
              <select value={surgeCategory} onChange={(e) => setSurgeCategory(Number(e.target.value))} style={{ width: '100%', padding: '10px', background: 'rgba(15, 23, 42, 0.6)', color: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', marginTop: '6px' }}>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)' }}>SURGE MULTIPLIER ({surgeMultiplier}x)</label>
              <input
                type="range"
                min="1.1"
                max="2.5"
                step="0.05"
                value={surgeMultiplier}
                onChange={(e) => setSurgeMultiplier(Number(e.target.value))}
                style={{ width: '100%', marginTop: '6px' }}
              />
            </div>

            <button type="submit" className="btn-primary" style={{ justifyContent: 'center', padding: '12px' }}>
              <Zap size={16} /> Broadcast Surge Multiplier Window
            </button>
          </form>
        </div>
      </div>

      {/* Disputes & Cancellation Audits */}
      <div className="glass-card" style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldAlert color="#f43f5e" size={20} /> Open Disputes & Audit Trail
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {disputes.length > 0 ? (
            disputes.map(d => (
              <div key={d.id} style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '12px 16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                <div>
                  <strong>Booking #{d.id}</strong> — Reason: <span style={{ color: '#f43f5e' }}>{d.cancellation_reason || 'Disputed'}</span>
                </div>
                <div style={{ color: 'var(--text-muted)' }}>
                  Status: {d.status}
                </div>
              </div>
            ))
          ) : (
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
              No open disputes requiring manual admin resolution. Platform is running smoothly!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
