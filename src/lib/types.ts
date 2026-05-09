// Core types for Neighbel MVP

export type UserRole = "buyer" | "agent" | "seller";

export type TourRequestStatus = "pending" | "approved" | "declined";

export type ConnectionStatus = "none" | "pending" | "matched";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  createdAt: Date;
}

export interface Agent extends User {
  role: "agent";
  bio: string;
  areasServed: string[];
  phone?: string;
  licenseNumber?: string;
  yearsExperience?: number;
}

export interface Buyer extends User {
  role: "buyer";
  preferences?: BuyerPreferences;
}

export interface BuyerPreferences {
  minPrice?: number;
  maxPrice?: number;
  minBeds?: number;
  minBaths?: number;
  preferredAreas?: string[];
}

export interface Listing {
  id: string;
  agentId: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  description: string;
  images: string[];
  status: "active" | "inactive" | "sold";
  createdAt: Date;
  features?: string[];
  propertyType?: string;
}

export interface TourRequest {
  id: string;
  listingId: string;
  buyerId: string;
  agentId: string;
  preferredDate: Date;
  alternateDate?: Date;
  message?: string;
  status: TourRequestStatus;
  createdAt: Date;
  respondedAt?: Date;
  scheduledDate?: Date;
}

export interface Connection {
  id: string;
  buyerId: string;
  agentId: string;
  status: ConnectionStatus;
  requestedAt: Date;
  acceptedAt?: Date;
  context?: string; // e.g., "Interested in 742 Evergreen Terrace" or "Viewed listing X"
}

export interface Message {
  id: string;
  connectionId: string;
  senderId: string;
  content: string;
  createdAt: Date;
  read: boolean;
}

export interface Conversation {
  id: string;
  connectionId: string;
  participants: {
    buyer: Pick<Buyer, "id" | "name" | "avatar">;
    agent: Pick<Agent, "id" | "name" | "avatar">;
  };
  lastMessage?: Message;
  unreadCount: number;
}

// Seller-specific types
export type SellerType = "with-agent" | "fsbo";

export interface Seller extends User {
  role: "seller";
  sellerType?: SellerType;
  listingAgentId?: string; // Only for non-FSBO sellers
}

export interface SellerListing extends Listing {
  sellerId: string;
  isFsbo?: boolean;
}

export interface ShowingRequest {
  id: string;
  listingId: string;
  buyerId: string;
  preferredDate: Date;
  alternateDate?: Date;
  message?: string;
  status: "pending" | "approved" | "declined";
  createdAt: Date;
  respondedAt?: Date;
}

export interface ShowingFeedback {
  id: string;
  listingId: string;
  buyerId: string;
  showingRequestId: string;
  content: string;
  createdAt: Date;
}
