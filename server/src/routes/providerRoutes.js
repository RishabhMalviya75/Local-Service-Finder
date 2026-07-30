import express from 'express';
import { store } from '../db/store.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// GET /api/v1/providers/nearby (Section 3.1 Spatial Search Query)
router.get('/nearby', (req, res) => {
  try {
    const lat = parseFloat(req.query.lat) || 40.7128;
    const lng = parseFloat(req.query.lng) || -74.0060;
    const category_id = req.query.category_id ? Number(req.query.category_id) : null;
    const radius_km = parseFloat(req.query.radius_km) || 15;
    const requested_start = req.query.requested_start || null;
    const requested_end = req.query.requested_end || null;

    const rankedProviders = store.findNearbyProviders({
      lat,
      lng,
      category_id,
      radius_km,
      requested_start,
      requested_end
    });

    res.json({
      count: rankedProviders.length,
      search_center: { lat, lng },
      radius_km,
      providers: rankedProviders
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/v1/providers/:id
router.get('/:id', (req, res) => {
  const provider = store.providers.find(p => p.id === req.params.id);
  if (!provider) {
    return res.status(404).json({ error: 'Provider not found' });
  }
  const reviews = store.reviews.filter(r => r.provider_id === req.params.id);
  const slots = store.slots.filter(s => s.provider_id === req.params.id && !s.is_booked);
  const docs = store.providerDocuments.filter(d => d.provider_id === req.params.id);

  res.json({
    ...provider,
    reviews,
    available_slots: slots,
    documents: docs
  });
});

// POST /api/v1/providers/:id/documents (Upload verification doc)
router.post('/:id/documents', (req, res) => {
  const { doc_type, file_url } = req.body;
  const doc = {
    id: `doc-${uuidv4().substring(0, 8)}`,
    provider_id: req.params.id,
    doc_type: doc_type || 'license',
    file_url: file_url || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=400&q=80',
    status: 'pending',
    uploaded_at: new Date().toISOString()
  };
  store.providerDocuments.push(doc);

  // Update provider status to in_review if pending
  const provider = store.providers.find(p => p.id === req.params.id);
  if (provider && provider.verification_status === 'pending') {
    provider.verification_status = 'in_review';
  }

  res.status(201).json({ message: 'Document uploaded successfully', document: doc });
});

// GET /api/v1/providers/:id/slots
router.get('/:id/slots', (req, res) => {
  const slots = store.slots.filter(s => s.provider_id === req.params.id);
  res.json(slots);
});

// POST /api/v1/providers/:id/slots
router.post('/:id/slots', (req, res) => {
  const { slot_start, slot_end } = req.body;
  if (!slot_start || !slot_end) {
    return res.status(400).json({ error: 'slot_start and slot_end required' });
  }
  const newSlot = {
    id: `slot-${uuidv4().substring(0, 8)}`,
    provider_id: req.params.id,
    slot_start,
    slot_end,
    is_booked: false,
    created_at: new Date().toISOString()
  };
  store.slots.push(newSlot);
  res.status(201).json(newSlot);
});

// PATCH /api/v1/providers/:id/online Toggle online/offline status
router.patch('/:id/online', (req, res) => {
  const provider = store.providers.find(p => p.id === req.params.id);
  if (!provider) {
    return res.status(404).json({ error: 'Provider not found' });
  }
  const { is_online } = req.body;
  provider.is_online = is_online !== undefined ? Boolean(is_online) : !provider.is_online;
  res.json({ message: `Provider is now ${provider.is_online ? 'ONLINE' : 'OFFLINE'}`, is_online: provider.is_online });
});

export default router;
