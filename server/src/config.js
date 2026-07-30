import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  jwtSecret: process.env.JWT_SECRET || 'local-service-finder-super-secret-key-2026',
  jwtExpiresIn: '24h',
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || 'sk_test_mock_stripe_key',
  // Proximity algorithm weights
  weights: {
    proximity: 0.5,
    rating: 0.3,
    tier: 0.2
  },
  tierBoost: {
    pro: 1.0,
    verified: 0.6,
    free: 0.2
  }
};
