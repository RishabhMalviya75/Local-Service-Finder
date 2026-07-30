import express from 'express';
import { store } from '../db/store.js';
import { generateInvoicePDF } from '../services/invoiceGenerator.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// POST /api/v1/payments/deposit-intent
router.post('/deposit-intent', (req, res) => {
  const { booking_id, amount } = req.body;
  res.json({
    clientSecret: `pi_mock_secret_${booking_id || uuidv4().substring(0, 8)}`,
    amount: amount || 15.00,
    status: 'requires_capture'
  });
});

// POST /api/v1/payments/capture-balance
router.post('/capture-balance', (req, res) => {
  const { booking_id } = req.body;
  const booking = store.bookings.find(b => b.id === booking_id);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });

  booking.status = 'PAID';
  booking.balance_captured_at = new Date().toISOString();

  const payment = {
    id: `pay-bal-${booking.id}`,
    booking_id: booking.id,
    payment_type: 'balance',
    amount: booking.final_price - booking.deposit_amount,
    currency: 'USD',
    stripe_payment_intent_id: `pi_mock_balance_${booking.id}`,
    status: 'succeeded',
    created_at: new Date().toISOString()
  };
  store.payments.push(payment);

  res.json({ message: 'Balance captured successfully', booking, payment });
});

// POST /api/v1/payments/webhook (Signature verification mock)
router.post('/webhook', (req, res) => {
  res.json({ received: true, type: 'payment_intent.succeeded' });
});

// GET /api/v1/invoices/:bookingId - PDF download
router.get('/invoices/:bookingId', async (req, res) => {
  try {
    const booking = store.bookings.find(b => b.id === req.params.bookingId);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const customer = store.users.find(u => u.id === booking.customer_id);
    const provider = booking.provider_id ? store.providers.find(p => p.id === booking.provider_id) : null;
    const category = store.categories.find(c => c.id === booking.category_id);
    const payment = store.payments.find(p => p.booking_id === booking.id);

    const pdfBuffer = await generateInvoicePDF(booking, customer, provider, category, payment);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Invoice-${booking.id}.pdf`);
    res.send(pdfBuffer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/v1/subscriptions
router.post('/subscriptions', (req, res) => {
  const { user_id, plan_id } = req.body;
  const plan = store.subscriptions.find(s => s.id === plan_id || s.name.includes(plan_id));

  const userSub = {
    id: `usub-${uuidv4().substring(0, 8)}`,
    user_id,
    plan_id: plan ? plan.id : 1,
    stripe_subscription_id: `sub_mock_${uuidv4().substring(0, 8)}`,
    status: 'active',
    current_period_end: new Date(Date.now() + 30 * 86400000).toISOString(),
    created_at: new Date().toISOString()
  };

  store.userSubscriptions.push(userSub);

  // Upgrade provider rank/badge tier if provider plan
  const provider = store.providers.find(p => p.id === user_id);
  if (provider) {
    provider.subscription_tier = 'pro';
  }

  res.status(201).json({ message: 'Subscription activated', userSubscription: userSub, plan });
});

// POST /api/v1/reviews
router.post('/reviews', (req, res) => {
  const { booking_id, customer_id, provider_id, rating, comment } = req.body;
  if (!booking_id || !rating) {
    return res.status(400).json({ error: 'booking_id and rating required' });
  }

  const review = {
    id: `rev-${uuidv4().substring(0, 8)}`,
    booking_id,
    customer_id,
    provider_id,
    rating: Number(rating),
    comment: comment || '',
    created_at: new Date().toISOString()
  };

  store.reviews.push(review);

  // Recalculate provider average rating
  const providerReviews = store.reviews.filter(r => r.provider_id === provider_id);
  const avg = providerReviews.reduce((sum, r) => sum + r.rating, 0) / providerReviews.length;
  const provider = store.providers.find(p => p.id === provider_id);
  if (provider) {
    provider.avg_rating = Number(avg.toFixed(2));
  }

  res.status(201).json(review);
});

export default router;
