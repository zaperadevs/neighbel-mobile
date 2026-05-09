import { Agent, Buyer, Listing, TourRequest, Connection, SellerListing, ShowingRequest, ShowingFeedback } from "./types";

// Mock Agents
export const mockAgents: Agent[] = [
  {
    id: "agent-1",
    email: "sarah.chen@neighbel.com",
    name: "Sarah Chen",
    role: "agent",
    bio: "With over 12 years of experience in the Bay Area market, I specialize in helping first-time buyers find their perfect home. My approach is patient, thorough, and always focused on your needs.",
    areasServed: ["San Francisco", "Oakland", "Berkeley"],
    phone: "(415) 555-0123",
    licenseNumber: "CA-01234567",
    yearsExperience: 12,
    createdAt: new Date("2023-01-15"),
  },
  {
    id: "agent-2",
    email: "marcus.williams@neighbel.com",
    name: "Marcus Williams",
    role: "agent",
    bio: "Dedicated to providing exceptional service in the competitive real estate market. I believe in transparency, communication, and finding homes that truly match your lifestyle.",
    areasServed: ["Palo Alto", "Mountain View", "Sunnyvale"],
    phone: "(650) 555-0456",
    licenseNumber: "CA-07654321",
    yearsExperience: 8,
    createdAt: new Date("2023-03-22"),
  },
  {
    id: "agent-3",
    email: "emily.rodriguez@neighbel.com",
    name: "Emily Rodriguez",
    role: "agent",
    bio: "As a lifelong Bay Area resident, I bring deep local knowledge and genuine passion for helping families find their dream homes.",
    areasServed: ["San Jose", "Campbell", "Los Gatos"],
    phone: "(408) 555-0789",
    licenseNumber: "CA-09876543",
    yearsExperience: 15,
    createdAt: new Date("2022-11-08"),
  },
];

// Mock Listings
export const mockListings: Listing[] = [
  {
    id: "listing-1",
    agentId: "agent-1",
    address: "742 Evergreen Terrace",
    city: "San Francisco",
    state: "CA",
    zipCode: "94110",
    price: 1250000,
    beds: 3,
    baths: 2,
    sqft: 1850,
    description: "Charming Victorian home in the heart of the Mission District. This beautifully updated 3-bedroom features original hardwood floors, a modern chef's kitchen, and a sunny private backyard. Walking distance to BART and vibrant local shops.",
    images: [],
    status: "active",
    createdAt: new Date("2024-12-01"),
    features: ["Hardwood floors", "Updated kitchen", "Private backyard", "Walk to BART"],
    propertyType: "house",
  },
  {
    id: "listing-2",
    agentId: "agent-1",
    address: "1234 Oak Street",
    city: "Oakland",
    state: "CA",
    zipCode: "94612",
    price: 875000,
    beds: 2,
    baths: 2,
    sqft: 1200,
    description: "Modern condo in downtown Oakland with stunning city views. Open floor plan, floor-to-ceiling windows, and access to building amenities including gym, rooftop deck, and concierge.",
    images: [],
    status: "active",
    createdAt: new Date("2024-12-10"),
    features: ["City views", "Building gym", "Rooftop deck", "Concierge"],
    propertyType: "condo",
  },
  {
    id: "listing-3",
    agentId: "agent-2",
    address: "567 University Ave",
    city: "Palo Alto",
    state: "CA",
    zipCode: "94301",
    price: 2100000,
    beds: 4,
    baths: 3,
    sqft: 2400,
    description: "Elegant single-family home in desirable Palo Alto neighborhood. Top-rated schools, spacious rooms, and a resort-style backyard with pool. Perfect for growing families.",
    images: [],
    status: "active",
    createdAt: new Date("2024-11-28"),
    features: ["Pool", "Top schools", "Large lot", "Solar panels"],
    propertyType: "house",
  },
  {
    id: "listing-4",
    agentId: "agent-2",
    address: "890 Castro Street",
    city: "Mountain View",
    state: "CA",
    zipCode: "94041",
    price: 1450000,
    beds: 3,
    baths: 2.5,
    sqft: 1650,
    description: "Bright and airy townhome in the heart of downtown Mountain View. Steps from restaurants, shops, and Caltrain. Modern finishes throughout with attached garage.",
    images: [],
    status: "active",
    createdAt: new Date("2024-12-15"),
    features: ["Walk to downtown", "Attached garage", "Near Caltrain", "Modern finishes"],
    propertyType: "townhouse",
  },
  {
    id: "listing-5",
    agentId: "agent-3",
    address: "234 Almaden Blvd",
    city: "San Jose",
    state: "CA",
    zipCode: "95113",
    price: 695000,
    beds: 2,
    baths: 2,
    sqft: 1100,
    description: "Sleek urban condo in downtown San Jose. High ceilings, quartz countertops, and smart home features. Building includes fitness center and business lounge.",
    images: [],
    status: "active",
    createdAt: new Date("2024-12-18"),
    features: ["Smart home", "Fitness center", "Business lounge", "High ceilings"],
    propertyType: "condo",
  },
  {
    id: "listing-6",
    agentId: "agent-3",
    address: "456 Los Gatos Blvd",
    city: "Los Gatos",
    state: "CA",
    zipCode: "95032",
    price: 1850000,
    beds: 4,
    baths: 3,
    sqft: 2200,
    description: "Stunning hillside home with panoramic views of the valley. Recently renovated with high-end finishes, open concept living, and a gourmet kitchen. Excellent Los Gatos schools.",
    images: [],
    status: "active",
    createdAt: new Date("2024-12-05"),
    features: ["Panoramic views", "Renovated", "Gourmet kitchen", "Great schools"],
    propertyType: "house",
  },
];

