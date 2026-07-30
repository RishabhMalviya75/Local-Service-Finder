export const VALID_TRANSITIONS = {
  REQUESTED: ['ACCEPTED', 'CANCELLED'],
  ACCEPTED: ['EN_ROUTE', 'CANCELLED'],
  EN_ROUTE: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
  COMPLETED: ['PAID', 'REFUNDED'],
  PAID: ['REFUNDED'],
  CANCELLED: [],
  REFUNDED: []
};

export function canTransition(currentStatus, targetStatus) {
  const allowed = VALID_TRANSITIONS[currentStatus] || [];
  return allowed.includes(targetStatus);
}

export function validateStateTransition(booking, targetStatus) {
  if (!canTransition(booking.status, targetStatus)) {
    throw new Error(`Invalid state transition from '${booking.status}' to '${targetStatus}'. Allowed: [${(VALID_TRANSITIONS[booking.status] || []).join(', ')}]`);
  }
}
