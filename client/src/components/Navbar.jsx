import React from 'react';
import { Wrench, ShieldCheck, User, Briefcase, LayoutDashboard, Sparkles, HeartPulse, Search } from 'lucide-react';

export default function Navbar({ activeRole, setActiveRole, user, onOpenAuth }) {
  return (
    <header style={{
      background: '#FFFFFF',
      borderBottom: '1px solid #E2E8F0',
      boxShadow: '0 4px 20px rgba(0, 204, 150, 0.05)',
      padding: '14px 28px',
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
        {/* Brand Logo & Name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #00CC96 0%, #059669 100%)',
            padding: '10px',
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(0, 204, 150, 0.3)'
          }}>
            <HeartPulse size={22} color="white" />
          </div>
          <div>
            <h1 style={{
              fontSize: '20px',
              fontWeight: '800',
              color: '#111827',
              letterSpacing: '-0.5px'
            }}>
              Local Service Finder
            </h1>
            <span style={{ fontSize: '11px', color: '#059669', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Sparkles size={12} /> Hyperlocal On-Demand Platform
            </span>
          </div>
        </div>

        {/* Multi-Role Segmented Switcher */}
        <div style={{
          display: 'flex',
          background: '#F3F4F6',
          padding: '5px',
          borderRadius: '9999px',
          border: '1px solid #E5E7EB'
        }}>
          <button
            onClick={() => setActiveRole('customer')}
            style={{
              background: activeRole === 'customer' ? 'linear-gradient(135deg, #00CC96 0%, #059669 100%)' : 'transparent',
              color: activeRole === 'customer' ? 'white' : '#4B5563',
              border: 'none',
              padding: '8px 18px',
              borderRadius: '9999px',
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
              boxShadow: activeRole === 'customer' ? '0 4px 12px rgba(0, 204, 150, 0.3)' : 'none'
            }}
          >
            <User size={15} /> Customer App
          </button>

          <button
            onClick={() => setActiveRole('provider')}
            style={{
              background: activeRole === 'provider' ? 'linear-gradient(135deg, #00CC96 0%, #059669 100%)' : 'transparent',
              color: activeRole === 'provider' ? 'white' : '#4B5563',
              border: 'none',
              padding: '8px 18px',
              borderRadius: '9999px',
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
              boxShadow: activeRole === 'provider' ? '0 4px 12px rgba(0, 204, 150, 0.3)' : 'none'
            }}
          >
            <Briefcase size={15} /> Provider Portal
          </button>

          <button
            onClick={() => setActiveRole('admin')}
            style={{
              background: activeRole === 'admin' ? 'linear-gradient(135deg, #00CC96 0%, #059669 100%)' : 'transparent',
              color: activeRole === 'admin' ? 'white' : '#4B5563',
              border: 'none',
              padding: '8px 18px',
              borderRadius: '9999px',
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
              boxShadow: activeRole === 'admin' ? '0 4px 12px rgba(0, 204, 150, 0.3)' : 'none'
            }}
          >
            <LayoutDashboard size={15} /> Admin Console
          </button>
        </div>

        {/* User Info / Auth Profile Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {user ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: '#F9FAFB',
              padding: '6px 14px',
              borderRadius: '9999px',
              border: '1px solid #E5E7EB'
            }}>
              <img src={user.avatar_url} alt={user.full_name} style={{ width: '34px', height: '34px', borderRadius: '50%', border: '2px solid #00CC96' }} />
              <div>
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#111827' }}>{user.full_name}</div>
                <div style={{ fontSize: '10px', color: '#059669', fontWeight: '700', textTransform: 'capitalize' }}>
                  {activeRole} View
                </div>
              </div>
            </div>
          ) : (
            <button className="btn-secondary" onClick={onOpenAuth}>
              <ShieldCheck size={16} /> Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
