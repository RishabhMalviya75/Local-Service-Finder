import React from 'react';
import { ShieldCheck, User, Briefcase, LayoutDashboard, MapPin, ChevronDown, LogOut } from 'lucide-react';

export default function Navbar({ activeRole, setActiveRole, user, isAuthenticated, onOpenAuth, onLogout }) {
  return (
    <header style={{
      background: 'var(--bg-card)',
      borderBottom: '1px solid var(--border-color)',
      boxShadow: 'var(--shadow-sm)',
      padding: '16px 28px',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        {/* Brand Logo & Location Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <div style={{
              width: '12px',
              height: '12px',
              borderRadius: 'var(--radius-pill)',
              background: 'var(--accent-primary)'
            }} />
            <h1 style={{
              fontSize: '20px',
              fontWeight: '700',
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em',
              margin: 0
            }}>
              ServiceHub
            </h1>
          </div>

          {/* Location Selector Pill */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--bg-input)',
            border: '1px solid var(--border-color)',
            padding: '8px 16px',
            borderRadius: 'var(--radius-pill)',
            fontSize: '14px',
            fontWeight: '500',
            color: 'var(--text-primary)',
            cursor: 'pointer'
          }}>
            <MapPin size={16} color="var(--text-secondary)" />
            <span>Manhattan, New York</span>
            <ChevronDown size={14} color="var(--text-muted)" />
          </div>
        </div>

        {/* Multi-Role Segmented Switcher */}
        <div style={{
          display: 'flex',
          background: 'var(--bg-input)',
          padding: '4px',
          borderRadius: 'var(--radius-pill)',
          border: '1px solid var(--border-color)'
        }}>
          <button
            onClick={() => setActiveRole('customer')}
            style={{
              background: activeRole === 'customer' ? 'var(--accent-primary)' : 'transparent',
              color: activeRole === 'customer' ? '#FFFFFF' : 'var(--text-secondary)',
              border: 'none',
              padding: '8px 20px',
              borderRadius: 'var(--radius-pill)',
              fontWeight: '600',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
              boxShadow: activeRole === 'customer' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            <User size={16} /> Customer
          </button>

          <button
            onClick={() => setActiveRole('provider')}
            style={{
              background: activeRole === 'provider' ? 'var(--accent-primary)' : 'transparent',
              color: activeRole === 'provider' ? '#FFFFFF' : 'var(--text-secondary)',
              border: 'none',
              padding: '8px 20px',
              borderRadius: 'var(--radius-pill)',
              fontWeight: '600',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
              boxShadow: activeRole === 'provider' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            <Briefcase size={16} /> Provider
          </button>

          <button
            onClick={() => setActiveRole('admin')}
            style={{
              background: activeRole === 'admin' ? 'var(--accent-primary)' : 'transparent',
              color: activeRole === 'admin' ? '#FFFFFF' : 'var(--text-secondary)',
              border: 'none',
              padding: '8px 20px',
              borderRadius: 'var(--radius-pill)',
              fontWeight: '600',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
              boxShadow: activeRole === 'admin' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            <LayoutDashboard size={16} /> Admin
          </button>
        </div>

        {/* User Info / Auth Profile Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                background: 'var(--bg-input)',
                padding: '6px 16px 6px 6px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--border-color)'
              }}>
                <img src={user.avatar_url} alt={user.full_name} style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--border-color)', objectFit: 'cover' }} />
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', lineHeight: 1.2 }}>{user.full_name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '500', textTransform: 'capitalize', marginTop: '2px' }}>
                    {isAuthenticated ? user.role : `${activeRole} View`}
                  </div>
                </div>
              </div>

              {isAuthenticated && (
                <button
                  onClick={onLogout}
                  title="Log out"
                  className="btn-secondary"
                  style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <LogOut size={16} color="var(--color-danger)" /> Logout
                </button>
              )}
            </div>
          ) : (
            <button className="btn-primary" onClick={onOpenAuth} style={{ padding: '8px 20px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={18} /> Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
