import React, { useState } from 'react';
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

  // Authenticated user state
  const [authenticatedUser, setAuthenticatedUser] = useState(null);

  // Fallback demo user if not logged in
  const demoUsers = {
    customer: { id: 'usr-cust-1', full_name: 'Alex Morgan', role: 'customer', email: 'alex@example.com', avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80' },
    provider: { id: 'usr-prov-1', full_name: 'Mario Rossi', role: 'provider', email: 'mario@plumbingpro.com', avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80' },
    admin: { id: 'usr-admin-1', full_name: 'System Admin', role: 'admin', email: 'admin@localservicefinder.com', avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80' }
  };

  const currentUser = authenticatedUser || demoUsers[activeRole];

  const handleAuthSuccess = (user) => {
    setAuthenticatedUser(user);
    if (user.role) {
      setActiveRole(user.role);
    }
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
        setActiveRole={setActiveRole}
        user={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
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
