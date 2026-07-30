export const initialData = {
  users: [
    {
      id: "usr-cust-1",
      email: "alex@example.com",
      phone: "+15550192831",
      password_hash: "$2a$10$X8/X6p3N0vQZq.Z3XyZ0u.1gq7i.X/X6p3N0vQZq.Z3XyZ0u.",
      role: "customer",
      full_name: "Alex Morgan",
      avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      is_active: true,
      is_email_verified: true,
      created_at: new Date().toISOString()
    },
    {
      id: "usr-prov-1",
      email: "mario@plumbingpro.com",
      phone: "+15550192832",
      password_hash: "$2a$10$X8/X6p3N0vQZq.Z3XyZ0u.1gq7i.X/X6p3N0vQZq.Z3XyZ0u.",
      role: "provider",
      full_name: "Mario Rossi",
      avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      is_active: true,
      is_email_verified: true,
      created_at: new Date().toISOString()
    },
    {
      id: "usr-prov-2",
      email: "sarah@sparkfix.com",
      phone: "+15550192833",
      password_hash: "$2a$10$X8/X6p3N0vQZq.Z3XyZ0u.1gq7i.X/X6p3N0vQZq.Z3XyZ0u.",
      role: "provider",
      full_name: "Sarah Jenkins",
      avatar_url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
      is_active: true,
      is_email_verified: true,
      created_at: new Date().toISOString()
    },
    {
      id: "usr-prov-3",
      email: "david@cleanlife.com",
      phone: "+15550192834",
      password_hash: "$2a$10$X8/X6p3N0vQZq.Z3XyZ0u.1gq7i.X/X6p3N0vQZq.Z3XyZ0u.",
      role: "provider",
      full_name: "David Kim",
      avatar_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
      is_active: true,
      is_email_verified: true,
      created_at: new Date().toISOString()
    },
    {
      id: "usr-admin-1",
      email: "admin@localservicefinder.com",
      phone: "+15550000000",
      password_hash: "$2a$10$X8/X6p3N0vQZq.Z3XyZ0u.1gq7i.X/X6p3N0vQZq.Z3XyZ0u.",
      role: "admin",
      full_name: "System Admin",
      avatar_url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80",
      is_active: true,
      is_email_verified: true,
      created_at: new Date().toISOString()
    }
  ],
  categories: [
    {
      id: 1,
      name: "Plumbing Services",
      slug: "plumbing",
      base_price: 49.00,
      icon_url: "Wrench",
      is_active: true,
      description: "Pipe leak fixes, tap repairs, drain cleaning, water heater setup"
    },
    {
      id: 2,
      name: "Electrical Work",
      slug: "electrical",
      base_price: 59.00,
      icon_url: "Zap",
      is_active: true,
      description: "Wiring, switchboard replacement, short circuit detection & ceiling lights"
    },
    {
      id: 3,
      name: "Deep Home Cleaning",
      slug: "cleaning",
      base_price: 79.00,
      icon_url: "Sparkles",
      is_active: true,
      description: "Full apartment deep sanitization, sofa cleaning & kitchen degreasing"
    },
    {
      id: 4,
      name: "AC Repair & Servicing",
      slug: "ac-repair",
      base_price: 69.00,
      icon_url: "Wind",
      is_active: true,
      description: "Filter washing, gas refilling, cooling inspection & noise diagnosis"
    },
    {
      id: 5,
      name: "Carpentry & Assembly",
      slug: "carpentry",
      base_price: 55.00,
      icon_url: "Hammer",
      is_active: true,
      description: "Furniture assembly, door lock fixing, cabinet installation & wood polish"
    }
  ],
  providers: [
    {
      id: "usr-prov-1",
      full_name: "Mario Rossi",
      email: "mario@plumbingpro.com",
      phone: "+15550192832",
      bio: "Master plumber with 12+ years experience solving residential and commercial pipe leaks.",
      years_experience: 12,
      verification_status: "approved",
      subscription_tier: "pro",
      avg_rating: 4.9,
      total_jobs_completed: 142,
      lat: 40.7128,
      lng: -74.0060,
      is_online: true,
      stripe_connect_account_id: "acct_1MockStripeMario",
      categories: [1, 5]
    },
    {
      id: "usr-prov-2",
      full_name: "Sarah Jenkins",
      email: "sarah@sparkfix.com",
      phone: "+15550192833",
      bio: "Certified electrician specializing in safety inspections, smart home switches & emergency wiring.",
      years_experience: 8,
      verification_status: "approved",
      subscription_tier: "verified",
      avg_rating: 4.8,
      total_jobs_completed: 98,
      lat: 40.7200,
      lng: -73.9950,
      is_online: true,
      stripe_connect_account_id: "acct_1MockStripeSarah",
      categories: [2, 4]
    },
    {
      id: "usr-prov-3",
      full_name: "David Kim",
      email: "david@cleanlife.com",
      phone: "+15550192834",
      bio: "Eco-friendly deep cleaning expert. Uses non-toxic chemicals for kitchen, bathroom & upholstery.",
      years_experience: 5,
      verification_status: "approved",
      subscription_tier: "free",
      avg_rating: 4.7,
      total_jobs_completed: 64,
      lat: 40.7300,
      lng: -73.9850,
      is_online: true,
      stripe_connect_account_id: "acct_1MockStripeDavid",
      categories: [3]
    }
  ],
  providerDocuments: [
    {
      id: "doc-1",
      provider_id: "usr-prov-1",
      doc_type: "license",
      file_url: "https://example.com/docs/mario_license.pdf",
      status: "approved",
      uploaded_at: new Date(Date.now() - 864000000).toISOString()
    },
    {
      id: "doc-2",
      provider_id: "usr-prov-2",
      doc_type: "background_check",
      file_url: "https://example.com/docs/sarah_bg.pdf",
      status: "approved",
      uploaded_at: new Date(Date.now() - 432000000).toISOString()
    }
  ],
  slots: [
    {
      id: "slot-1",
      provider_id: "usr-prov-1",
      slot_start: new Date(Date.now() + 3600000 * 2).toISOString(),
      slot_end: new Date(Date.now() + 3600000 * 4).toISOString(),
      is_booked: false
    },
    {
      id: "slot-2",
      provider_id: "usr-prov-1",
      slot_start: new Date(Date.now() + 3600000 * 24).toISOString(),
      slot_end: new Date(Date.now() + 3600000 * 26).toISOString(),
      is_booked: false
    },
    {
      id: "slot-3",
      provider_id: "usr-prov-2",
      slot_start: new Date(Date.now() + 3600000 * 3).toISOString(),
      slot_end: new Date(Date.now() + 3600000 * 5).toISOString(),
      is_booked: false
    }
  ],
  bookings: [
    {
      id: "bk-1001",
      customer_id: "usr-cust-1",
      provider_id: "usr-prov-1",
      category_id: 1,
      slot_id: null,
      status: "ACCEPTED",
      service_location: { lat: 40.7150, lng: -74.0020 },
      address_line: "350 5th Ave, New York, NY 10118",
      scheduled_at: null,
      base_price: 49.00,
      surge_multiplier: 1.15,
      final_price: 56.35,
      deposit_amount: 15.00,
      deposit_captured_at: new Date(Date.now() - 3600000).toISOString(),
      balance_captured_at: null,
      created_at: new Date(Date.now() - 3600000).toISOString(),
      updated_at: new Date(Date.now() - 1800000).toISOString()
    }
  ],
  reviews: [
    {
      id: "rev-1",
      booking_id: "bk-1000-prev",
      customer_id: "usr-cust-1",
      provider_id: "usr-prov-1",
      rating: 5,
      comment: "Mario fixed our kitchen sink leak in under 30 minutes! Punctual and super clean.",
      created_at: new Date(Date.now() - 86400000).toISOString()
    }
  ],
  subscriptions: [
    {
      id: "sub-plan-1",
      name: "Monthly Home Care Pro",
      price: 29.99,
      owner_type: "customer",
      benefits: { jobs_included: 4, priority_matching: true }
    },
    {
      id: "sub-plan-2",
      name: "Verified Pro Provider Badge",
      price: 49.99,
      owner_type: "provider",
      benefits: { rank_boost: true, priority_leads: true }
    }
  ]
};
