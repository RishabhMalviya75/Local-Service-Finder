// User & Auth Types
export type UserRole = 'CUSTOMER' | 'PROVIDER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: string;
}

export interface CustomerProfile {
  userId: string;
  address?: string;
  defaultRadiusKm: number;
}

export interface ProviderProfile {
  userId: string;
  isAvailable: boolean;
  travelRadiusKm: number;
  rating: number;
  totalReviews: number;
  isVerified: boolean;
  skills: string[];
  bio?: string;
  portfolioImages: string[];
}

export interface ProviderLocation {
  providerId: string;
  latitude: number;
  longitude: number;
  lastUpdated: string;
}

// Category & Service Types
export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
  bgTint: string; // e.g. '#E0F2FE' for pastel sky blue
  description: string;
}

// Broadcast Request & Quote Types
export type BroadcastRequestStatus = 'OPEN' | 'ACCEPTED' | 'COMPLETED' | 'CANCELLED';

export interface BroadcastRequest {
  id: string;
  customerId: string;
  categoryId: string;
  categoryName?: string;
  description: string;
  photoUrls: string[];
  audioUrl?: string;
  radiusKm: number;
  latitude: number;
  longitude: number;
  status: BroadcastRequestStatus;
  createdAt: string;
  quotesCount?: number;
}

export type PricingType = 'FIXED' | 'HOURLY';
export type QuoteStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface Quote {
  id: string;
  requestId: string;
  providerId: string;
  providerName?: string;
  providerRating?: number;
  providerAvatar?: string;
  isVerifiedPro?: boolean;
  price: number;
  pricingType: PricingType;
  notes?: string;
  status: QuoteStatus;
  createdAt: string;
}

// Job Lifecycle Types
export type JobStatus = 'ACCEPTED' | 'EN_ROUTE' | 'ARRIVED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface Job {
  id: string;
  requestId: string;
  quoteId: string;
  customerId: string;
  providerId: string;
  status: JobStatus;
  otpCode: string;
  startedAt?: string;
  completedAt?: string;
  totalAmount: number;
  isPaid: boolean;
}

// Real-Time Chat Types
export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  receiverId: string;
  content: string;
  mediaUrl?: string;
  timestamp: string;
}

// Trust & KYC Types
export type KYCStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface KYCDocument {
  id: string;
  providerId: string;
  providerName?: string;
  idProofUrl: string;
  certificateUrl?: string;
  status: KYCStatus;
  submittedAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface Review {
  id: string;
  jobId: string;
  customerId: string;
  customerName?: string;
  providerId: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
}

// WebSocket Event Contracts
export enum WSEvent {
  JOIN_ROOM = 'join_room',
  LEAVE_ROOM = 'leave_room',
  NEW_BROADCAST_REQUEST = 'new_broadcast_request',
  NEW_QUOTE_SUBMITTED = 'new_quote_submitted',
  QUOTE_ACCEPTED = 'quote_accepted',
  JOB_STATUS_UPDATED = 'job_status_updated',
  LOCATION_UPDATE = 'location_update',
  SEND_CHAT_MESSAGE = 'send_chat_message',
  RECEIVE_CHAT_MESSAGE = 'receive_chat_message',
}
