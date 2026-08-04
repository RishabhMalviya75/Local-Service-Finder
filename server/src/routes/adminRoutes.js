import express from 'express';
import { store } from '../db/store.js';
import { authenticateToken, requireRole, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/v1/admin/categories - Publicly accessible categories list
router.get('/categories', (req, res) => {
  res.json(store.categories);
});

// All following admin endpoints require valid JWT & 'admin' role
router.use(authenticateToken, requireRole('admin'));

// GET /api/v1/admin/analytics/overview
router.get('/analytics/overview', (req, res) => {
  const totalBookings = store.bookings.length;
  const completedBookings = store.bookings.filter(b => b.status === 'COMPLETED' || b.status === 'PAID').length;
  const totalGMV = store.bookings.reduce((sum, b) => sum + (b.final_price || b.base_price), 0);
  const activeProviders = store.providers.filter(p => p.is_online).length;
  const totalProviders = store.providers.length;
  const totalCustomers = store.users.filter(u => u.role === 'customer').length;
  const completionRate = totalBookings > 0 ? Number(((completedBookings / totalBookings) * 100).toFixed(1)) : 100;

  res.json({
    total_gmv: Number(totalGMV.toFixed(2)),
    total_bookings: totalBookings,
    completed_bookings: completedBookings,
    completion_rate_pct: completionRate,
    active_providers: activeProviders,
    total_providers: totalProviders,
    total_customers: totalCustomers,
    pending_verifications: store.providerDocuments.filter(d => d.status === 'pending').length
  });
});

// GET /api/v1/admin/disputes
router.get('/disputes', (req, res) => {
  const disputedBookings = store.bookings.filter(b => b.cancellation_reason || b.status === 'CANCELLED');
  res.json(disputedBookings);
});

// PATCH /api/v1/admin/providers/:id/status - Approve or reject provider verification
router.patch('/providers/:id/status', (req, res) => {
  const provider = store.providers.find(p => p.id === req.params.id);
  if (!provider) return res.status(404).json({ error: 'Provider not found' });

  const { status } = req.body; // 'approved', 'rejected', 'in_review'
  provider.verification_status = status;

  // Update associated provider documents status
  store.providerDocuments.filter(d => d.provider_id === req.params.id).forEach(d => {
    d.status = status;
  });

  res.json({ message: `Provider status updated to ${status}`, provider });
});

// POST /api/v1/admin/surge - Define surge window
router.post('/surge', (req, res) => {
  const { category_id, multiplier, hours = 2 } = req.body;
  const surgeWindow = {
    id: store.surgeWindows.length + 1,
    category_id: category_id ? Number(category_id) : null,
    multiplier: Number(multiplier) || 1.25,
    starts_at: new Date().toISOString(),
    ends_at: new Date(Date.now() + hours * 3600000).toISOString()
  };
  store.surgeWindows.push(surgeWindow);

  res.status(201).json({ message: 'Surge pricing window activated', surgeWindow });
});

export default router;
