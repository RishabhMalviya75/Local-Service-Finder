import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import CustomerPortal from './components/CustomerPortal';
import ProviderPortal from './components/ProviderPortal';
import AdminPortal from './components/AdminPortal';
import BookingModal from './components/BookingModal';
import AuthModal from './components/AuthModal';
import { api } from './services/api';

export default function App() {
  const [activeRole, setActiveRole] = useState('customer'); // 'customer', 'provider', 'admin'
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(null);

  // Authenticated user session state
  const [authenticatedUser, setAuthenticatedUser] = useState(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Fallback demo users for role switching when unauthenticated
  const demoUsers = {
    customer: { id: 'usr-cust-1', full_name: 'Alex Morgan', role: 'customer', email: 'alex@example.com', avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80' },
    provider: { id: 'usr-prov-1', full_name: 'Mario Rossi', role: 'provider', email: 'mario@plumbingpro.com', avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80' },
    admin: { id: 'usr-admin-1', full_name: 'System Admin', role: 'admin', email: 'admin@localservicefinder.com', avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80' }
  };

  // Auto-restore JWT session on boot
  useEffect(() => {
    checkCurrentSession();
  }, []);

  const checkCurrentSession = async () => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      try {
        const res = await api.getMe();
        if (res.user) {
          setAuthenticatedUser(res.user);
          if (res.user.role) {
            setActiveRole(res.user.role);
          }
        }
      } catch (err) {
        console.warn('Stored token expired or invalid:', err.message);
        localStorage.removeItem('auth_token');
      }
    }
    setIsCheckingAuth(false);
  };

  const currentUser = authenticatedUser || demoUsers[activeRole];

  const handleAuthSuccess = (user) => {
    setAuthenticatedUser(user);
    if (user.role) {
      setActiveRole(user.role);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    setAuthenticatedUser(null);
    setActiveRole('customer');
  };

  const handleRoleSwitch = (newRole) => {
    // Role authorization check: if user is logged in as a specific role
    if (authenticatedUser && authenticatedUser.role !== newRole && authenticatedUser.role !== 'admin') {
      const confirmSwitch = window.confirm(
        `You are currently logged in as a ${authenticatedUser.role.toUpperCase()}. Switching to ${newRole.toUpperCase()} view. To perform actions as ${newRole}, please sign in with a ${newRole} account.`
      );
      if (!confirmSwitch) return;
    }
    setActiveRole(newRole);
  };

  const handleOpenBooking = (category, provider = null) => {
    setSelectedCategory(category);
    setSelectedProvider(provider);
    setIsBookingOpen(true);
  };

  const handleConfirmBooking = async (bookingPayload) => {
    await api.createBooking({
      customer_id: currentUser.id,
      ...bookingPayload
    });
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Top Navbar Header */}
      <Navbar
        activeRole={activeRole}
        setActiveRole={handleRoleSwitch}
        user={currentUser}
        isAuthenticated={!!authenticatedUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Role-Based Views */}
      <main>
        {activeRole === 'customer' && (
          <CustomerPortal
            customerUser={currentUser}
            onOpenBooking={handleOpenBooking}
          />
        )}

        {activeRole === 'provider' && (
          <ProviderPortal
            providerUser={currentUser}
          />
        )}

        {activeRole === 'admin' && (
          <AdminPortal />
        )}
      </main>

      {/* Global Booking Wizard Modal */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        selectedCategory={selectedCategory}
        selectedProvider={selectedProvider}
        onConfirmBooking={handleConfirmBooking}
      />

      {/* Authentication Login / Register Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}
