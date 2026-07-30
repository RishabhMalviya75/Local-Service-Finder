import React, { useState } from 'react';
import { X, Calendar, Clock, MapPin, CreditCard, ShieldCheck, CheckCircle, ThumbsUp, Sparkles, Check } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function BookingModal({
  isOpen,
  onClose,
  selectedCategory,
  selectedProvider,
  onConfirmBooking
}) {
  const [addressLine, setAddressLine] = useState('350 5th Ave, New York, NY 10118');
  const [bookingType, setBookingType] = useState('on_demand'); // 'on_demand' or 'scheduled'
  
  // Date and Time Slot Picker states (matching reference UI kit)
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
        scheduled_at: bookingType === 'scheduled' ? `${selectedDate} at ${selectedTimeSlot}` : 'Instant On-Demand',
        base_price: basePrice,
        service_location: { lat: 40.7150 + (Math.random() - 0.5) * 0.02, lng: -74.0020 + (Math.random() - 0.5) * 0.02 }
      };

      await onConfirmBooking(payload);

      setConfirmedBookingData({
        categoryName: selectedCategory.name,
        providerName: selectedProvider ? selectedProvider.full_name : 'Assigned Provider',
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
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(17, 24, 39, 0.65)',
      backdropFilter: 'blur(6px)',
      zIndex: 999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      
      {/* SUCCESS CONFIRMATION MODAL (Matching Reference UI Kit) */}
      {isSuccess ? (
        <div className="glass-panel" style={{
          width: '100%',
          maxWidth: '440px',
          padding: '36px 28px',
          textAlign: 'center',
          background: '#FFFFFF',
          borderRadius: '24px',
          boxShadow: '0 20px 50px rgba(0,204,150,0.2)',
          position: 'relative'
        }}>
          <button onClick={handleModalClose} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer' }}>
            <X size={20} />
          </button>

          {/* Green Thumbs Up / Checkmark Badge */}
          <div style={{
            background: 'linear-gradient(135deg, #00CC96 0%, #059669 100%)',
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            boxShadow: '0 10px 25px rgba(0, 204, 150, 0.35)'
          }}>
            <ThumbsUp size={42} color="white" />
          </div>

          <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#111827', marginBottom: '8px' }}>
            Thank You !
          </h2>
          <p style={{ fontSize: '15px', color: '#059669', fontWeight: '700', marginBottom: '20px' }}>
            Your Booking is Successful!
          </p>

          <div style={{ background: '#F4F9F7', borderRadius: '16px', padding: '16px', marginBottom: '24px', border: '1px solid #E6F7F2', textAlign: 'left' }}>
            <div style={{ fontSize: '12px', color: '#6B7280', fontWeight: '700', textTransform: 'uppercase', marginBottom: '8px' }}>
              BOOKING CONFIRMATION SUMMARY
            </div>
            
            <div style={{ fontSize: '14px', fontWeight: '800', color: '#111827', marginBottom: '4px' }}>
              {confirmedBookingData?.categoryName}
            </div>
            <div style={{ fontSize: '13px', color: '#4B5563', marginBottom: '8px' }}>
              Provider: <strong>{confirmedBookingData?.providerName}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#4B5563', paddingTop: '8px', borderTop: '1px dashed #D1D5DB' }}>
              <span>Scheduled Date:</span>
              <span style={{ fontWeight: '700', color: '#111827' }}>{confirmedBookingData?.date} ({confirmedBookingData?.time})</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#059669', fontWeight: '700', marginTop: '6px' }}>
              <span>Deposit Paid:</span>
              <span>${confirmedBookingData?.depositPaid.toFixed(2)}</span>
            </div>
          </div>

          <button onClick={handleModalClose} className="btn-emerald" style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '16px' }}>
            <Check size={18} /> Done
          </button>
        </div>
      ) : (

        /* BOOKING FORM MODAL WITH DATE/TIME SLOT PICKER */
        <div className="glass-panel" style={{
          width: '100%',
          maxWidth: '560px',
          padding: '28px',
          position: 'relative',
          background: '#FFFFFF',
          borderRadius: '24px'
        }}>
          {/* Close Button */}
          <button onClick={onClose} style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer' }}>
            <X size={20} />
          </button>

          {/* Modal Header */}
          <div style={{ marginBottom: '20px' }}>
            <span className="badge-verified" style={{ marginBottom: '6px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <ShieldCheck size={13} /> INSTANT SERVICE RESERVATION
            </span>
            <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#111827', marginTop: '4px' }}>
              Book {selectedCategory.name}
            </h2>
            <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '2px' }}>
              Select your preferred date & time slot for service arrival.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            
            {/* Service Address Input */}
            <div style={{ marginBottom: '18px' }}>
              <label style={{ fontSize: '12px', fontWeight: '800', color: '#4B5563', display: 'block', marginBottom: '6px' }}>
                SERVICE LOCATION ADDRESS
              </label>
              <div style={{ display: 'flex', alignItems: 'center', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '12px 14px', gap: '10px' }}>
                <MapPin size={18} color="#00CC96" />
                <input
                  type="text"
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  required
                  style={{ background: 'none', border: 'none', color: '#111827', width: '100%', outline: 'none', fontSize: '14px', fontWeight: '600' }}
                />
              </div>
            </div>

            {/* Select Date Horizontal Pills (Matching Reference UI Kit) */}
            <div style={{ marginBottom: '18px' }}>
              <label style={{ fontSize: '12px', fontWeight: '800', color: '#4B5563', display: 'block', marginBottom: '8px' }}>
                SELECT DATE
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

            {/* Select Time Slot Chips (Matching Reference UI Kit) */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '12px', fontWeight: '800', color: '#4B5563', display: 'block', marginBottom: '8px' }}>
                AVAILABLE TIME SLOTS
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
            <div style={{ background: '#F4F9F7', border: '1px solid #E6F7F2', borderRadius: '16px', padding: '16px', marginBottom: '22px' }}>
              <div style={{ fontSize: '11px', fontWeight: '800', color: '#059669', textTransform: 'uppercase', marginBottom: '8px' }}>
                UPFRONT TRANSPARENT FARE BREAKDOWN
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#4B5563', marginBottom: '4px' }}>
                <span>Base Service Rate</span>
                <span style={{ fontWeight: '700', color: '#111827' }}>${basePrice.toFixed(2)}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#D97706', marginBottom: '6px' }}>
                <span>Surge & Dispatch Adjustment ({surgeMultiplier}x)</span>
                <span style={{ fontWeight: '700' }}>+${(finalPrice - basePrice).toFixed(2)}</span>
              </div>

              <div style={{ borderTop: '1px dashed #CBD5E1', margin: '8px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: '800', color: '#111827', marginBottom: '4px' }}>
                <span>Total Estimated Cost</span>
                <span>${finalPrice.toFixed(2)}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#059669', fontWeight: '800' }}>
                <span>Upfront Security Deposit (25%)</span>
                <span>${depositAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Action Submit Button */}
            <button type="submit" disabled={isSubmitting} className="btn-emerald" style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '15px' }}>
              <CreditCard size={18} />
              {isSubmitting ? 'Processing Payment...' : `Pay $${depositAmount.toFixed(2)} Deposit & Confirm Booking`}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
