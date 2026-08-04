import React, { useState } from 'react';
import { X, Calendar, Clock, MapPin, CreditCard, ShieldCheck, CheckCircle, ThumbsUp, Sparkles, Check, Shield } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function BookingModal({
  isOpen,
  onClose,
  selectedCategory,
  selectedProvider,
  onConfirmBooking
}) {
  const [addressLine, setAddressLine] = useState('350 5th Ave, New York, NY 10118');
  const [bookingType, setBookingType] = useState('on_demand');
  
  // Date and Time Slot Picker states
  const [selectedDate, setSelectedDate] = useState('Today, 23 Feb');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('10:00 AM');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [confirmedBookingData, setConfirmedBookingData] = useState(null);

  if (!isOpen || !selectedCategory) return null;

  const basePrice = selectedCategory.base_price || 49.00;
  const surgeMultiplier = 1.15;
  const finalPrice = Number((basePrice * surgeMultiplier).toFixed(2));
  const depositAmount = Number((finalPrice * 0.25).toFixed(2));
  const balanceRemaining = Number((finalPrice - depositAmount).toFixed(2));

  const availableDates = [
    { label: 'Today, 23 Feb', dateStr: '2026-02-23' },
    { label: 'Tomorrow, 24 Feb', dateStr: '2026-02-24' },
    { label: 'Wed, 25 Feb', dateStr: '2026-02-25' },
    { label: 'Thu, 26 Feb', dateStr: '2026-02-26' }
  ];

  const availableSlots = [
    '09:00 AM', '10:00 AM', '11:30 AM',
    '02:00 PM', '03:30 PM', '05:00 PM', '06:30 PM'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        category_id: selectedCategory.id,
        provider_id: selectedProvider ? selectedProvider.id : null,
        address_line: addressLine,
        scheduled_at: bookingType === 'scheduled' ? `${selectedDate} at ${selectedTimeSlot}` : 'Instant On-Demand (15 min dispatch)',
        base_price: basePrice,
        service_location: { lat: 40.7150 + (Math.random() - 0.5) * 0.02, lng: -74.0020 + (Math.random() - 0.5) * 0.02 }
      };

      await onConfirmBooking(payload);

      setConfirmedBookingData({
        categoryName: selectedCategory.name,
        providerName: selectedProvider ? selectedProvider.full_name : 'Assigned Urban Partner',
        date: selectedDate,
        time: selectedTimeSlot,
        depositPaid: depositAmount,
        totalPrice: finalPrice
      });

      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 }
      });

      setIsSuccess(true);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleModalClose = () => {
    setIsSuccess(false);
    onClose();
  };

  return (
    <div className="modal-overlay">
      
      {/* SUCCESS CONFIRMATION DIALOG */}
      {isSuccess ? (
        <div className="modal-content" style={{
          width: '100%',
          maxWidth: '450px',
          padding: '36px 28px',
          textAlign: 'center',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-xl)',
          position: 'relative'
        }}>
          <button onClick={handleModalClose} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>

          {/* Simple Success Icon */}
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: 'var(--radius-pill)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            background: 'var(--bg-primary)',
            color: 'var(--color-success)'
          }}>
            <CheckCircle size={36} />
          </div>

          <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px', letterSpacing: '-0.02em' }}>
            Booking Confirmed!
          </h2>
          <p style={{ fontSize: '15px', color: 'var(--text-secondary)', fontWeight: '400', marginBottom: '24px' }}>
            Your booking has been confirmed.
          </p>

          <div style={{ background: 'var(--bg-primary)', borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: '24px', border: '1px solid var(--border-color)', textAlign: 'left' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '12px' }}>
              Booking details
            </div>
            
            <div style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px' }}>
              {confirmedBookingData?.categoryName}
            </div>
            <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Partner: <strong style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{confirmedBookingData?.providerName}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-secondary)', paddingTop: '12px', borderTop: '1px solid var(--border-color)' }}>
              <span>Slot:</span>
              <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{confirmedBookingData?.date} ({confirmedBookingData?.time})</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-primary)', fontWeight: '600', marginTop: '8px' }}>
              <span>Deposit Paid:</span>
              <span>${confirmedBookingData?.depositPaid.toFixed(2)}</span>
            </div>
          </div>

          <button onClick={handleModalClose} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '16px', fontWeight: '500', borderRadius: 'var(--radius-md)', background: 'var(--accent-primary)', color: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Check size={18} /> Done
          </button>
        </div>
      ) : (

        /* BOOKING FORM MODAL */
        <div className="modal-content" style={{
          width: '100%',
          maxWidth: '560px',
          padding: '32px',
          position: 'relative',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-xl)'
        }}>
          {/* Close Button */}
          <button onClick={onClose} style={{ position: 'absolute', top: '24px', right: '24px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>

          {/* Modal Header */}
          <div style={{ marginBottom: '24px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '500', color: 'var(--text-secondary)', background: 'var(--bg-primary)', padding: '6px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', marginBottom: '16px' }}>
              <Shield size={14} /> 30-Day Money-Back Warranty Included
            </span>
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '4px', letterSpacing: '-0.02em', marginBottom: '8px' }}>
              Book {selectedCategory.name}
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '2px', fontWeight: '400' }}>
              Select location and time slot for technician arrival.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            
            {/* Service Address Input */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
                Service location address
              </label>
              <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '12px 14px', gap: '10px' }}>
                <MapPin size={18} color="var(--accent-primary)" />
                <input
                  type="text"
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  required
                  style={{ background: 'none', border: 'none', color: 'var(--text-primary)', width: '100%', outline: 'none', fontSize: '14px', fontWeight: '400' }}
                />
              </div>
            </div>

            {/* Select Date Horizontal Pills */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
                Select date
              </label>
              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
                {availableDates.map(item => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setSelectedDate(item.label)}
                    className={`date-pill ${selectedDate === item.label ? 'selected' : ''}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Select Time Slot Chips */}
            <div style={{ marginBottom: '28px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
                Available time slots
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                {availableSlots.map(slot => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedTimeSlot(slot)}
                    className={`slot-chip ${selectedTimeSlot === slot ? 'selected' : ''}`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Pricing Summary Card */}
            <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: '28px' }}>
              <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '16px' }}>
                Price summary
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
                <span>Standard labor rate</span>
                <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>${basePrice.toFixed(2)}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--color-warning)', marginBottom: '14px' }}>
                <span>Peak pricing ({surgeMultiplier}x)</span>
                <span style={{ fontWeight: '500' }}>+${(finalPrice - basePrice).toFixed(2)}</span>
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', margin: '14px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '8px' }}>
                <span>Total estimated cost</span>
                <span>${finalPrice.toFixed(2)}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                <span>Upfront deposit (25%)</span>
                <span style={{ color: 'var(--color-success)' }}>${depositAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Action Submit Button */}
            <button 
              type="submit" 
              disabled={isSubmitting} 
              className="btn-primary" 
              style={{ 
                width: '100%', 
                justifyContent: 'center', 
                padding: '14px', 
                fontSize: '15px',
                fontWeight: '500',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'var(--accent-primary)',
                color: '#fff',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <CreditCard size={18} />
              {isSubmitting ? 'Processing payment...' : 'Confirm & pay deposit'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