// Mock Buyers
export const mockBuyers: Buyer[] = [
  {
    id: "buyer-1",
    email: "john.doe@email.com",
    name: "John Doe",
    role: "buyer",
    createdAt: new Date("2024-12-01"),
    preferences: {
      minPrice: 800000,
      maxPrice: 1500000,
      minBeds: 2,
      preferredAreas: ["San Francisco", "Oakland"],
    },
  },
  {
    id: "buyer-2",
    email: "jane.smith@email.com",
    name: "Jane Smith",
    role: "buyer",
    createdAt: new Date("2024-12-15"),
    preferences: {
      minPrice: 1000000,
      maxPrice: 2000000,
      minBeds: 3,
      preferredAreas: ["San Francisco"],
    },
  },
  {
    id: "buyer-3",
    email: "mike.johnson@email.com",
    name: "Mike Johnson",
    role: "buyer",
    createdAt: new Date("2024-12-20"),
    preferences: {
      minPrice: 600000,
      maxPrice: 1200000,
      minBeds: 2,
      preferredAreas: ["Oakland", "Berkeley"],
    },
  },
];

// Mock Tour Requests
export const mockTourRequests: TourRequest[] = [
  {
    id: "tour-1",
    listingId: "listing-1",
    buyerId: "buyer-1",
    agentId: "agent-1",
    preferredDate: new Date("2025-01-25T14:00:00"),
    alternateDate: new Date("2025-01-26T10:00:00"),
    message: "Very interested in this property. We're pre-approved and ready to move quickly.",
    status: "pending",
    createdAt: new Date("2025-01-20"),
  },
  {
    id: "tour-2",
    listingId: "listing-2",
    buyerId: "buyer-1",
    agentId: "agent-1",
    preferredDate: new Date("2025-01-24T11:00:00"),
    status: "approved",
    createdAt: new Date("2025-01-18"),
    respondedAt: new Date("2025-01-19"),
    scheduledDate: new Date("2025-01-24T11:00:00"),
  },
];

// Mock Connections - includes pending requests agents must accept
export const mockConnections: Connection[] = [
  {
    id: "conn-1",
    buyerId: "buyer-1",
    agentId: "agent-1",
    status: "matched",
    requestedAt: new Date("2025-01-15"),
    acceptedAt: new Date("2025-01-16"),
    context: "Interested in 742 Evergreen Terrace",
  },
  {
    id: "conn-2",
    buyerId: "buyer-2",
    agentId: "agent-1",
    status: "pending",
    requestedAt: new Date("2025-01-20"),
    context: "Looking for homes in San Francisco",
  },
  {
    id: "conn-3",
    buyerId: "buyer-3",
    agentId: "agent-1",
    status: "pending",
    requestedAt: new Date("2025-01-21"),
    context: "Viewed 1234 Oak Street",
  },
];

// Mock Seller Listings
export const mockSellerListings: SellerListing[] = [
  {
    id: "seller-listing-1",
    sellerId: "seller-1",
    agentId: "agent-1",
    address: "789 Maple Drive",
    city: "San Francisco",
    state: "CA",
    zipCode: "94114",
    price: 1350000,
    beds: 3,
    baths: 2,
    sqft: 1950,
    description: "Gorgeous single-family home with modern updates and a spacious backyard.",
    images: [],
    status: "active",
    createdAt: new Date("2024-12-01"),
    features: ["Updated kitchen", "Backyard", "Garage"],
    propertyType: "house",
    isFsbo: false,
  },
  {
    id: "seller-listing-2",
    sellerId: "seller-1",
    agentId: "agent-2",
    address: "321 Pine Street",
    city: "Oakland",
    state: "CA",
    zipCode: "94607",
    price: 925000,
    beds: 2,
    baths: 2,
    sqft: 1300,
    description: "Modern condo in vibrant neighborhood with great city views.",
    images: [],
    status: "active",
    createdAt: new Date("2024-12-10"),
    features: ["City views", "In-unit laundry", "Parking"],
    propertyType: "condo",
    isFsbo: false,
  },
  {
    id: "seller-listing-3",
    sellerId: "seller-1",
    agentId: "",
    address: "555 Cedar Lane",
    city: "Berkeley",
    state: "CA",
    zipCode: "94704",
    price: 1175000,
    beds: 3,
    baths: 2.5,
    sqft: 1700,
    description: "Charming townhome near UC Berkeley with excellent walkability.",
    images: [],
    status: "active",
    createdAt: new Date("2024-12-15"),
    features: ["Walk to campus", "Renovated", "Deck"],
    propertyType: "townhouse",
    isFsbo: true,
  },
];

