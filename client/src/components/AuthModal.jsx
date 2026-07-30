import React, { useState } from 'react';
import { X, ShieldCheck, Mail, Lock, User, Phone, Briefcase, ArrowRight, Sparkles, Check } from 'lucide-react';
import { api } from '../services/api';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [role, setRole] = useState('customer'); // 'customer' or 'provider'
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      if (mode === 'login') {
        const data = await api.login(email, password);
        if (data.token) {
          localStorage.setItem('auth_token', data.token);
          onAuthSuccess(data.user);
          onClose();
        }
      } else {
        const payload = {
          email,
          password,
          full_name: fullName,
          phone,
          role,
          bio: bio || (role === 'provider' ? 'Professional service provider' : '')
        };
        const data = await api.register(payload);
        if (data.token) {
          localStorage.setItem('auth_token', data.token);
          onAuthSuccess(data.user);
          onClose();
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoLogin = async (demoRole) => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const demoEmails = {
        customer: 'alex@example.com',
        provider: 'mario@plumbingpro.com',
        admin: 'admin@localservicefinder.com'
      };
      const demoPass = demoRole === 'admin' ? 'admin123' : 'password123';
      const data = await api.login(demoEmails[demoRole], demoPass);
      if (data.token) {
        localStorage.setItem('auth_token', data.token);
        onAuthSuccess(data.user);
        onClose();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Demo login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(17, 24, 39, 0.65)',
      backdropFilter: 'blur(6px)',
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '460px',
        padding: '32px',
        position: 'relative',
        background: '#FFFFFF',
        borderRadius: '24px',
        boxShadow: '0 20px 50px rgba(0, 204, 150, 0.15)'
      }}>
        {/* Close Button */}
        <button onClick={onClose} style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer' }}>
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #00CC96 0%, #059669 100%)',
            width: '54px',
            height: '54px',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px',
            boxShadow: '0 4px 14px rgba(0, 204, 150, 0.3)'
          }}>
            <ShieldCheck size={28} color="white" />
          </div>
          
          <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#111827' }}>
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '2px' }}>
            {mode === 'login' ? 'Sign in to access your bookings & services' : 'Join Local Service Finder platform today'}
          </p>
        </div>

        {/* Mode Switcher Tabs (Login vs Register) */}
        <div style={{
          display: 'flex',
          background: '#F3F4F6',
          padding: '4px',
          borderRadius: '9999px',
          marginBottom: '20px',
          border: '1px solid #E5E7EB'
        }}>
          <button
            type="button"
            onClick={() => { setMode('login'); setErrorMsg(''); }}
            style={{
              flex: 1,
              background: mode === 'login' ? '#FFFFFF' : 'transparent',
              color: mode === 'login' ? '#111827' : '#6B7280',
              border: 'none',
              padding: '8px',
              borderRadius: '9999px',
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              boxShadow: mode === 'login' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
              transition: 'all 0.2s'
            }}
          >
            Sign In
          </button>
          
          <button
            type="button"
            onClick={() => { setMode('register'); setErrorMsg(''); }}
            style={{
              flex: 1,
              background: mode === 'register' ? '#FFFFFF' : 'transparent',
              color: mode === 'register' ? '#111827' : '#6B7280',
              border: 'none',
              padding: '8px',
              borderRadius: '9999px',
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              boxShadow: mode === 'register' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
              transition: 'all 0.2s'
            }}
          >
            Register
          </button>
        </div>

        {/* Error Alert Message */}
        {errorMsg && (
          <div style={{
            background: '#FEE2E2',
            border: '1px solid #FCA5A5',
            color: '#DC2626',
            padding: '10px 14px',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: '600',
            marginBottom: '16px',
            textAlign: 'center'
          }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Register Role Selector */}
          {mode === 'register' && (
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '11px', fontWeight: '800', color: '#4B5563', display: 'block', marginBottom: '6px' }}>
                REGISTER AS
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setRole('customer')}
                  style={{
                    background: role === 'customer' ? '#E6F7F2' : '#F9FAFB',
                    border: `1.5px solid ${role === 'customer' ? '#00CC96' : '#E5E7EB'}`,
                    padding: '10px',
                    borderRadius: '12px',
                    color: role === 'customer' ? '#059669' : '#4B5563',
                    fontWeight: '700',
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <User size={15} /> Customer
                </button>

                <button
                  type="button"
                  onClick={() => setRole('provider')}
                  style={{
                    background: role === 'provider' ? '#E6F7F2' : '#F9FAFB',
                    border: `1.5px solid ${role === 'provider' ? '#00CC96' : '#E5E7EB'}`,
                    padding: '10px',
                    borderRadius: '12px',
                    color: role === 'provider' ? '#059669' : '#4B5563',
                    fontWeight: '700',
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Briefcase size={15} /> Service Provider
                </button>
              </div>
            </div>
          )}

          {/* Full Name field (Register only) */}
          {mode === 'register' && (
            <div style={{ marginBottom: '14px' }}>
              <label style={{ fontSize: '11px', fontWeight: '800', color: '#4B5563', display: 'block', marginBottom: '4px' }}>FULL NAME</label>
              <div style={{ display: 'flex', alignItems: 'center', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '10px 14px', gap: '10px' }}>
                <User size={18} color="#9CA3AF" />
                <input
                  type="text"
                  placeholder="e.g. Alex Morgan"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  style={{ background: 'none', border: 'none', outline: 'none', width: '100%', fontSize: '14px', color: '#111827' }}
                />
              </div>
            </div>
          )}

          {/* Email field */}
          <div style={{ marginBottom: '14px' }}>
            <label style={{ fontSize: '11px', fontWeight: '800', color: '#4B5563', display: 'block', marginBottom: '4px' }}>EMAIL ADDRESS</label>
            <div style={{ display: 'flex', alignItems: 'center', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '10px 14px', gap: '10px' }}>
              <Mail size={18} color="#9CA3AF" />
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ background: 'none', border: 'none', outline: 'none', width: '100%', fontSize: '14px', color: '#111827' }}
              />
            </div>
          </div>

          {/* Phone field (Register only) */}
          {mode === 'register' && (
            <div style={{ marginBottom: '14px' }}>
              <label style={{ fontSize: '11px', fontWeight: '800', color: '#4B5563', display: 'block', marginBottom: '4px' }}>PHONE NUMBER</label>
              <div style={{ display: 'flex', alignItems: 'center', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '10px 14px', gap: '10px' }}>
                <Phone size={18} color="#9CA3AF" />
                <input
                  type="tel"
                  placeholder="+1 (555) 019-2834"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{ background: 'none', border: 'none', outline: 'none', width: '100%', fontSize: '14px', color: '#111827' }}
                />
              </div>
            </div>
          )}

          {/* Password field */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ fontSize: '11px', fontWeight: '800', color: '#4B5563', display: 'block', marginBottom: '4px' }}>PASSWORD</label>
            <div style={{ display: 'flex', alignItems: 'center', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '10px 14px', gap: '10px' }}>
              <Lock size={18} color="#9CA3AF" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ background: 'none', border: 'none', outline: 'none', width: '100%', fontSize: '14px', color: '#111827' }}
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="btn-emerald"
            style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '15px', marginBottom: '16px' }}
          >
            {isLoading ? 'Processing...' : (mode === 'login' ? 'Sign In to Account' : 'Complete Registration')}
            <ArrowRight size={18} />
          </button>
        </form>

        {/* Demo Fast Login Helper */}
        <div style={{ paddingTop: '16px', borderTop: '1px dashed #E5E7EB', textAlign: 'center' }}>
          <span style={{ fontSize: '11px', color: '#6B7280', fontWeight: '700', display: 'block', marginBottom: '8px' }}>
            ⚡ QUICK ONE-CLICK DEMO ACCOUNTS
          </span>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
            <button onClick={() => handleQuickDemoLogin('customer')} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '11px' }}>
              Customer
            </button>
            <button onClick={() => handleQuickDemoLogin('provider')} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '11px' }}>
              Provider
            </button>
            <button onClick={() => handleQuickDemoLogin('admin')} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '11px' }}>
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
