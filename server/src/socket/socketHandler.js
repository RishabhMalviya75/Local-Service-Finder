import { store } from '../db/store.js';

export function initSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join rooms
    socket.on('join_booking_room', ({ bookingId }) => {
      if (bookingId) {
        socket.join(`booking:${bookingId}`);
        console.log(`Socket ${socket.id} joined room booking:${bookingId}`);
      }
    });

    socket.on('join_provider_room', ({ providerId }) => {
      if (providerId) {
        socket.join(`provider:${providerId}`);
        console.log(`Socket ${socket.id} joined room provider:${providerId}`);
      }
    });

    // Provider location updates (Section 2.2)
    socket.on('provider_location_update', (data) => {
      const { bookingId, providerId, lat, lng, heading, speedKmh } = data;

      // Update provider coordinates in store
      if (providerId) {
        const provider = store.providers.find(p => p.id === providerId);
        if (provider) {
          provider.lat = lat;
          provider.lng = lng;
        }
      }

      // Broadcast live marker movement and ETA to customer watching room booking:{bookingId}
      const etaMinutes = Math.max(2, Math.round(Math.random() * 12 + 3));

      if (bookingId) {
        io.to(`booking:${bookingId}`).emit('provider_location_broadcast', {
          bookingId,
          providerId,
          lat,
          lng,
          heading: heading || 0,
          speedKmh: speedKmh || 30,
          etaMinutes,
          timestamp: new Date().toISOString()
        });
      }
    });

    // Job Status Change event
    socket.on('job_status_change', (data) => {
      const { bookingId, newStatus, changedBy } = data;

      if (bookingId) {
        const booking = store.bookings.find(b => b.id === bookingId);
        if (booking) {
          booking.status = newStatus;
          booking.updated_at = new Date().toISOString();
        }

        io.to(`booking:${bookingId}`).emit('job_status_change', {
          bookingId,
          status: newStatus,
          changedBy: changedBy || 'user',
          timestamp: new Date().toISOString()
        });
      }
    });

    socket.on('disconnect', () => {
      console.log(`❌ Socket disconnected: ${socket.id}`);
    });
  });
}
