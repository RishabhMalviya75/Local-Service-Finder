import React, { useState } from 'react';
import { X, Calendar, Clock, MapPin, CreditCard, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function BookingModal({
  isOpen,
  onClose,
  selectedCategory,
  selectedProvider,
  providers = [],
  onConfirmBooking
}) {
  const [addressLine, setAddressLine] = useState('350 5th Ave, New York, NY 10118');
  const [bookingType, setBookingType] = useState('on_demand'); // 'on_demand' or 'scheduled'
  const [scheduledDate, setScheduledDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [chosenProviderId, setChosenProviderId] = useState(selectedProvider ? selectedProvider.id : '');

  if (!isOpen || !selectedCategory) return null;

  const basePrice = selectedCategory.base_price || 49.00;
  const surgeMultiplier = 1.15; // sample surge multiplier
  const finalPrice = Number((basePrice * surgeMultiplier).toFixed(2));
  const depositAmount = Number((finalPrice * 0.25).toFixed(2));
  const balanceRemaining = Number((finalPrice - depositAmount).toFixed(2));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await onConfirmBooking({
        category_id: selectedCategory.id,
        provider_id: chosenProviderId || (selectedProvider ? selectedProvider.id : null),
        address_line: addressLine,
        scheduled_at: bookingType === 'scheduled' ? scheduledDate : null,
        base_price: basePrice,
        service_location: { lat: 40.7150 + (Math.random() - 0.5) * 0.02, lng: -74.0020 + (Math.random() - 0.5) * 0.02 }
      });

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

      onClose();
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.85)',
      backdropFilter: 'blur(8px)',
      zIndex: 999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '580px', padding: '24px', position: 'relative', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
        {/* Close Button */}
        <button onClick={onClose} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={22} color="#3b82f6" /> Book {selectedCategory.name}
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Upfront deposit required to reserve your provider. Balance paid upon job completion.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Service Address */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
              SERVICE ADDRESS
            </label>
            <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px 14px', gap: '10px' }}>
              <MapPin size={18} color="#3b82f6" />
              <input
                type="text"
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                required
                style={{ background: 'none', border: 'none', color: 'var(--text-primary)', width: '100%', outline: 'none', fontSize: '14px' }}
              />
            </div>
          </div>

          {/* Booking Timing */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
              WHEN DO YOU NEED THIS SERVICE?
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setBookingType('on_demand')}
                style={{
                  background: bookingType === 'on_demand' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${bookingType === 'on_demand' ? '#3b82f6' : 'var(--border-color)'}`,
                  padding: '12px',
                  borderRadius: '10px',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <div style={{ fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={16} color="#10b981" /> On-Demand Now
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Nearest provider arrives in 15–30 mins
                </div>
              </button>

              <button
                type="button"
                onClick={() => setBookingType('scheduled')}
                style={{
                  background: bookingType === 'scheduled' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${bookingType === 'scheduled' ? '#3b82f6' : 'var(--border-color)'}`,
                  padding: '12px',
                  borderRadius: '10px',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <div style={{ fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Calendar size={16} color="#8b5cf6" /> Schedule Ahead
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Pick a future date & slot
                </div>
              </button>
            </div>

            {bookingType === 'scheduled' && (
              <div style={{ marginTop: '10px' }}>
                <input
                  type="datetime-local"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid var(--border-color)',
                    color: 'white',
                    padding: '10px',
                    borderRadius: '8px'
                  }}
                />
              </div>
            )}
          </div>

          {/* Pricing Breakdown Card */}
          <div style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', marginBottom: '20px' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '10px' }}>
              TRANSPARENT PRICING SUMMARY
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
              <span>Base Service Fee</span>
              <span>${basePrice.toFixed(2)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px', color: '#f59e0b' }}>
              <span>Peak Demand Surge ({surgeMultiplier}x)</span>
              <span>+${(finalPrice - basePrice).toFixed(2)}</span>
            </div>

            <div style={{ borderTop: '1px dashed var(--border-color)', margin: '10px 0' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: '700', marginBottom: '8px' }}>
              <span>Total Estimated Price</span>
              <span>${finalPrice.toFixed(2)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#10b981', fontWeight: '600' }}>
              <span>Upfront Deposit (25%)</span>
              <span>${depositAmount.toFixed(2)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
              <span>Remaining Balance (Due after work)</span>
              <span>${balanceRemaining.toFixed(2)}</span>
            </div>
          </div>

          {/* Action Button */}
          <button type="submit" disabled={isSubmitting} className="btn-emerald" style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '15px' }}>
            <CreditCard size={18} />
            {isSubmitting ? 'Processing Payment...' : `Pay $${depositAmount.toFixed(2)} Deposit & Confirm Booking`}
          </button>
        </form>
      </div>
    </div>
  );
}
