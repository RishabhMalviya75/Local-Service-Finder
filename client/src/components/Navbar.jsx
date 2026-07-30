import React from 'react';
import { Wrench, ShieldCheck, User, Briefcase, LayoutDashboard, Sparkles } from 'lucide-react';

export default function Navbar({ activeRole, setActiveRole, user, onOpenAuth }) {
  return (
    <header className="glass-panel" style={{ margin: '16px 24px', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ background: 'var(--accent-gradient)', padding: '10px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-glow)' }}>
          <Wrench size={22} color="white" />
        </div>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: '800', background: 'linear-gradient(to right, #ffffff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.5px' }}>
            Local Service Finder
          </h1>
          <span style={{ fontSize: '11px', color: '#10b981', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Sparkles size={12} /> Hyperlocal On-Demand Network
          </span>
        </div>
      </div>

      {/* Multi-Role Portal Switcher */}
      <div style={{ display: 'flex', background: 'rgba(15, 23, 42, 0.7)', padding: '4px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
        <button
          onClick={() => setActiveRole('customer')}
          style={{
            background: activeRole === 'customer' ? 'var(--accent-primary)' : 'transparent',
            color: activeRole === 'customer' ? 'white' : 'var(--text-secondary)',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '8px',
            fontWeight: '600',
            fontSize: '13px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.2s'
          }}
        >
          <User size={15} /> Customer App
        </button>

        <button
          onClick={() => setActiveRole('provider')}
          style={{
            background: activeRole === 'provider' ? 'var(--accent-primary)' : 'transparent',
            color: activeRole === 'provider' ? 'white' : 'var(--text-secondary)',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '8px',
            fontWeight: '600',
            fontSize: '13px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.2s'
          }}
        >
          <Briefcase size={15} /> Provider Portal
        </button>

        <button
          onClick={() => setActiveRole('admin')}
          style={{
            background: activeRole === 'admin' ? 'var(--accent-primary)' : 'transparent',
            color: activeRole === 'admin' ? 'white' : 'var(--text-secondary)',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '8px',
            fontWeight: '600',
            fontSize: '13px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.2s'
          }}
        >
          <LayoutDashboard size={15} /> Admin Console
        </button>
      </div>

      {/* User Info / Auth Modal Button */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.05)', padding: '6px 14px', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
            <img src={user.avatar_url} alt={user.full_name} style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
            <div>
              <div style={{ fontSize: '13px', fontWeight: '700' }}>{user.full_name}</div>
              <div style={{ fontSize: '10px', color: '#10b981', fontWeight: '600', textTransform: 'capitalize' }}>
                {activeRole} Mode
              </div>
            </div>
          </div>
        ) : (
          <button className="btn-secondary" onClick={onOpenAuth}>
            <ShieldCheck size={16} /> Sign In
          </button>
        )}
      </div>
    </header>
  );
}
