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
    <div className="modal-overlay">
      <div className="modal-content glass-panel" style={{
        width: '100%',
        maxWidth: '460px',
        padding: '32px',
        position: 'relative',
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-xl)',
        boxShadow: 'var(--shadow-xl)'
      }}>
        {/* Close Button */}
        <button onClick={onClose} style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px',
          }}>
            <ShieldCheck size={32} color="var(--accent-primary)" />
          </div>
          
          <h2 style={{ fontSize: '24px', fontWeight: '600', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {mode === 'login' ? 'Sign in to access your bookings & services' : 'Join Local Service Finder today'}
          </p>
        </div>

        {/* Mode Switcher Tabs (Login vs Register) */}
        <div style={{
          display: 'flex',
          background: 'var(--bg-muted, #F3F4F6)',
          padding: '4px',
          borderRadius: 'var(--radius-pill)',
          marginBottom: '24px',
          border: '1px solid var(--border-color)'
        }}>
          <button
            type="button"
            onClick={() => { setMode('login'); setErrorMsg(''); }}
            style={{
              flex: 1,
              background: mode === 'login' ? 'var(--bg-card)' : 'transparent',
              color: mode === 'login' ? 'var(--text-primary)' : 'var(--text-secondary)',
              border: 'none',
              padding: '8px',
              borderRadius: 'var(--radius-pill)',
              fontWeight: '500',
              fontSize: '14px',
              cursor: 'pointer',
              boxShadow: mode === 'login' ? 'var(--shadow-sm)' : 'none',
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
              background: mode === 'register' ? 'var(--bg-card)' : 'transparent',
              color: mode === 'register' ? 'var(--text-primary)' : 'var(--text-secondary)',
              border: 'none',
              padding: '8px',
              borderRadius: 'var(--radius-pill)',
              fontWeight: '500',
              fontSize: '14px',
              cursor: 'pointer',
              boxShadow: mode === 'register' ? 'var(--shadow-sm)' : 'none',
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
            color: 'var(--color-danger)',
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            fontSize: '14px',
            fontWeight: '500',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Register Role Selector */}
          {mode === 'register' && (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
                Account type
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setRole('customer')}
                  style={{
                    background: role === 'customer' ? 'var(--accent-soft, #EEF2FF)' : 'var(--bg-input)',
                    border: `1.5px solid ${role === 'customer' ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                    padding: '12px',
                    borderRadius: 'var(--radius-md)',
                    color: role === 'customer' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    fontWeight: '500',
                    fontSize: '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    transition: 'all 0.2s'
                  }}
                >
                  <User size={16} /> Customer
                </button>

                <button
                  type="button"
                  onClick={() => setRole('provider')}
                  style={{
                    background: role === 'provider' ? 'var(--accent-soft, #EEF2FF)' : 'var(--bg-input)',
                    border: `1.5px solid ${role === 'provider' ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                    padding: '12px',
                    borderRadius: 'var(--radius-md)',
                    color: role === 'provider' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    fontWeight: '500',
                    fontSize: '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    transition: 'all 0.2s'
                  }}
                >
                  <Briefcase size={16} /> Provider
                </button>
              </div>
            </div>
          )}

          {/* Full Name field (Register only) */}
          {mode === 'register' && (
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Full name</label>
              <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '10px 14px', gap: '10px' }}>
                <User size={18} color="var(--text-muted)" />
                <input
                  type="text"
                  placeholder="e.g. Alex Morgan"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  style={{ background: 'none', border: 'none', outline: 'none', width: '100%', fontSize: '14px', color: 'var(--text-primary)', fontWeight: '500' }}
                />
              </div>
            </div>
          )}

          {/* Email field */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '12px', fontWeight: '500', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Email address</label>
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '10px 14px', gap: '10px' }}>
              <Mail size={18} color="var(--text-muted)" />
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ background: 'none', border: 'none', outline: 'none', width: '100%', fontSize: '14px', color: 'var(--text-primary)', fontWeight: '500' }}
              />
            </div>
          </div>

          {/* Phone field (Register only) */}
          {mode === 'register' && (
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '12px', fontWeight: '500', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Phone number</label>
              <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '10px 14px', gap: '10px' }}>
                <Phone size={18} color="var(--text-muted)" />
                <input
                  type="tel"
                  placeholder="+1 (555) 019-2834"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{ background: 'none', border: 'none', outline: 'none', width: '100%', fontSize: '14px', color: 'var(--text-primary)', fontWeight: '500' }}
                />
              </div>
            </div>
          )}

          {/* Password field */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ fontSize: '12px', fontWeight: '500', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Password</label>
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '10px 14px', gap: '10px' }}>
              <Lock size={18} color="var(--text-muted)" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ background: 'none', border: 'none', outline: 'none', width: '100%', fontSize: '14px', color: 'var(--text-primary)', fontWeight: '500' }}
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '15px', marginBottom: '20px' }}
          >
            {isLoading ? 'Processing...' : (mode === 'login' ? 'Sign In' : 'Create Account')}
            {!isLoading && <ArrowRight size={18} />}
          </button>
        </form>

        {/* Demo Fast Login Helper */}
        <div style={{ paddingTop: '20px', borderTop: '1px solid var(--border-color)', textAlign: 'center' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '500', display: 'block', marginBottom: '12px' }}>
            Demo accounts
          </span>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
            <button type="button" onClick={() => handleQuickDemoLogin('customer')} className="btn-secondary" style={{ padding: '8px 12px', fontSize: '12px', fontWeight: '500' }}>
              Customer
            </button>
            <button type="button" onClick={() => handleQuickDemoLogin('provider')} className="btn-secondary" style={{ padding: '8px 12px', fontSize: '12px', fontWeight: '500' }}>
              Provider
            </button>
            <button type="button" onClick={() => handleQuickDemoLogin('admin')} className="btn-secondary" style={{ padding: '8px 12px', fontSize: '12px', fontWeight: '500' }}>
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
