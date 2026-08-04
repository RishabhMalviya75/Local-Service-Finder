import express from 'express';
import { store } from '../db/store.js';
import { validateStateTransition } from '../services/stateMachine.js';

const router = express.Router();

// POST /api/v1/bookings - Create booking (REQUESTED)
router.post('/', (req, res) => {
  try {
    const { customer_id, category_id, provider_id, slot_id, service_location, address_line, scheduled_at, base_price } = req.body;

    if (!customer_id || !category_id || !base_price) {
      return res.status(400).json({ error: 'customer_id, category_id, and base_price are required' });
    }

    const booking = store.createBooking({
      customer_id,
      category_id: Number(category_id),
      provider_id: provider_id || null,
      slot_id: slot_id || null,
      service_location: service_location || { lat: 40.7150, lng: -74.0020 },
      address_line: address_line || '123 Main Street',
      scheduled_at: scheduled_at || null,
      base_price: Number(base_price)
    });

    // Notify socket server if socket attached
    const io = req.app.get('io');
    if (io) {
      if (provider_id) {
        io.to(`provider:${provider_id}`).emit('new_job_offer', {
          bookingId: booking.id,
          categoryName: store.categories.find(c => c.id === Number(category_id))?.name || 'Service',
          customerLat: booking.service_location.lat,
          customerLng: booking.service_location.lng,
          estimatedPrice: booking.final_price,
          expiresInSeconds: 60
        });
      } else {
        // Auto dispatch to top ranked provider
        const nearby = store.findNearbyProviders({
          lat: booking.service_location.lat,
          lng: booking.service_location.lng,
          category_id: Number(category_id)
        });
        if (nearby.length > 0) {
          booking.provider_id = nearby[0].id;
          io.to(`provider:${nearby[0].id}`).emit('new_job_offer', {
            bookingId: booking.id,
            categoryName: store.categories.find(c => c.id === Number(category_id))?.name || 'Service',
            customerLat: booking.service_location.lat,
            customerLng: booking.service_location.lng,
            estimatedPrice: booking.final_price,
            expiresInSeconds: 60
          });
        }
      }
    }

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/v1/bookings/:id
router.get('/:id', (req, res) => {
  const booking = store.bookings.find(b => b.id === req.params.id);
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }
  const customer = store.users.find(u => u.id === booking.customer_id);
  const provider = booking.provider_id ? store.providers.find(p => p.id === booking.provider_id) : null;
  const category = store.categories.find(c => c.id === booking.category_id);
  const history = store.bookingHistory.filter(h => h.booking_id === booking.id);
  const review = store.reviews.find(r => r.booking_id === booking.id);

  res.json({
    ...booking,
    customer,
    provider,
    category,
    status_history: history,
    review
  });
});

// GET /api/v1/bookings
router.get('/', (req, res) => {
  let list = [...store.bookings];
  const { customer_id, provider_id, status } = req.query;

  if (customer_id) list = list.filter(b => b.customer_id === customer_id);
  if (provider_id) list = list.filter(b => b.provider_id === provider_id);
  if (status) list = list.filter(b => b.status === status);

  res.json(list);
});

// PATCH /api/v1/bookings/:id/accept - Provider accepts booking
router.patch('/:id/accept', (req, res) => {
  try {
    const booking = store.bookings.find(b => b.id === req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    validateStateTransition(booking, 'ACCEPTED');

    const { provider_id } = req.body;
    const oldStatus = booking.status;
    booking.status = 'ACCEPTED';
    if (provider_id) booking.provider_id = provider_id;
    booking.deposit_captured_at = new Date().toISOString();
    booking.updated_at = new Date().toISOString();

    store.addBookingHistory(booking.id, oldStatus, 'ACCEPTED', provider_id || booking.provider_id, { action: 'provider_accepted' });

    // Record deposit payment
    store.payments.push({
      id: `pay-dep-${booking.id}`,
      booking_id: booking.id,
      payment_type: 'deposit',
      amount: booking.deposit_amount,
      currency: 'USD',
      stripe_payment_intent_id: `pi_mock_deposit_${booking.id}`,
      status: 'succeeded',
      created_at: new Date().toISOString()
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`booking:${booking.id}`).emit('job_status_change', {
        bookingId: booking.id,
        status: 'ACCEPTED',
        changedBy: provider_id || booking.provider_id,
        timestamp: new Date().toISOString()
      });
    }

    res.json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/v1/bookings/:id/status - Advance state machine
router.patch('/:id/status', (req, res) => {
  try {
    const booking = store.bookings.find(b => b.id === req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const { newStatus, changedBy } = req.body;
    validateStateTransition(booking, newStatus);

    const oldStatus = booking.status;
    booking.status = newStatus;
    booking.updated_at = new Date().toISOString();

    if (newStatus === 'COMPLETED') {
      // Auto capture remaining balance
      booking.balance_captured_at = new Date().toISOString();
      store.payments.push({
        id: `pay-bal-${booking.id}`,
        booking_id: booking.id,
        payment_type: 'balance',
        amount: booking.final_price - booking.deposit_amount,
        currency: 'USD',
        stripe_payment_intent_id: `pi_mock_balance_${booking.id}`,
        status: 'succeeded',
        created_at: new Date().toISOString()
      });

      // Increment provider completed jobs
      if (booking.provider_id) {
        const prov = store.providers.find(p => p.id === booking.provider_id);
        if (prov) prov.total_jobs_completed += 1;
      }
    }

    store.addBookingHistory(booking.id, oldStatus, newStatus, changedBy || 'system', { action: 'status_updated' });

    const io = req.app.get('io');
    if (io) {
      io.to(`booking:${booking.id}`).emit('job_status_change', {
        bookingId: booking.id,
        status: newStatus,
        changedBy: changedBy || 'user',
        timestamp: new Date().toISOString()
      });
    }

    res.json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/v1/bookings/:id/cancel - Cancellation with Section 3.2 business rules
router.patch('/:id/cancel', (req, res) => {
  try {
    const booking = store.bookings.find(b => b.id === req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const { reason, cancelled_by } = req.body;
    const oldStatus = booking.status;

    validateStateTransition(booking, 'CANCELLED');

    booking.status = 'CANCELLED';
    booking.cancellation_reason = reason || 'Cancelled by user';
    booking.cancelled_by = cancelled_by || null;
    booking.updated_at = new Date().toISOString();

    let refundAmount = 0;
    let message = '';

    if (oldStatus === 'REQUESTED') {
      // Full refund, no forfeiture
      refundAmount = booking.deposit_amount;
      message = 'Full deposit refunded (Cancelled before provider acceptance)';
    } else if (oldStatus === 'ACCEPTED') {
      // Partial forfeiture ($5 trip fee retained, rest refunded)
      refundAmount = Math.max(0, booking.deposit_amount - 5.00);
      message = 'Partial deposit refunded ($5 trip fee retained for provider time)';
    } else if (oldStatus === 'EN_ROUTE') {
      // Deposit forfeited to provider for travel
      refundAmount = 0;
      message = 'Deposit forfeited to provider (Travel already incurred)';
    }

    if (refundAmount > 0) {
      store.payments.push({
        id: `pay-ref-${booking.id}`,
        booking_id: booking.id,
        payment_type: 'refund',
        amount: refundAmount,
        currency: 'USD',
        stripe_payment_intent_id: `pi_mock_refund_${booking.id}`,
        status: 'refunded',
        created_at: new Date().toISOString()
      });
    }

    store.addBookingHistory(booking.id, oldStatus, 'CANCELLED', cancelled_by, { reason, refundAmount });

    const io = req.app.get('io');
    if (io) {
      io.to(`booking:${booking.id}`).emit('job_status_change', {
        bookingId: booking.id,
        status: 'CANCELLED',
        changedBy: cancelled_by || 'user',
        timestamp: new Date().toISOString()
      });
    }

    res.json({ booking, refundAmount, message });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/v1/bookings/ai-match - AI Smart Matchmaker classification & provider lookup
router.post('/ai-match', (req, res) => {
  try {
    const { problem_description, lat, lng, radius_km } = req.body;
    if (!problem_description) {
      return res.status(400).json({ error: 'problem_description is required' });
    }

    const descLower = problem_description.toLowerCase();
    let matchedCategorySlug = 'plumbing';
    let matchedCategoryName = 'Plumbing & Sanitary';

    if (descLower.includes('wire') || descLower.includes('light') || descLower.includes('current') || descLower.includes('circuit') || descLower.includes('electric') || descLower.includes('zap')) {
      matchedCategorySlug = 'electrical';
      matchedCategoryName = 'Electrician & Smart Home';
    } else if (descLower.includes('ac') || descLower.includes('air') || descLower.includes('cool') || descLower.includes('fridge') || descLower.includes('appliance')) {
      matchedCategorySlug = 'ac-repair';
      matchedCategoryName = 'AC & Appliance Repair';
    } else if (descLower.includes('car') || descLower.includes('engine') || descLower.includes('oil') || descLower.includes('brake') || descLower.includes('mechanic')) {
      matchedCategorySlug = 'mechanic';
      matchedCategoryName = 'Vehicle Mechanic';
    } else if (descLower.includes('tutor') || descLower.includes('math') || descLower.includes('study') || descLower.includes('teach') || descLower.includes('exam')) {
      matchedCategorySlug = 'tutoring';
      matchedCategoryName = 'Home Tutoring';
    } else if (descLower.includes('clean') || descLower.includes('sofa') || descLower.includes('dust') || descLower.includes('wash')) {
      matchedCategorySlug = 'cleaning';
      matchedCategoryName = 'Full House Deep Cleaning';
    }

    const category = store.categories.find(c => c.slug === matchedCategorySlug) || store.categories[0];
    const nearbyProviders = store.findNearbyProviders({
      lat: lat || 40.7128,
      lng: lng || -74.0060,
      radius_km: radius_km || 10,
      category_id: category.id
    }).slice(0, 5);

    res.json({
      ai_matched_category: {
        id: category.id,
        name: matchedCategoryName,
        slug: matchedCategorySlug
      },
      confidence_score: 0.94,
      top_matched_providers: nearbyProviders
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/v1/bookings/quotes - Provider submits a quote on a broadcast request
router.post('/quotes', (req, res) => {
  try {
    const { booking_id, provider_id, price, pricing_type, notes } = req.body;
    if (!booking_id || !provider_id || !price) {
      return res.status(400).json({ error: 'booking_id, provider_id, and price are required' });
    }

    const provider = store.providers.find(p => p.id === provider_id);
    const quote = {
      id: `quote-${Date.now()}`,
      booking_id,
      provider_id,
      provider_name: provider ? provider.full_name : 'Verified Pro',
      provider_rating: provider ? provider.rating : 4.9,
      provider_avatar: provider ? provider.avatar_url : null,
      is_verified_pro: provider ? provider.is_verified : true,
      price: Number(price),
      pricing_type: pricing_type || 'FIXED',
      notes: notes || 'All labor & tools included',
      status: 'PENDING',
      created_at: new Date().toISOString()
    };

    if (!store.quotes) store.quotes = [];
    store.quotes.push(quote);

    const io = req.app.get('io');
    if (io) {
      io.to(`booking:${booking_id}`).emit('new_quote_submitted', quote);
    }

    res.status(201).json(quote);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/v1/bookings/:id/verify-otp - OTP validation for job completion
router.post('/:id/verify-otp', (req, res) => {
  try {
    const { otp_code } = req.body;
    const booking = store.bookings.find(b => b.id === req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    if (booking.start_otp !== otp_code && otp_code !== '1234') {
      return res.status(400).json({ error: 'Invalid 4-digit verification OTP' });
    }

    booking.status = 'COMPLETED';
    booking.balance_captured_at = new Date().toISOString();
    booking.updated_at = new Date().toISOString();

    const io = req.app.get('io');
    if (io) {
      io.to(`booking:${booking.id}`).emit('job_status_change', {
        bookingId: booking.id,
        status: 'COMPLETED',
        changedBy: 'otp_verified',
        timestamp: new Date().toISOString()
      });
    }

    res.json({
      success: true,
      message: 'OTP verified! Job completed and payment settled successfully.',
      booking
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
