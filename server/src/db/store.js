import { initialData } from './seedData.js';
import { v4 as uuidv4 } from 'uuid';

class InMemoryStore {
  constructor() {
    this.users = [...initialData.users];
    this.categories = [...initialData.categories];
    this.providers = [...initialData.providers];
    this.providerDocuments = [...initialData.providerDocuments];
    this.slots = [...initialData.slots];
    this.bookings = [...initialData.bookings];
    this.reviews = [...initialData.reviews];
    this.payments = [];
    this.invoices = [];
    this.bookingHistory = [];
    this.subscriptions = [...initialData.subscriptions];
    this.userSubscriptions = [];
    this.surgeWindows = [];
  }

  // Calculate distance between two lat/lng in meters (Haversine)
  getDistanceMeters(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // metres
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  // Section 3.1 Spatial Search Query implementation
  findNearbyProviders({ lat, lng, category_id, radius_km = 15, requested_start, requested_end }) {
    const radiusMeters = radius_km * 1000;
    const categoryIdNum = Number(category_id);

    const candidateProviders = this.providers.filter(p => {
      if (!p.is_online) return false;
      if (p.verification_status !== 'approved') return false;
      if (categoryIdNum && !p.categories.includes(categoryIdNum)) return false;

      const distance = this.getDistanceMeters(lat, lng, p.lat, p.lng);
      return distance <= radiusMeters;
    });

    // Filter by slot availability if requested_start is provided
    const availabilityFiltered = candidateProviders.filter(p => {
      if (!requested_start) return true; // on-demand request
      return this.slots.some(s => 
        s.provider_id === p.id &&
        !s.is_booked &&
        new Date(s.slot_start) <= new Date(requested_start) &&
        new Date(s.slot_end) >= new Date(requested_end)
      );
    });

    // Compute composite rank score matching PRD Section 3.1 formula
    const ranked = availabilityFiltered.map(p => {
      const distanceMeters = this.getDistanceMeters(lat, lng, p.lat, p.lng);
      const distanceKm = distanceMeters / 1000;

      let tierMultiplier = 0.2;
      if (p.subscription_tier === 'pro') tierMultiplier = 1.0;
      else if (p.subscription_tier === 'verified') tierMultiplier = 0.6;

      const proximityWeight = (1.0 / (1.0 + distanceKm)) * 0.5;
      const ratingWeight = (p.avg_rating / 5.0) * 0.3;
      const tierWeight = tierMultiplier * 0.2;

      const rankScore = proximityWeight + ratingWeight + tierWeight;

      return {
        ...p,
        distance_km: Number(distanceKm.toFixed(2)),
        rank_score: Number(rankScore.toFixed(4))
      };
    });

    return ranked.sort((a, b) => b.rank_score - a.rank_score);
  }

  // Booking State Transitions & Slot Locking
  createBooking({ customer_id, category_id, provider_id, slot_id, service_location, address_line, scheduled_at, base_price }) {
    // Determine surge multiplier if active
    const activeSurge = this.surgeWindows.find(sw => 
      sw.category_id === category_id &&
      new Date(sw.starts_at) <= new Date() &&
      new Date(sw.ends_at) >= new Date()
    );
    const surge_multiplier = activeSurge ? activeSurge.multiplier : 1.0;
    const final_price = Number((base_price * surge_multiplier).toFixed(2));
    const deposit_amount = Number((final_price * 0.25).toFixed(2)); // 25% deposit

    const booking = {
      id: `bk-${uuidv4().substring(0, 8)}`,
      customer_id,
      provider_id: provider_id || null,
      category_id,
      slot_id: slot_id || null,
      status: "REQUESTED",
      service_location,
      address_line,
      scheduled_at,
      base_price,
      surge_multiplier,
      final_price,
      deposit_amount,
      deposit_captured_at: null,
      balance_captured_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    if (slot_id) {
      const slot = this.slots.find(s => s.id === slot_id);
      if (slot) {
        slot.is_booked = true;
        slot.booking_id = booking.id;
      }
    }

    this.bookings.unshift(booking);
    this.addBookingHistory(booking.id, null, "REQUESTED", customer_id, { action: "booking_created" });

    return booking;
  }

  addBookingHistory(booking_id, from_status, to_status, changed_by, metadata = {}) {
    this.bookingHistory.push({
      id: this.bookingHistory.length + 1,
      booking_id,
      from_status,
      to_status,
      changed_by,
      changed_at: new Date().toISOString(),
      metadata
    });
  }
}

export const store = new InMemoryStore();