// Mock Showing Requests for Seller Listings
export const mockShowingRequests: ShowingRequest[] = [
  {
    id: "showing-1",
    listingId: "seller-listing-1",
    buyerId: "buyer-1",
    preferredDate: new Date("2025-01-25T14:00:00"),
    alternateDate: new Date("2025-01-26T10:00:00"),
    message: "Very interested in this property. We're flexible on timing.",
    status: "pending",
    createdAt: new Date("2025-01-20"),
  },
  {
    id: "showing-2",
    listingId: "seller-listing-1",
    buyerId: "buyer-2",
    preferredDate: new Date("2025-01-27T11:00:00"),
    status: "pending",
    createdAt: new Date("2025-01-21"),
  },
  {
    id: "showing-3",
    listingId: "seller-listing-1",
    buyerId: "buyer-3",
    preferredDate: new Date("2025-01-23T15:00:00"),
    status: "approved",
    createdAt: new Date("2025-01-18"),
    respondedAt: new Date("2025-01-19"),
  },
  {
    id: "showing-4",
    listingId: "seller-listing-2",
    buyerId: "buyer-1",
    preferredDate: new Date("2025-01-28T10:00:00"),
    message: "Looking forward to seeing this condo!",
    status: "pending",
    createdAt: new Date("2025-01-22"),
  },
  {
    id: "showing-5",
    listingId: "seller-listing-3",
    buyerId: "buyer-2",
    preferredDate: new Date("2025-01-24T13:00:00"),
    status: "approved",
    createdAt: new Date("2025-01-17"),
    respondedAt: new Date("2025-01-18"),
  },
  {
    id: "showing-6",
    listingId: "seller-listing-3",
    buyerId: "buyer-1",
    preferredDate: new Date("2025-01-29T10:00:00"),
    message: "Love the location near campus!",
    status: "pending",
    createdAt: new Date("2025-01-23"),
  },
];

// Mock Showing Feedback
export const mockShowingFeedback: ShowingFeedback[] = [
  {
    id: "feedback-1",
    listingId: "seller-listing-1",
    buyerId: "buyer-3",
    showingRequestId: "showing-3",
    content: "Beautiful home with great natural light. The kitchen is stunning and the backyard is perfect for entertaining. We loved the neighborhood and the proximity to local shops. The only concern is the size of the master closet - might need some creative storage solutions.",
    createdAt: new Date("2025-01-23"),
  },
  {
    id: "feedback-2",
    listingId: "seller-listing-1",
    buyerId: "buyer-1",
    showingRequestId: "showing-1",
    content: "The layout is very functional and the updates are high quality. We appreciated seeing the new HVAC system and the updated electrical panel. Great curb appeal too!",
    createdAt: new Date("2025-01-20"),
  },
  {
    id: "feedback-3",
    listingId: "seller-listing-3",
    buyerId: "buyer-2",
    showingRequestId: "showing-5",
    content: "Nice townhome but the location wasn't quite right for our commute needs. The interior finishes are lovely though.",
    createdAt: new Date("2025-01-19"),
  },
];

// Helper functions
export function getAgentById(id: string): Agent | undefined {
  return mockAgents.find((a) => a.id === id);
}

export function getListingById(id: string): Listing | undefined {
  return mockListings.find((l) => l.id === id);
}

export function getListingsByAgent(agentId: string): Listing[] {
  return mockListings.filter((l) => l.agentId === agentId);
}

export function getTourRequestsByBuyer(buyerId: string): TourRequest[] {
  return mockTourRequests.filter((t) => t.buyerId === buyerId);
}

export function getTourRequestsByAgent(agentId: string): TourRequest[] {
  return mockTourRequests.filter((t) => t.agentId === agentId);
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

// Seller helper functions
export function getSellerListingById(id: string): SellerListing | undefined {
  return mockSellerListings.find((l) => l.id === id);
}

export function getShowingRequestsForListing(listingId: string): ShowingRequest[] {
  return mockShowingRequests.filter((r) => r.listingId === listingId);
}

export function getFeedbackForListing(listingId: string): ShowingFeedback[] {
  return mockShowingFeedback.filter((f) => f.listingId === listingId);
}
